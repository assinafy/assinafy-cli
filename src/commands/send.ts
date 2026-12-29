import { Command, Option } from '@commander-js/extra-typings';
import type { IUploadAndRequestSignaturesSigner } from '../api';
import { requireAccountId } from '../lib/client';
import { CliError } from '../lib/errors';
import {
	collect,
	parseApprovers,
	parseCreditCeiling,
	parseExpiration,
	parseJsonArray,
	parseJsonObject,
	splitList,
} from '../lib/json';
import { addWorkflowOptions } from '../lib/options';
import { printData, printSuccess } from '../lib/output';
import { runWithClient } from '../lib/run';
import { withSpinner } from '../lib/spinner';
import { renderKeyValue } from '../lib/table';

const phonePattern = /^\+?[\d\s().-]*\d[\d\s().-]*$/;

/**
 * Parse a `--signer` spec into a signer object. Accepted forms:
 *   "Ana Lima <ana@example.com>"      → name + email
 *   "Ana Lima <+5548999990000>"       → name + WhatsApp number
 *   "ana@example.com"                 → email only (name defaults to the email)
 *   "+5548999990000"                  → WhatsApp only (name defaults to the number)
 */
export function parseSignerSpec(spec: string): IUploadAndRequestSignaturesSigner {
	const match = spec.match(/^\s*(.*?)\s*<\s*([^>]*)\s*>\s*$/);
	const name = match?.[1]?.trim();
	const contact = (match?.[2] ?? spec).trim();
	const isEmail = contact.includes('@');
	if (!isEmail && !phonePattern.test(contact)) {
		throw new CliError(
			'Invalid --signer. Use an email, a phone number or "Name <email-or-phone>".',
		);
	}
	const signer: IUploadAndRequestSignaturesSigner = { name: name || contact };
	if (isEmail) signer.email = contact;
	else signer.whatsapp_phone_number = contact;
	return signer;
}

export function resolveSigners(
	signerSpecs: string[],
	signersJson?: string,
): IUploadAndRequestSignaturesSigner[] {
	if (signerSpecs.length > 0 && signersJson) {
		throw new CliError('Provide either --signer or --signers, not both.');
	}
	if (signersJson) {
		return parseJsonArray(signersJson, '--signers') as IUploadAndRequestSignaturesSigner[];
	}
	if (signerSpecs.length === 0) {
		throw new CliError('At least one --signer "Name <email>" (or --signers <json>) is required.');
	}
	return signerSpecs.map(parseSignerSpec);
}

export const sendCommand = addWorkflowOptions(new Command('send'))
	.description('Upload a document, create signers, and request signatures in one step')
	.argument('<file>', 'Path to the PDF, DOC, DOCX or ODT file')
	.addOption(
		new Option('--signer <spec>', 'Signer as "Name <email-or-phone>" (repeatable)')
			.argParser(collect)
			.default([] as string[])
			.conflicts('signers'),
	)
	.addOption(new Option('--signers <json>', 'JSON array of signer objects').conflicts('signer'))
	.option(
		'--max-total-credits <amount>',
		'Reject the assignment if its credit cost exceeds this amount',
	)
	.option('--require-scroll-to-end', 'Require signers to scroll to the end before signing')
	.option('--require-signature-image', 'Require a stored signature image before signing')
	.option('--message <message>', 'Message shown to signers')
	.option('--expires-at <time>', 'ISO date or timestamp, or Unix seconds', parseExpiration)
	.option('--copy-receivers <csv>', 'Comma-separated signer IDs to receive a copy of the document')
	.addOption(
		new Option('--reminder <cadence>', 'Automatic email reminders').choices([
			'daily',
			'weekly',
		] as const),
	)
	.option('--team-id <id>', 'File the upload under this team')
	.option('--metadata <json>', 'JSON object of metadata to attach to the document')
	.option('--no-wait', 'Do not wait for the document to finish processing')
	.action(async (file, opts, command) => {
		await runWithClient(command, async ({ client, config }) => {
			const accountId = requireAccountId(config);
			const signers = resolveSigners(opts.signer, opts.signers);

			const params: Parameters<typeof client.uploadAndRequestSignatures>[0] = {
				source: { filePath: file },
				signers,
				accountId,
				waitForReady: opts.wait,
				teamId: opts.teamId,
				allowHandoff: opts.allowHandoff,
				hideSigners: opts.hideSigners,
				hideSignerCount: opts.hideSignerCount,
				approvers: parseApprovers(opts.approvers),
			};
			if (opts.message) params.message = opts.message;
			params.maxTotalCredits = parseCreditCeiling(opts.maxTotalCredits);
			if (opts.requireScrollToEnd) params.requireScrollToEnd = true;
			if (opts.requireSignatureImage) params.requireSignatureImage = true;
			if (opts.expiresAt !== undefined) params.expiresAt = opts.expiresAt;
			const cc = splitList(opts.copyReceivers);
			if (cc) params.copyReceivers = cc;
			if (opts.reminder) params.reminder = opts.reminder;
			const metadata = parseJsonObject(opts.metadata, '--metadata');
			if (metadata) params.metadata = metadata;

			const result = await withSpinner('Uploading and requesting signatures', config, () =>
				client.uploadAndRequestSignatures(params),
			);

			printSuccess(
				`Document ${result.document.id} sent to ${result.signer_ids.length} signer(s)`,
				config,
			);
			printData(result, config, (r) =>
				renderKeyValue({
					document_id: r.document.id,
					assignment_id: r.assignment.id,
					signers: r.signer_ids,
					status: r.document.status,
				}),
			);
		});
	});
