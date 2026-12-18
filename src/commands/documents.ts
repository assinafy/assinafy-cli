import { Command, Option } from '@commander-js/extra-typings';
import type {
	IDocumentActivityListParams,
	IDocumentListItem,
	IDocumentListParams,
	IDocumentListResponse,
	IDocumentSearchParams,
	ITemplateCostSigner,
	ITemplateEditorField,
	ITemplateSigner,
} from '../api';
import { PartialWorkflowError } from '../api';
import { requireDocumentArtifactName, stripEmpty } from '../api/utils';
import { requireAccountId } from '../lib/client';
import { CliError, errorMessage } from '../lib/errors';
import { defaultArtifactFilename, saveDownload } from '../lib/files';
import {
	parseCreditCeiling,
	parseExpiration,
	parseInteger,
	parseJsonArray,
	parseJsonObject,
	splitList,
} from '../lib/json';
import { addDownloadOptions, addListOptions, addSortableListOptions } from '../lib/options';
import { printData, printPaginatedData, printSuccess } from '../lib/output';
import { listParams, tableWithFooter } from '../lib/pagination';
import { confirmDestructive } from '../lib/prompts';
import { runWithClient, runWithPublicClient } from '../lib/run';
import { withSpinner } from '../lib/spinner';
import { type Column, renderKeyValue, renderTable } from '../lib/table';
import { setTeamCommand } from './teams';

const uploadCommand = new Command('upload')
	.description('Upload a PDF to the workspace')
	.argument('<file>', 'Path to the PDF file')
	.option('--name <name>', 'Override the document name (defaults to the file name)')
	.option('--team-id <id>', 'File the upload under this team')
	.option('--metadata <json>', 'JSON object of metadata to attach')
	.option('--wait', 'Wait until the document finishes processing')
	.action(async (file, opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			const accountId = requireAccountId(config);
			const metadata = parseJsonObject(opts.metadata, '--metadata');
			const uploadOptions: Parameters<typeof client.documents.upload>[1] = { accountId };
			if (opts.teamId !== undefined) uploadOptions.teamId = opts.teamId;
			if (metadata) uploadOptions.metadata = metadata;
			if (opts.name) uploadOptions.name = opts.name;

			let doc = await withSpinner('Uploading document', config, () =>
				client.documents.upload({ filePath: file }, uploadOptions),
			);

			if (opts.wait) {
				try {
					const ready = await withSpinner('Waiting for processing', config, () =>
						client.documents.waitUntilReady(doc.id),
					);
					doc = { ...doc, ...ready };
				} catch (error) {
					throw new PartialWorkflowError(
						`${errorMessage(error)} (document ${doc.id} was uploaded)`,
						{ documentId: doc.id },
						{ cause: error },
					);
				}
			}

			printSuccess(`Uploaded document ${doc.id}`, config);
			printData(doc, config, (d) =>
				renderKeyValue({ id: d.id, name: d.name, status: d.status, account_id: d.account_id }),
			);
		});
	});

/** Shared by `list` and `search`: both return the same paginated document-row shape. */
function renderDocumentListTable(result: IDocumentListResponse, showCertification = false): string {
	const columns: Column<IDocumentListItem>[] = [
		{ header: 'ID', value: (r) => r.id },
		{ header: 'NAME', value: (r) => r.name },
		{ header: 'STATUS', value: (r) => r.status },
		{ header: 'CREATED', value: (r) => r.created_at },
	];
	if (showCertification)
		columns.push({ header: 'AWAITING CERTIFICATION', value: (r) => r.awaiting_certification });
	return tableWithFooter(renderTable(result.data, columns), result);
}

