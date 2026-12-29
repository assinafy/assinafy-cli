import { Command, Option } from '@commander-js/extra-typings';
import type { ICollectAssignmentEntry, ICreateAssignmentPayload, SignerReference } from '../api';
import { CliError } from '../lib/errors';
import { saveDownload } from '../lib/files';
import {
	parseApprovers,
	parseCreditCeiling,
	parseExpiration,
	parseJsonArray,
	parseJsonObject,
	splitList,
} from '../lib/json';
import { addSignerRefOptions, addSortableListOptions, idempotencyKeyOption } from '../lib/options';
import { printData, printPaginatedData, printSuccess } from '../lib/output';
import { listParams, tableWithFooter } from '../lib/pagination';
import { confirmDestructive } from '../lib/prompts';
import { runWithClient } from '../lib/run';
import { withSpinner } from '../lib/spinner';
import { renderKeyValue, renderTable } from '../lib/table';

/** Resolve the `signers` array from either --signers JSON or --signer-ids CSV. */
export function resolveAssignmentSignerRefs(
	signersJson?: string,
	signerIdsCsv?: string,
	required = true,
): SignerReference[] {
	if (signersJson) {
		return parseJsonArray(signersJson, '--signers') as SignerReference[];
	}
	const ids = splitList(signerIdsCsv);
	if (!ids || ids.length === 0) {
		if (!required) return [];
		throw new CliError('Provide signers with --signer-ids <id1,id2> or --signers <json>.');
	}
	return ids;
}

const listCommand = addSortableListOptions(
	new Command('list').description('List assignments across the account'),
	'Sort by created_at, expires_at or id (prefix with - for descending)',
).action(async (opts, command) => {
	await runWithClient(command, async ({ client, config }) => {
		const result = await withSpinner('Fetching assignments', config, () =>
			client.assignments.list(listParams(opts)),
		);
		printPaginatedData(result, config, (rows) => {
			const table = renderTable(rows, [
				{ header: 'ID', value: (r) => r.id },
				{ header: 'METHOD', value: (r) => r.method },
				{ header: 'SENDER', value: (r) => r.sender_email },
				{ header: 'SIGNERS', value: (r) => r.signers?.length },
				{ header: 'EXPIRES', value: (r) => r.expires_at },
			]);
			return tableWithFooter(table, result);
		});
	});
});

const createCommand = addSignerRefOptions(
	new Command('create')
		.description('Create a signing assignment for a document')
		.argument('<documentId>', 'Document ID'),
)
	.addOption(
		new Option('--method <method>', 'virtual or collect')
			.choices(['virtual', 'collect'] as const)
			.default('virtual'),
	)
	.option('--message <message>', 'Message shown to signers')
	.option('--max-total-credits <amount>', 'Reject the send if its credit cost exceeds this amount')
	.option('--require-scroll-to-end', 'Require signers to scroll to the end before signing')
	.option('--require-signature-image', 'Require a stored signature image before signing')
	.addOption(idempotencyKeyOption())
	.option('--expires-at <time>', 'ISO date or timestamp, or Unix seconds', parseExpiration)
	.option('--copy-receivers <csv>', 'Comma-separated signer IDs to receive a copy of the document')
	.addOption(
		new Option('--reminder <cadence>', 'Automatic email reminders').choices([
			'daily',
			'weekly',
		] as const),
	)
	.option(
		'--entries <json>',
		'JSON page entries for collect, with signer_id, field_id and display_settings per field',
	)
	.action(async (documentId, opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			const payload: ICreateAssignmentPayload = {
				method: opts.method,
				allow_handoff: opts.allowHandoff,
				hide_signers: opts.hideSigners,
				hide_signer_count: opts.hideSignerCount,
				approvers: parseApprovers(opts.approvers),
				signers: resolveAssignmentSignerRefs(
					opts.signers,
					opts.signerIds,
					opts.method === 'virtual',
				),
				max_total_credits: parseCreditCeiling(opts.maxTotalCredits),
			};
			if (opts.message) payload.message = opts.message;
			if (opts.expiresAt !== undefined) payload.expires_at = opts.expiresAt;
			const cc = splitList(opts.copyReceivers);
			if (cc) payload.copy_receiver_ids = cc;
			if (opts.requireScrollToEnd) payload.require_scroll_to_end = true;
			if (opts.requireSignatureImage) payload.require_signature_image = true;
			if (opts.reminder) payload.reminder = opts.reminder;
			if (opts.entries) {
				payload.entries = parseJsonArray(opts.entries, '--entries') as ICollectAssignmentEntry[];
			}
			const assignment = await withSpinner('Creating assignment', config, () =>
				client.assignments.create(documentId, payload, {
					idempotencyKey: opts.idempotencyKey,
				}),
			);
			printSuccess(`Assignment ${assignment.id}`, config);
			printData(assignment, config, (a) =>
				renderKeyValue({
					id: a.id,
					method: a.method,
					signers: a.signers?.length,
					expires_at: a.expires_at,
				}),
			);
		});
	});