const listCommand = addListOptions(
	new Command('list')
		.description('List workspace documents')
		.option('--status <status>', 'Filter by document status')
		.addOption(
			new Option('--method <method>', 'Filter by signature method (virtual or collect)').choices([
				'virtual',
				'collect',
			] as const),
		)
		.option('--tags <ids>', 'Comma-separated tag IDs (AND semantics)')
		.option('--envelope <id>', 'Filter by envelope ID'),
).action(async (opts, command) => {
	await runWithClient(command, async ({ client, config }) => {
		const accountId = requireAccountId(config);
		const params: IDocumentListParams = { ...listParams(opts), envelope_id: opts.envelope };
		if (opts.status) params.status = opts.status;
		if (opts.method) params.method = opts.method;
		if (opts.tags) params.tags = opts.tags;
		const result = await withSpinner('Fetching documents', config, () =>
			client.documents.list(params, accountId),
		);
		printPaginatedData(result, config, () => renderDocumentListTable(result));
	});
});

const searchCommand = addListOptions(
	new Command('search')
		.description('Lightweight document search (type-ahead)')
		.argument('[query]', 'Search text (alias for --search)')
		.addOption(
			new Option('--expand <field>', 'Include certification readiness').choices([
				'awaiting_certification',
			] as const),
		)
		.option('--status <status>', 'Filter by document status')
		.option('--envelope <id>', 'Filter by envelope ID'),
).action(async (query, opts, command) => {
	await runWithClient(command, async ({ client, config }) => {
		const accountId = requireAccountId(config);
		const params: IDocumentSearchParams = {
			...listParams(opts),
			envelope_id: opts.envelope,
			expand: opts.expand,
		};
		if (query) params.search = query;
		if (opts.status) params.status = opts.status;
		const result = await withSpinner('Searching documents', config, () =>
			client.documents.search(params, accountId),
		);
		printPaginatedData(result, config, () => renderDocumentListTable(result, Boolean(opts.expand)));
	});
});

const getCommand = new Command('get')
	.description('Show details for a document')
	.argument('<id>', 'Document ID')
	.addOption(
		new Option('--access-code <code>', 'Read as a signer instead of the owner').env(
			'ASSINAFY_SIGNER_ACCESS_CODE',
		),
	)
	.addOption(
		new Option('--expand <relation>', 'Include envelope details').choices([
			'envelope',
			'envelope_id',
			'envelope,envelope_id',
		] as const),
	)
	.action(async (id, opts, command) => {
		await (opts.accessCode === undefined ? runWithClient : runWithPublicClient)(
			command,
			async ({ client, config }) => {
				const doc = await withSpinner('Fetching document', config, () =>
					opts.accessCode === undefined
						? client.documents.details(id, { expand: opts.expand })
						: client.documents.getAsSigner(id, opts.accessCode),
				);
				printData(doc, config, (d) =>
					renderKeyValue({
						id: d.id,
						name: d.name,
						status: d.status,
						account_id: d.account_id,
						created_at: d.created_at,
						updated_at: d.updated_at,
						is_closed: d.is_closed,
					}),
				);
			},
		);
	});

const renameCommand = new Command('rename')
	.description('Rename a document (only before the signature process starts)')
	.argument('<id>', 'Document ID')
	.argument('<name>', 'New document name')
	.action(async (id, name, _opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			const doc = await withSpinner('Renaming document', config, () =>
				client.documents.rename(id, name),
			);
			printSuccess(`Renamed document ${id}`, config);
			printData(doc, config, (d) => renderKeyValue({ id: d.id, name: d.name, status: d.status }));
		});
	});

const downloadCommand = addDownloadOptions(
	new Command('download')
		.description('Download a document artifact')
		.argument('<id>', 'Document ID')
		.addOption(
			new Option('--access-code <code>', 'Read as a signer instead of the owner').env(
				'ASSINAFY_SIGNER_ACCESS_CODE',
			),
		)
		.option(
			'--artifact <name>',
			'original | certificated | certificate-page | pades | bundle',
			'certificated',
		),
).action(async (id, opts, command) => {
	await (opts.accessCode === undefined ? runWithClient : runWithPublicClient)(
		command,
		async ({ client, config }) => {
			const artifact = requireDocumentArtifactName(opts.artifact);
			await saveDownload(config, {
				message: 'Downloading document',
				download: () =>
					client.documents.download(id, artifact, { signerAccessCode: opts.accessCode }),
				output: opts.output,
				defaultName: defaultArtifactFilename(id, artifact),
				force: opts.force,
				data: { artifact },
			});
		},
	);
});