const estimateCostCommand = addSignerRefOptions(
	new Command('estimate-cost')
		.description('Estimate the credit cost of an assignment')
		.argument('<documentId>', 'Document ID'),
)
	.addOption(
		new Option('--method <method>', 'virtual or collect')
			.choices(['virtual', 'collect'] as const)
			.default('virtual'),
	)
	.option(
		'--entries <json>',
		'JSON array of field placements; needed only when one contact signs in two capacities',
	)
	.action(async (documentId, opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			const method = opts.method;
			const payload: ICreateAssignmentPayload = {
				method,
				allow_handoff: opts.allowHandoff,
				hide_signers: opts.hideSigners,
				hide_signer_count: opts.hideSignerCount,
				approvers: parseApprovers(opts.approvers),
				signers: resolveAssignmentSignerRefs(opts.signers, opts.signerIds, method === 'virtual'),
			};
			if (opts.entries) {
				payload.entries = parseJsonArray(opts.entries, '--entries') as ICollectAssignmentEntry[];
			}
			const result = await withSpinner('Estimating cost', config, () =>
				client.assignments.estimateCost(documentId, payload),
			);
			printData(result, config);
		});
	});

const resetExpirationCommand = new Command('reset-expiration')
	.description('Update an assignment expiration date')
	.argument('<documentId>', 'Document ID')
	.argument('<assignmentId>', 'Assignment ID')
	.addOption(
		new Option('--expires-at <time>', 'ISO date or timestamp, or Unix seconds')
			.argParser(parseExpiration)
			.conflicts('clear'),
	)
	.addOption(
		new Option('--clear', 'Remove the expiration when supported by the deployment').conflicts(
			'expiresAt',
		),
	)
	.action(async (documentId, assignmentId, opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			if (!opts.clear && opts.expiresAt === undefined) {
				throw new CliError('Pass --expires-at <time> or --clear.');
			}
			const expiresAt = opts.clear ? null : opts.expiresAt!;
			const assignment = await withSpinner('Updating expiration', config, () =>
				client.assignments.resetExpiration(documentId, assignmentId, expiresAt),
			);
			printSuccess('Expiration updated', config);
			printData(assignment, config, (a) => renderKeyValue({ id: a.id, expires_at: a.expires_at }));
		});
	});

const resendCommand = new Command('resend')
	.description('Resend the signing notification to a signer')
	.argument('<documentId>', 'Document ID')
	.argument('<assignmentId>', 'Assignment ID')
	.argument('<signerId>', 'Signer ID')
	.action(async (documentId, assignmentId, signerId, _opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			const result = await withSpinner('Resending notification', config, () =>
				client.assignments.resendNotification(documentId, assignmentId, signerId),
			);
			printSuccess('Notification resent', config);
			printData(result, config);
		});
	});

const estimateResendCostCommand = new Command('estimate-resend-cost')
	.description('Estimate the cost of resending a signer notification')
	.argument('<documentId>', 'Document ID')
	.argument('<assignmentId>', 'Assignment ID')
	.argument('<signerId>', 'Signer ID')
	.action(async (documentId, assignmentId, signerId, _opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			const result = await withSpinner('Estimating resend cost', config, () =>
				client.assignments.estimateResendCost(documentId, assignmentId, signerId),
			);
			printData(result, config);
		});
	});

const whatsappCommand = new Command('whatsapp-notifications')
	.description('List WhatsApp notifications sent for an assignment')
	.argument('<documentId>', 'Document ID')
	.argument('<assignmentId>', 'Assignment ID')
	.action(async (documentId, assignmentId, _opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			const notes = await withSpinner('Fetching notifications', config, () =>
				client.assignments.listWhatsAppNotifications(documentId, assignmentId),
			);
			printData(notes, config, (rows) =>
				renderTable(rows, [
					{ header: 'PHONE', value: (r) => r.phone_number },
					{ header: 'SIGNER', value: (r) => r.signer_id },
					{ header: 'SENT AT', value: (r) => r.sent_at },
					{ header: 'HEADER', value: (r) => r.header },
				]),
			);
		});
	});

const identityVerificationCommand = new Command('identity-verification')
	.description('Fetch a signer identity review and its evidence summary')
	.argument('<documentId>', 'Document ID')
	.argument('<assignmentId>', 'Assignment ID')
	.argument('<signerId>', 'Signer ID')
	.action(async (documentId, assignmentId, signerId, _opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			const result = await withSpinner('Fetching identity review', config, () =>
				client.assignments.getIdentityVerification(documentId, assignmentId, signerId),
			);
			printData(result, config);
		});
	});