const thumbnailCommand = addDownloadOptions(
	new Command('thumbnail')
		.description('Download the document thumbnail (JPEG)')
		.addOption(
			new Option('--artifact <name>', 'Use the signed PDF').choices(['certificated'] as const),
		)
		.argument('<id>', 'Document ID')
		.addOption(
			new Option('--access-code <code>', 'Read as a signer instead of the owner').env(
				'ASSINAFY_SIGNER_ACCESS_CODE',
			),
		),
).action(async (id, opts, command) => {
	await (opts.accessCode === undefined ? runWithClient : runWithPublicClient)(
		command,
		async ({ client, config }) => {
			await saveDownload(config, {
				message: 'Downloading thumbnail',
				download: () =>
					client.documents.thumbnail(id, {
						artifact: opts.artifact,
						signerAccessCode: opts.accessCode,
					}),
				output: opts.output,
				defaultName: defaultArtifactFilename(id, 'thumbnail'),
				force: opts.force,
			});
		},
	);
});

const downloadPageCommand = addDownloadOptions(
	new Command('download-page')
		.description('Download a single document page (JPEG)')
		.addOption(
			new Option('--artifact <name>', 'Use the signed PDF').choices(['certificated'] as const),
		)
		.argument('<id>', 'Document ID')
		.addOption(
			new Option('--access-code <code>', 'Read as a signer instead of the owner').env(
				'ASSINAFY_SIGNER_ACCESS_CODE',
			),
		)
		.argument('<pageId>', 'Page ID'),
).action(async (id, pageId, opts, command) => {
	await (opts.accessCode === undefined ? runWithClient : runWithPublicClient)(
		command,
		async ({ client, config }) => {
			await saveDownload(config, {
				message: 'Downloading page',
				download: () =>
					client.documents.downloadPage(id, pageId, {
						artifact: opts.artifact,
						signerAccessCode: opts.accessCode,
					}),
				output: opts.output,
				defaultName: `${id}-page-${pageId}.jpg`,
				force: opts.force,
			});
		},
	);
});

const activitiesCommand = addSortableListOptions(
	new Command('activities')
		.description('Show one page of the activity log for a document')
		.argument('<id>', 'Document ID'),
	'Sort by id, -id (default), event or -event',
).action(async (id, opts, command) => {
	await runWithClient(command, async ({ client, config }) => {
		const activities = await withSpinner('Fetching activities', config, () =>
			client.documents.activities(id, listParams(opts) as IDocumentActivityListParams),
		);
		printData(activities, config, (rows) =>
			renderTable(rows, [
				{ header: 'EVENT', value: (r) => r.event },
				{ header: 'MESSAGE', value: (r) => r.message },
				{ header: 'WHEN', value: (r) => r.created_at },
			]),
		);
	});
});

const deleteCommand = new Command('delete')
	.alias('rm')
	.description('Delete a document')
	.argument('<id>', 'Document ID')
	.option('--unassigned-only', 'Delete only if the document has no assignment')
	.option('-y, --yes', 'Skip the confirmation prompt')
	.action(async (id, opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			const ok = await confirmDestructive(`Delete document ${id}?`, Boolean(opts.yes));
			if (!ok) return;
			await withSpinner('Deleting document', config, () =>
				client.documents.delete(id, { unassignedOnly: opts.unassignedOnly }),
			);
			printSuccess(`Deleted document ${id}`, config);
			printData({ deleted: id }, config);
		});
	});

const cancelCommand = new Command('cancel')
	.description('Cancel an open document while retaining its files and history')
	.argument('<id>', 'Document ID')
	.option('-y, --yes', 'Skip the confirmation prompt')
	.action(async (id, opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			const ok = await confirmDestructive(`Cancel document ${id}?`, Boolean(opts.yes));
			if (!ok) return;
			const document = await withSpinner('Cancelling document', config, () =>
				client.documents.cancel(id),
			);
			printSuccess(`Cancelled document ${id}`, config);
			printData(document, config);
		});
	});

const tagsCommand = new Command('tags')
	.description('List the tags attached to a document')
	.argument('<id>', 'Document ID')
	.action(async (id, _opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			const accountId = requireAccountId(config);
			const tags = await withSpinner('Fetching tags', config, () =>
				client.documents.listTags(id, accountId),
			);
			printData(tags, config, (rows) =>
				renderTable(rows, [
					{ header: 'ID', value: (r) => r.id },
					{ header: 'NAME', value: (r) => r.name },
					{ header: 'COLOR', value: (r) => r.color },
				]),
			);
		});
	});

const tagsSetCommand = new Command('tags-set')
	.description('Replace a document tag set by name')
	.argument('<id>', 'Document ID')
	.argument('[tags...]', 'Tag names (pass none to detach all)')
	.action(async (id, tags, _opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			const accountId = requireAccountId(config);
			const result = await withSpinner('Replacing tags', config, () =>
				client.documents.replaceTags(id, tags ?? [], accountId),
			);
			printSuccess(`Document now has ${result.length} tag(s)`, config);
			printData(result, config);
		});
	});

const tagsAddCommand = new Command('tags-add')
	.description('Attach additional tag names without removing existing ones')
	.argument('<id>', 'Document ID')
	.argument('<tags...>', 'Tag names to attach')
	.action(async (id, tags, _opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			const accountId = requireAccountId(config);
			const result = await withSpinner('Adding tags', config, () =>
				client.documents.addTags(id, tags, accountId),
			);
			printSuccess(`Document now has ${result.length} tag(s)`, config);
			printData(result, config);
		});
	});

const tagsRemoveCommand = new Command('tags-remove')
	.description('Detach a single tag from a document')
	.argument('<id>', 'Document ID')
	.argument('<tagId>', 'Tag ID to detach')
	.action(async (id, tagId, _opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			const accountId = requireAccountId(config);
			const result = await withSpinner('Detaching tag', config, () =>
				client.documents.detachTag(id, tagId, accountId),
			);
			printSuccess(`Detached tag ${tagId}`, config);
			printData(result, config);
		});
	});

const createFromTemplateCommand = new Command('create-from-template')
	.option('--team-id <id>', 'File the new document under this team')
	.option('--idempotency-key <key>', 'Creation key for recovering a lost response')
	.option('--max-total-credits <amount>', 'Reject creation if its credit cost exceeds this amount')
	.description('Create a document from a template')
	.argument('<templateId>', 'Template ID')
	.requiredOption(
		'--signers <json>',
		'JSON array of signers, e.g. \'[{"role_id":"r","id":"s","verification_method":"Email","notification_methods":["Email"]}]\'',
	)
	.option('--name <name>', 'Document name')
	.option('--message <message>', 'Message shown to signers')
	.option('--expires-at <time>', 'ISO date or timestamp, or Unix seconds', parseExpiration)
	.option('--tags <names>', 'Comma-separated tag names to attach')
	.option('--editor-fields <json>', 'JSON array of editor field placements')
	.action(async (templateId, opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			const accountId = requireAccountId(config);
			const signers = parseJsonArray(opts.signers, '--signers') as ITemplateSigner[];
			const editorFields = parseJsonArray(opts.editorFields, '--editor-fields') as
				| ITemplateEditorField[]
				| undefined;
			const options = stripEmpty({
				idempotencyKey: opts.idempotencyKey,
				team_id: opts.teamId,
				max_total_credits: parseCreditCeiling(opts.maxTotalCredits),
				name: opts.name,
				message: opts.message,
				expires_at: opts.expiresAt,
				tags: splitList(opts.tags),
				editor_fields: editorFields,
			});
			const doc = await withSpinner('Creating document from template', config, () =>
				client.documents.createFromTemplate(templateId, signers, options, accountId),
			);
			printSuccess(`Created document ${doc.id}`, config);
			printData(doc, config, (d) => renderKeyValue({ id: d.id, name: d.name, status: d.status }));
		});
	});