const identityImageCommand = new Command('identity-image')
	.description('Download identity review evidence while the review is open')
	.argument('<documentId>', 'Document ID')
	.argument('<assignmentId>', 'Assignment ID')
	.argument('<signerId>', 'Signer ID')
	.addOption(
		new Option('--name <name>', 'Evidence image name')
			.choices(['document_front', 'document_back', 'document_pdf', 'face'] as const)
			.makeOptionMandatory(),
	)
	.requiredOption('-o, --output <path>', 'Output path for JPEG/PNG evidence or the document PDF')
	.option('--force', 'Overwrite the output file if it already exists')
	.action(async (documentId, assignmentId, signerId, opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			await saveDownload(config, {
				message: 'Downloading identity evidence',
				download: () =>
					client.assignments.downloadIdentityVerificationImage(
						documentId,
						assignmentId,
						signerId,
						opts.name,
					),
				output: opts.output,
				defaultName: opts.output,
				force: opts.force,
			});
		});
	});

const reviewIdentityCommand = new Command('review-identity')
	.description('Approve certification or reject and cancel the document after identity review')
	.argument('<documentId>', 'Document ID')
	.argument('<assignmentId>', 'Assignment ID')
	.argument('<signerId>', 'Signer ID')
	.addOption(
		new Option('--decision <decision>', 'Review decision')
			.choices(['Approved', 'Rejected'] as const)
			.makeOptionMandatory(),
	)
	.option('--note <note>', 'Private review note (at most 2000 characters)')
	.option('-y, --yes', 'Skip the confirmation prompt')
	.action(async (documentId, assignmentId, signerId, opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			if (
				!(await confirmDestructive(
					opts.decision === 'Rejected'
						? `Reject this identity review, cancel document ${documentId}, and notify its recipients?`
						: `Approve this identity review and release certification for ${documentId}?`,
					Boolean(opts.yes),
				))
			)
				return;
			const result = await withSpinner('Deciding identity review', config, () =>
				client.assignments.reviewIdentityVerification(documentId, assignmentId, signerId, {
					decision: opts.decision,
					note: opts.note,
				}),
			);
			printData(result, config);
		});
	});

export const assignmentsCommand = new Command('assignments')
	.description('Create and manage signing assignments')
	.addCommand(listCommand)
	.addCommand(createCommand)
	.addCommand(estimateCostCommand)
	.addCommand(resetExpirationCommand)
	.addCommand(resendCommand)
	.addCommand(estimateResendCostCommand)
	.addCommand(whatsappCommand)
	.addCommand(identityVerificationCommand)
	.addCommand(identityImageCommand)
	.addCommand(reviewIdentityCommand);

assignmentsCommand.addCommand(
	new Command('preview-replacement')
		.description('Review pending documents, required channels and invitation credits')
		.argument('<documentId>')
		.argument('<signerId>', 'Current signer')
		.action(async (documentId, signerId, _opts, command) => {
			await runWithClient(command, async ({ client, config }) =>
				printData(await client.assignments.previewReplacement(documentId, signerId), config),
			);
		}),
);

assignmentsCommand.addCommand(
	new Command('replace-signer')
		.description('Replace a pending signer with another workspace contact')
		.argument('<documentId>')
		.argument('<signerId>', 'Current signer')
		.requiredOption('--new-signer-id <id>', 'Replacement contact ID')
		.requiredOption('--document-ids <csv>', 'Pending IDs in preview order')
		.requiredOption('--reason <text>', 'Reason for the change (1–255 characters)')
		.option('--max-total-credits <amount>', 'Limit the cost of the invitation')
		.option('-y, --yes', 'Skip confirmation')
		.action(async (documentId, signerId, opts, command) => {
			await runWithClient(command, async ({ client, config }) => {
				if (
					!(await confirmDestructive(
						'Replace the signer, expire old links and allow invitation charges?',
						Boolean(opts.yes),
					))
				)
					return;
				printData(
					await client.assignments.replaceSigner(documentId, signerId, {
						document_ids: splitList(opts.documentIds)!,
						signer_id: opts.newSignerId,
						reason: opts.reason,
						max_total_credits: parseCreditCeiling(opts.maxTotalCredits),
					}),
					config,
				);
			});
		}),
);

assignmentsCommand.addCommand(
	new Command('schedule')
		.description('Schedule an assignment without sending or charging now')
		.argument('<documentId>', 'Document ID')
		.requiredOption('--data <json>', 'Assignment JSON with send_at (ISO 8601 or Unix seconds)')
		.action(async (id, opts, command) => {
			await runWithClient(command, async ({ client, config }) => {
				const payload = parseJsonObject(
					opts.data,
					'--data',
				) as unknown as ICreateAssignmentPayload & { send_at: string | number };
				printData(await client.assignments.schedule(id, payload), config);
			});
		}),
);
for (const [name, method] of [
	['signer-capacities', 'signerCapacities'],
	['notification-history', 'notificationHistory'],
] as const) {
	assignmentsCommand.addCommand(
		new Command(name)
			.description(
				name === 'signer-capacities'
					? 'Read the capacities signers were assigned'
					: 'Read notification delivery/open times',
			)
			.argument('<documentId>', 'Document ID')
			.action(async (id, _opts, command) => {
				await runWithClient(command, async ({ client, config }) => {
					printData(await client.assignments[method](id), config);
				});
			}),
	);
}