const estimateTemplateCostCommand = new Command('estimate-template-cost')
	.description('Estimate the credit cost of creating a document from a template')
	.argument('<templateId>', 'Template ID')
	.requiredOption('--signers <json>', 'JSON array of signers')
	.action(async (templateId, opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			const accountId = requireAccountId(config);
			const signers = parseJsonArray(opts.signers, '--signers') as ITemplateCostSigner[];
			const result = await withSpinner('Estimating cost', config, () =>
				client.documents.estimateCostFromTemplate(templateId, signers, accountId),
			);
			printData(result, config);
		});
	});

const verifyCommand = new Command('verify')
	.description('Verify a document by its signature hash')
	.argument('<hash>', 'Signature hash')
	.action(async (hash, _opts, command) => {
		await runWithPublicClient(command, async ({ client, config }) => {
			const result = await withSpinner('Verifying document', config, () =>
				client.documents.verify(hash),
			);
			printData(result, config);
		});
	});

const statusesCommand = new Command('statuses')
	.description('List every possible document status')
	.action(async (_opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			const statuses = await withSpinner('Fetching statuses', config, () =>
				client.documents.statuses(),
			);
			// The API returns only `code` + `deletable` (no `description`), so we
			// don't render a permanently-empty DESCRIPTION column.
			printData(statuses, config, (rows) =>
				renderTable(rows, [
					{ header: 'CODE', value: (r) => r.code },
					{ header: 'DELETABLE', value: (r) => r.deletable },
				]),
			);
		});
	});

const publicCommand = new Command('public')
	.description('Public (unauthenticated) lookup of basic document info')
	.argument('<id>', 'Document ID')
	.action(async (id, _opts, command) => {
		await runWithPublicClient(command, async ({ client, config }) => {
			const info = await withSpinner('Fetching public info', config, () =>
				client.documents.getPublic(id),
			);
			printData(info, config, (d) => renderKeyValue(d as unknown as Record<string, unknown>));
		});
	});

const sendTokenCommand = new Command('send-token')
	.description('Email a one-time access token to a signer of a pending document')
	.argument('<id>', 'Document ID')
	.addOption(
		new Option('--recipient <email>', 'Email of a signer who has not signed yet').conflicts(
			'email',
		),
	)
	.addOption(new Option('--email <email>', 'Alias of --recipient').conflicts('recipient'))
	.addOption(
		new Option('--channel <channel>', 'Delivery channel').choices(['email']).default('email'),
	)
	.action(async (id, opts, command) => {
		await runWithPublicClient(command, async ({ client, config }) => {
			const recipient = opts.recipient ?? opts.email;
			if (!recipient) throw new CliError('Pass --recipient <email>.');
			const result = await withSpinner('Sending token', config, () =>
				client.documents.sendToken(id, recipient),
			);
			printSuccess(`Token sent to ${recipient}`, config);
			printData(result, config, (r) =>
				renderKeyValue({ document: r.document.id, channel: r.channel, recipient: r.recipient }),
			);
		});
	});

const progressCommand = new Command('progress')
	.description('Show signing progress for a document')
	.argument('<id>', 'Document ID')
	.action(async (id, _opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			const progress = await withSpinner('Fetching progress', config, () =>
				client.documents.getSigningProgress(id),
			);
			printData(progress, config, (p) =>
				renderKeyValue({
					signed: p.signed,
					pending: p.pending,
					total: p.total,
					percentage: `${p.percentage}%`,
				}),
			);
		});
	});

const waitCommand = new Command('wait')
	.description('Poll a document until it is ready (or fails / times out)')
	.argument('<id>', 'Document ID')
	.option('--timeout <ms>', 'Maximum time to wait in milliseconds', '30000')
	.option('--interval <ms>', 'Poll interval in milliseconds', '2000')
	.action(async (id, opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			const maxWaitMs = parseInteger(opts.timeout, '--timeout', { min: 1 });
			const pollIntervalMs = parseInteger(opts.interval, '--interval', { min: 1 });
			const doc = await withSpinner('Waiting for document', config, () =>
				client.documents.waitUntilReady(id, { maxWaitMs, pollIntervalMs }),
			);
			printSuccess(`Document ${id} is ${doc.status}`, config);
			printData(doc, config, (d) => renderKeyValue({ id: d.id, status: d.status }));
		});
	});

export const documentsCommand = new Command('documents')
	.description('Upload, list, download, and manage documents')
	.addCommand(uploadCommand)
	.addCommand(setTeamCommand('documents'))
	.addCommand(listCommand)
	.addCommand(searchCommand)
	.addCommand(getCommand)
	.addCommand(renameCommand)
	.addCommand(downloadCommand)
	.addCommand(thumbnailCommand)
	.addCommand(downloadPageCommand)
	.addCommand(activitiesCommand)
	.addCommand(cancelCommand)
	.addCommand(deleteCommand)
	.addCommand(tagsCommand)
	.addCommand(tagsSetCommand)
	.addCommand(tagsAddCommand)
	.addCommand(tagsRemoveCommand)
	.addCommand(createFromTemplateCommand)
	.addCommand(estimateTemplateCostCommand)
	.addCommand(verifyCommand)
	.addCommand(statusesCommand)
	.addCommand(publicCommand)
	.addCommand(sendTokenCommand)
	.addCommand(progressCommand)
	.addCommand(waitCommand);

documentsCommand.addCommand(
	new Command('watchers')
		.description('List document watchers (owner credentials required)')
		.argument('<documentId>', 'Document ID')
		.action(async (id, _opts, command) => {
			await runWithClient(command, async ({ client, config }) => {
				printData(await client.documents.listWatchers(id), config);
			});
		}),
);
documentsCommand.addCommand(
	new Command('set-watchers')
		.description('Replace contacts notified when the document ends')
		.argument('<documentId>', 'Document ID')
		.requiredOption('--watcher-ids <json>', 'JSON array of contact IDs; [] removes all watchers')
		.action(async (id, opts, command) => {
			await runWithClient(command, async ({ client, config }) => {
				printData(
					await client.documents.setWatchers(
						id,
						parseJsonArray(opts.watcherIds, '--watcher-ids') as string[],
					),
					config,
				);
			});
		}),
);

documentsCommand.addCommand(
	new Command('retention')
		.description('Show the announced hiding date and retention exemption')
		.argument('<id>', 'Document ID')
		.action(async (id, _, command) => {
			await runWithClient(command, async ({ client, config }) =>
				printData(await client.documents.getRetention(id), config),
			);
		}),
);
documentsCommand.addCommand(
	new Command('keep')
		.description('Exclude a document from retention and cancel its announced hiding')
		.argument('<id>', 'Document ID')
		.option('-y, --yes', 'Skip confirmation')
		.action(async (id, opts, command) => {
			await runWithClient(command, async ({ client, config }) => {
				if (
					!(await confirmDestructive(
						`Permanently exclude ${id} from retention?`,
						Boolean(opts.yes),
					))
				)
					return;
				printData(await client.documents.keep(id), config);
			});
		}),
);
