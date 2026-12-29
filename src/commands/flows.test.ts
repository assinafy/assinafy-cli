import { createHmac } from 'node:crypto';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Command } from '@commander-js/extra-typings';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ApiError, type IDocumentUploadResponse, OAuthResource } from '../api';
import { AssignmentResource } from '../api/resources/assignments';
import { AuthenticationResource } from '../api/resources/authentication';
import { DocumentResource } from '../api/resources/documents';
import { SignerDocumentsResource } from '../api/resources/signer-documents';
import { SignerResource } from '../api/resources/signers';
import { TagResource } from '../api/resources/tags';
import { WebhookResource } from '../api/resources/webhooks';
import * as cliClient from '../lib/client';
import { readConfigFile, writeConfigFile } from '../lib/config';
import * as browserOAuth from '../lib/oauth-browser';
import * as prompts from '../lib/prompts';
import { assignmentsCommand } from './assignments';
import { authCommand } from './auth';
import { configCommand } from './config';
import { documentsCommand } from './documents';
import { loginCommand } from './login';
import { oauthCommand } from './oauth';
import { signerCommand } from './signer';
import { signersCommand } from './signers';
import { tagsCommand } from './tags';
import { webhooksCommand } from './webhooks';

let directory: string;
let stdout: string;
let stderr: string;
const uploaded: IDocumentUploadResponse = {
	id: 'example-document',
	account_id: 'example-account',
	template_id: null,
	name: 'example.pdf',
	status: 'uploaded',
	artifacts: { original: 'https://example.com/original.pdf' },
	pages: [],
	created_at: '2026-01-01T00:00:00Z',
	updated_at: '2026-01-01T00:00:00Z',
	is_closed: false,
	decline_reason: null,
	declined_by: null,
};
const tokens = {
	access_token: 'example-access',
	token_type: 'Bearer',
	expires_in: 3600,
	scope: 'documents:read',
	refresh_token: 'example-next-refresh',
};

it('replaces a saved owner key when switching the profile to OAuth', async () => {
	for (const args of [
		['--api-key', 'example-key'],
		['--token', 'example-oauth-token'],
	]) {
		const program = new Command()
			.option('--json')
			.option('--api-key <key>')
			.option('--token <token>')
			.addCommand(configCommand);
		await program.parseAsync(['--json', ...args, 'config', 'set'], { from: 'user' });
	}
	expect(readConfigFile().profiles?.default).toEqual({ token: 'example-oauth-token' });
});

it.each(['config', 'login'])('saves a profile named __proto__ through %s', async (name) => {
	const program = new Command()
		.option('--json')
		.option('--profile <name>')
		.option('--api-key <key>')
		.option('--account-id <id>')
		.addCommand(configCommand)
		.addCommand(loginCommand);
	await program.parseAsync(
		[
			'--json',
			'--profile',
			'__proto__',
			'--api-key',
			'example-key',
			'--account-id',
			'example-account',
			...(name === 'config' ? ['config', 'set'] : ['login']),
		],
		{ from: 'user' },
	);
	const file = readConfigFile();
	expect(Object.hasOwn(file.profiles!, '__proto__')).toBe(true);
	const profileName = '__proto__';
	expect(file.profiles?.[profileName]).toEqual({
		api_key: 'example-key',
		account_id: 'example-account',
	});
});

it('preserves config changes made while login waits for an API key', async () => {
	writeConfigFile({
		default_profile: 'default',
		profiles: { default: {}, removed: { token: 'example-old-token' } },
	});
	vi.spyOn(prompts, 'promptSecret').mockImplementation(async () => {
		writeConfigFile({
			default_profile: 'other',
			profiles: {
				default: { webhook_secret: 'example-updated-secret' },
				other: { token: 'example-new-token' },
			},
		});
		return 'example-new-key';
	});
	const program = new Command()
		.option('--json')
		.option('--account-id <id>')
		.addCommand(loginCommand);
	await program.parseAsync(['--json', '--account-id', 'example-account', 'login'], {
		from: 'user',
	});
	expect(readConfigFile()).toEqual({
		default_profile: 'other',
		profiles: {
			default: {
				api_key: 'example-new-key',
				account_id: 'example-account',
				webhook_secret: 'example-updated-secret',
			},
			other: { token: 'example-new-token' },
		},
	});
});

beforeEach(() => {
	directory = mkdtempSync(path.join(tmpdir(), 'assinafy-command-'));
	vi.stubEnv('ASSINAFY_CONFIG_DIR', directory);
	vi.stubEnv('ASSINAFY_API_KEY', 'example-owner');
	vi.stubEnv('ASSINAFY_TOKEN', undefined);
	vi.stubEnv('ASSINAFY_ACCOUNT_ID', 'example-account');
	vi.stubEnv('ASSINAFY_BASE_URL', 'https://api.example.com/v1');
	vi.stubEnv('ASSINAFY_OAUTH_CLIENT_ID', undefined);
	vi.stubEnv('ASSINAFY_OAUTH_CLIENT_SECRET', undefined);
	stdout = '';
	stderr = '';
	vi.spyOn(process.stdout, 'write').mockImplementation((chunk) => {
		stdout += String(chunk);
		return true;
	});
	vi.spyOn(process.stderr, 'write').mockImplementation((chunk) => {
		stderr += String(chunk);
		return true;
	});
	process.exitCode = 0;
});
afterEach(() => {
	vi.unstubAllEnvs();
	vi.restoreAllMocks();
	rmSync(directory, { recursive: true, force: true });
	process.exitCode = 0;
});

it.each(['verify-code', 'verify-email'])(
	'verifies signer OTPs through %s without owner credentials',
	async (name) => {
		vi.stubEnv('ASSINAFY_API_KEY', undefined);
		vi.stubEnv('ASSINAFY_SIGNER_ACCESS_CODE', 'example-code');
		vi.stubEnv('ASSINAFY_VERIFICATION_CODE', '012345');
		const verify = vi.spyOn(SignerDocumentsResource.prototype, 'verifyCode').mockResolvedValue([]);
		const program = new Command().option('--json').addCommand(signerCommand);
		await program.parseAsync(['--json', 'signer', name], { from: 'user' });
		expect(verify).toHaveBeenCalledWith({
			signerAccessCode: 'example-code',
			verificationCode: '012345',
		});
		expect(JSON.parse(stdout)).toEqual([]);
		expect(stderr).toBe('');
	},
);

it('stops signer automatic reminders without owner credentials', async () => {
	vi.stubEnv('ASSINAFY_API_KEY', undefined);
	vi.stubEnv('ASSINAFY_SIGNER_ACCESS_CODE', 'example-code');
	const stop = vi.spyOn(SignerDocumentsResource.prototype, 'stopReminders').mockResolvedValue([]);
	const program = new Command().option('--json').addCommand(signerCommand);
	await program.parseAsync(['--json', 'signer', 'stop-reminders'], { from: 'user' });
	expect(stop).toHaveBeenCalledWith('example-code');
	expect(JSON.parse(stdout)).toEqual([]);
	expect(stderr).toBe('');
});

it('passes certificate operation tokens through the CLI without owner credentials', async () => {
	vi.stubEnv('ASSINAFY_API_KEY', undefined);
	vi.stubEnv('ASSINAFY_SIGNER_ACCESS_CODE', 'example-code');
	const start = vi
		.spyOn(SignerDocumentsResource.prototype, 'startCertificate')
		.mockResolvedValue({ token: 'example-token' });
	const complete = vi
		.spyOn(SignerDocumentsResource.prototype, 'completeCertificate')
		.mockResolvedValue({ signerName: 'Example Signer' });
	const program = new Command().option('--json').addCommand(signerCommand);
	await program.parseAsync(['--json', 'signer', 'certificate-start'], { from: 'user' });
	expect(start).toHaveBeenCalledWith('example-code', undefined, { scrolledToEnd: undefined });
	expect(JSON.parse(stdout)).toEqual({ token: 'example-token' });
	stdout = '';
	vi.stubEnv('ASSINAFY_CERTIFICATE_TOKEN', 'example-token');
	await program.parseAsync(['--json', 'signer', 'certificate-complete', '--scrolled-to-end'], {
		from: 'user',
	});
	expect(complete).toHaveBeenCalledWith('example-code', 'example-token', undefined, {
		scrolledToEnd: true,
	});
	expect(JSON.parse(stdout)).toEqual({ signerName: 'Example Signer' });
	expect(stderr).toBe('');
});

it('requires signer consent before opening a biometric capture session', async () => {
	vi.stubEnv('ASSINAFY_API_KEY', undefined);
	vi.stubEnv('ASSINAFY_SIGNER_ACCESS_CODE', 'example-code');
	const session = { id: 'session', url: 'https://example.com/capture#t=example', expires_at: null };
	const start = vi
		.spyOn(SignerDocumentsResource.prototype, 'startIdentityVerification')
		.mockResolvedValue(session);
	const status = vi
		.spyOn(SignerDocumentsResource.prototype, 'getIdentityVerification')
		.mockResolvedValue({
			can_start: true,
			status: null,
			url: null,
			expires_at: null,
			completed_at: null,
		});
	const program = new Command().option('--json').addCommand(signerCommand);
	await program.parseAsync(['--json', 'signer', 'identity-start'], { from: 'user' });
	expect(start).not.toHaveBeenCalled();
	expect(process.exitCode).toBe(1);
	expect(JSON.parse(stderr).error.message).toContain('--consent');
	stdout = '';
	stderr = '';
	process.exitCode = 0;
	await program.parseAsync(['--json', 'signer', 'identity-start', '--consent'], { from: 'user' });
	expect(start).toHaveBeenCalledWith('example-code', { consent: true });
	expect(JSON.parse(stdout)).toEqual(session);
	stdout = '';
	await program.parseAsync(['--json', 'signer', 'identity-status'], { from: 'user' });
	expect(status).toHaveBeenCalledWith('example-code');
	expect(JSON.parse(stdout).can_start).toBe(true);
});

it('confirms identity review decisions and downloads evidence to the explicit output path', async () => {
	const decide = vi
		.spyOn(AssignmentResource.prototype, 'reviewIdentityVerification')
		.mockResolvedValue({ status: 'Declined' } as never);
	const image = vi
		.spyOn(AssignmentResource.prototype, 'downloadIdentityVerificationImage')
		.mockResolvedValue(Buffer.from('example-image'));
	const program = new Command().option('--json').addCommand(assignmentsCommand);
	const args = [
		'--json',
		'assignments',
		'review-identity',
		'doc',
		'assignment',
		'signer',
		'--decision',
		'Rejected',
	];
	await program.parseAsync(args, { from: 'user' });
	expect(decide).not.toHaveBeenCalled();
	expect(process.exitCode).toBe(1);
	process.exitCode = 0;
	stderr = '';
	await program.parseAsync([...args, '--yes', '--note', 'Example note'], { from: 'user' });
	expect(decide).toHaveBeenCalledWith('doc', 'assignment', 'signer', {
		decision: 'Rejected',
		note: 'Example note',
	});
	stdout = '';
	const output = path.join(directory, 'evidence.bin');
	await program.parseAsync(
		[
			'--json',
			'assignments',
			'identity-image',
			'doc',
			'assignment',
			'signer',
			'--name',
			'face',
			'--output',
			output,
		],
		{ from: 'user' },
	);
	expect(image).toHaveBeenCalledWith('doc', 'assignment', 'signer', 'face');
	expect(JSON.parse(stdout).path).toBe(output);
});

it('forwards government IDs unchanged from signer create and update', async () => {
	const create = vi
		.spyOn(SignerResource.prototype, 'create')
		.mockResolvedValue({ id: 'signer' } as never);
	const update = vi
		.spyOn(SignerResource.prototype, 'update')
		.mockResolvedValue({ id: 'signer' } as never);
	const program = new Command().option('--json').addCommand(signersCommand);
	await program.parseAsync(
		[
			'--json',
			'signers',
			'create',
			'--name',
			'Example Signer',
			'--government-id',
			'AB.CDE.FGH/0001-00',
		],
		{ from: 'user' },
	);
	expect(create).toHaveBeenCalledWith(
		{ full_name: 'Example Signer', government_id: 'AB.CDE.FGH/0001-00' },
		'example-account',
		{ idempotencyKey: undefined },
	);
	await program.parseAsync(
		['--json', 'signers', 'update', 'signer', '--government-id', 'AB.CDE.FGH/0001-00'],
		{ from: 'user' },
	);
	expect(update).toHaveBeenCalledWith(
		'signer',
		{ government_id: 'AB.CDE.FGH/0001-00' },
		'example-account',
	);
});

it('passes creation keys, hidden signers, link cancellation and tag listing options to the SDK', async () => {
	const file = path.join(directory, 'example.pdf');
	writeFileSync(file, '%PDF-1.7');
	const upload = vi.spyOn(DocumentResource.prototype, 'upload').mockResolvedValue(uploaded);
	const assign = vi
		.spyOn(AssignmentResource.prototype, 'create')
		.mockResolvedValue({ id: 'assignment' } as never);
	const update = vi
		.spyOn(SignerResource.prototype, 'update')
		.mockResolvedValue({ id: 'signer' } as never);
	const tags = vi
		.spyOn(TagResource.prototype, 'list')
		.mockResolvedValue([
			{ id: 'tag', name: 'Example', color: null, in_use: true, documents_count: 7 } as never,
		]);
	const run = (...args: string[]) =>
		new Command()
			.option('--json')
			.addCommand(documentsCommand)
			.addCommand(assignmentsCommand)
			.addCommand(signersCommand)
			.addCommand(tagsCommand)
			.parseAsync(args, { from: 'user' });

	await run('--json', 'documents', 'upload', file, '--idempotency-key', 'example-key');
	expect(upload.mock.calls[0]?.[1]).toMatchObject({ idempotencyKey: 'example-key' });
	await run(
		...['--json', 'assignments', 'create', 'doc', '--signer-ids', 'signer'],
		...['--hide-signers', '--hide-signer-count'],
	);
	expect(assign.mock.calls[0]?.[1]).toMatchObject({ hide_signers: true, hide_signer_count: true });
	await run(
		...['--json', 'signers', 'update', 'signer', '--email', 'new@example.com'],
		'--cancel-previous-links',
	);
	expect(update.mock.calls[0]?.[1]).toEqual({
		email: 'new@example.com',
		cancel_previous_links: true,
	});
	await run(
		...['tags', 'list', '--sort=-updated_at', '--page', '2', '--per-page', '50'],
		...['--expand', 'in_use,documents_count'],
	);
	expect(tags.mock.calls[0]?.[0]).toMatchObject({
		sort: '-updated_at',
		page: 2,
		expand: 'in_use,documents_count',
	});
	expect(stdout).toContain('DOCUMENTS');
	expect(stdout).toContain('7');
});

it('prints the webhook creation secret in human output and supports exact URL lookup and deletion', async () => {
	vi.spyOn(WebhookResource.prototype, 'createEndpoint').mockResolvedValue({
		id: 'endpoint',
		secret: 'whsec_ZXhhbXBsZS1zZWNyZXQ=',
	} as never);
	const list = vi.spyOn(WebhookResource.prototype, 'listEndpoints').mockResolvedValue([]);
	const remove = vi.spyOn(WebhookResource.prototype, 'deleteEndpointByUrl').mockResolvedValue([]);
	const program = new Command().option('--json').addCommand(webhooksCommand);
	await program.parseAsync(
		[
			'webhooks',
			'endpoints',
			'create',
			'--url',
			'https://example.com/hook',
			'--email',
			'ops@example.com',
			'--signing',
		],
		{ from: 'user' },
	);
	expect(stdout).toContain('whsec_ZXhhbXBsZS1zZWNyZXQ=');
	await program.parseAsync(
		['--json', 'webhooks', 'endpoints', 'list', '--url', 'https://example.com/hook'],
		{ from: 'user' },
	);
	expect(list).toHaveBeenCalledWith('example-account', { url: 'https://example.com/hook' });
	await program.parseAsync(
		['--json', 'webhooks', 'endpoints', 'delete-by-url', '--url', 'https://example.com/hook'],
		{ from: 'user' },
	);
	expect(remove).not.toHaveBeenCalled();
	await program.parseAsync(
		[
			'--json',
			'webhooks',
			'endpoints',
			'delete-by-url',
			'--url',
			'https://example.com/hook',
			'--yes',
		],
		{ from: 'user' },
	);
	expect(remove).toHaveBeenCalledWith('https://example.com/hook', 'example-account');
});

it('prints the processed document after upload --wait', async () => {
	vi.spyOn(DocumentResource.prototype, 'upload').mockResolvedValue(uploaded);
	vi.spyOn(DocumentResource.prototype, 'waitUntilReady').mockResolvedValue({
		...uploaded,
		status: 'metadata_ready',
		assignment: null,
		signing_url: undefined,
	});
	const program = new Command().option('--json').addCommand(documentsCommand);
	await program.parseAsync(['--json', 'documents', 'upload', 'example.pdf', '--wait'], {
		from: 'user',
	});
	expect(JSON.parse(stdout)).toMatchObject({ id: uploaded.id, status: 'metadata_ready' });
});

it('preserves the uploaded document ID and HTTP status when waiting fails', async () => {
	const upload = vi.spyOn(DocumentResource.prototype, 'upload').mockResolvedValue(uploaded);
	vi.spyOn(DocumentResource.prototype, 'waitUntilReady').mockRejectedValue(
		new ApiError('Unavailable', 503),
	);
	const program = new Command().option('--json').addCommand(documentsCommand);
	await program.parseAsync(['--json', 'documents', 'upload', 'example.pdf', '--wait'], {
		from: 'user',
	});
	expect(JSON.parse(stderr).error).toMatchObject({
		statusCode: 503,
		details: { documentId: uploaded.id },
	});
	expect(upload).toHaveBeenCalledTimes(1);
	expect(stdout).toBe('');
	expect(process.exitCode).toBe(1);
});

it('uses OAuth environment variables and prints the complete rotated token response', async () => {
	vi.stubEnv('ASSINAFY_OAUTH_CLIENT_ID', 'example-client');
	vi.stubEnv('ASSINAFY_OAUTH_CLIENT_SECRET', 'example-secret');
	vi.stubEnv('ASSINAFY_OAUTH_REFRESH_TOKEN', 'example-current-refresh');
	const token = vi.spyOn(OAuthResource.prototype, 'token').mockResolvedValue(tokens);
	const program = new Command().option('--json').addCommand(oauthCommand);
	await program.parseAsync(
		['--json', 'oauth', 'refresh', '--resource', 'https://api.example.com'],
		{ from: 'user' },
	);
	expect(token).toHaveBeenCalledWith({
		grant_type: 'refresh_token',
		client_id: 'example-client',
		client_secret: 'example-secret',
		refresh_token: 'example-current-refresh',
		resource: 'https://api.example.com',
	});
	expect(JSON.parse(stdout)).toEqual(tokens);
	expect(stderr).toBe('');
});

it('stops oauth refresh without a replacement token and asks for a new connection', async () => {
	vi.stubEnv('ASSINAFY_OAUTH_REFRESH_TOKEN', 'example-current-refresh');
	const create = cliClient.createClient;
	vi.spyOn(cliClient, 'createClient').mockImplementation((config, options) => {
		const client = create(config, options);
		client.getAxiosInstance().defaults.adapter = async (request) => ({
			data: { ...tokens, refresh_token: 'example-current-refresh' },
			status: 200,
			statusText: 'OK',
			headers: {},
			config: request,
		});
		return client;
	});
	const program = new Command().option('--json').addCommand(oauthCommand);
	await program.parseAsync(['--json', 'oauth', 'refresh'], { from: 'user' });
	expect(stdout).toBe('');
	expect(stderr).not.toMatch(/example-current-refresh|example-access/);
	expect(JSON.parse(stderr).error).toMatchObject({
		code: 'validation_error',
		message: expect.stringMatching(/do not reuse it.*assinafy oauth connect/),
		details: { field: 'refresh_token' },
	});
	expect(process.exitCode).toBe(1);
});

it('loads the saved authorization request and passes the complete callback to validation', async () => {
	const request = {
		authorization_url: 'https://auth.example.com/oauth/authorize',
		state: 'example-state',
		code_verifier: 'a'.repeat(43),
		issuer: 'https://auth.example.com',
		client_id: 'example-client',
		redirect_uri: 'https://example.com/callback',
		resource: 'https://api.example.com',
	};
	const file = path.join(directory, 'pending.json');
	writeFileSync(file, JSON.stringify(request), { mode: 0o600 });
	const callback =
		'https://example.com/callback?code=example-code&state=example-state&iss=https%3A%2F%2Fauth.example.com';
	vi.stubEnv('ASSINAFY_OAUTH_CALLBACK_URL', callback);
	vi.stubEnv('ASSINAFY_OAUTH_CLIENT_SECRET', 'example-secret');
	const exchange = vi.spyOn(OAuthResource.prototype, 'exchangeCode').mockResolvedValue(tokens);
	const program = new Command().option('--json').addCommand(oauthCommand);
	await program.parseAsync(['--json', 'oauth', 'exchange', '--request', file], { from: 'user' });
	expect(exchange).toHaveBeenCalledWith(callback, request, 'example-secret');
	expect(JSON.parse(stdout)).toEqual(tokens);
});

it.each([true, false])(
	'connects a public OAuth app with browser opening set to %s',
	async (browser) => {
		vi.stubEnv('ASSINAFY_OAUTH_CLIENT_SECRET', 'example-unused-confidential-secret');
		const url = 'https://auth.example.com/oauth/authorize?state=example-state';
		const connect = vi
			.spyOn(browserOAuth, 'connectOAuth')
			.mockImplementation(async (_oauth, _options, authorize) => {
				await authorize(url);
				return tokens;
			});
		const open = vi.spyOn(browserOAuth, 'openBrowser').mockRejectedValue(new Error('No browser'));
		const program = new Command().option('--json').addCommand(oauthCommand);
		await program.parseAsync(
			['--json', 'oauth', 'connect', '--timeout', '120', ...(browser ? [] : ['--no-browser'])],
			{ from: 'user' },
		);
		expect(connect).toHaveBeenCalledWith(
			expect.any(OAuthResource),
			{
				clientId: '96BZZ0sZTb2NkEXt1GCaIRCTprI2YKHZr8JDHawuXUyCLC88',
				redirectUri: 'https://integrations.assinafy.com.br/assinafy-cli/oauth-callback',
				scopes: [
					'account:read',
					'documents:read',
					'documents:write',
					'templates:read',
					'templates:write',
					'webhooks:write',
					'offline_access',
				],
			},
			expect.any(Function),
			120_000,
		);
		expect(open).toHaveBeenCalledTimes(browser ? 1 : 0);
		expect(JSON.parse(stdout)).toEqual(tokens);
		expect(stderr).toContain(url);
		expect(stderr).not.toContain('example-unused-confidential-secret');
		expect(stderr.includes('Could not open')).toBe(browser);
	},
);

it('allows explicit client and scope selections over environment and bundled defaults', async () => {
	vi.stubEnv('ASSINAFY_OAUTH_CLIENT_ID', 'example-public-client');
	const connect = vi.spyOn(browserOAuth, 'connectOAuth').mockResolvedValue(tokens);
	const program = new Command().option('--json').addCommand(oauthCommand);
	await program.parseAsync(
		[
			'--json',
			'oauth',
			'connect',
			'--client-id',
			'example-flag-client',
			'--scope',
			'templates:read templates:write',
		],
		{ from: 'user' },
	);
	expect(connect.mock.calls[0]![1]).toMatchObject({
		clientId: 'example-flag-client',
		scopes: ['templates:read', 'templates:write'],
	});
	expect(JSON.parse(stdout)).toEqual(tokens);
});

it.each(['refresh', 'revoke'] as const)(
	'uses the bundled public client ID for %s',
	async (name) => {
		const token = vi.spyOn(OAuthResource.prototype, 'token').mockResolvedValue(tokens);
		const revoke = vi.spyOn(OAuthResource.prototype, 'revoke').mockResolvedValue(undefined);
		const program = new Command().option('--json').addCommand(oauthCommand);
		await program.parseAsync(['--json', 'oauth', name, `--${name}-token`, 'example-token'], {
			from: 'user',
		});
		expect(name === 'refresh' ? token : revoke).toHaveBeenCalledWith(
			expect.objectContaining({
				client_id: '96BZZ0sZTb2NkEXt1GCaIRCTprI2YKHZr8JDHawuXUyCLC88',
				client_secret: undefined,
			}),
		);
		expect(JSON.parse(stdout)).toEqual(name === 'refresh' ? tokens : { revoked: true });
		expect(stderr).toBe('');
	},
);

it('explains an invalid_scope refusal and leaves other errors untouched', async () => {
	const { withScopeHint } = await import('./oauth');
	const { ValidationError } = await import('../api');
	const refused = new ValidationError('OAuth authorization was declined or failed: invalid_scope', {
		oauthError: 'invalid_scope',
	});
	const hinted = withScopeHint(refused) as InstanceType<typeof ValidationError>;
	expect(hinted).toBeInstanceOf(ValidationError);
	expect(hinted.message).toContain('webhooks:write');
	expect(hinted.message).toContain('seven registered scopes');
	expect(hinted.message).toContain('--scope');
	expect(hinted.errors).toEqual({ oauthError: 'invalid_scope' });

	const denied = new ValidationError('OAuth authorization was declined or failed: access_denied', {
		oauthError: 'access_denied',
	});
	expect(withScopeHint(denied)).toBe(denied);
	const other = new Error('boom');
	expect(withScopeHint(other)).toBe(other);
});

it('completes a two-factor login challenge without owner credentials', async () => {
	vi.stubEnv('ASSINAFY_API_KEY', undefined);
	vi.stubEnv('ASSINAFY_PASSWORD', 'example-password');
	vi.stubEnv('ASSINAFY_MFA_CODE', '123456');
	const session = {
		access_token: 'example-access',
		user: { id: 'example-user', name: 'Example', email: 'user@example.com' },
		accounts: [],
	};
	vi.spyOn(AuthenticationResource.prototype, 'login').mockResolvedValue({
		mfa_token: 'example-challenge',
	});
	const verify = vi.spyOn(AuthenticationResource.prototype, 'verifyMfa').mockResolvedValue(session);
	const program = new Command().option('--json').addCommand(authCommand);
	await program.parseAsync(['--json', 'auth', 'login', 'user@example.com'], { from: 'user' });
	expect(verify).toHaveBeenCalledWith({ mfa_token: 'example-challenge', code: '123456' });
	expect(JSON.parse(stdout)).toMatchObject({ access_token: 'example-access' });
});

it('reports a login response without an access token instead of printing a session', async () => {
	vi.stubEnv('ASSINAFY_PASSWORD', 'example-password');
	vi.spyOn(AuthenticationResource.prototype, 'login').mockResolvedValue({
		access_token: '',
		user: { id: 'example-user', name: 'Example', email: 'user@example.com' },
		accounts: [],
	});
	const program = new Command().option('--json').addCommand(authCommand);
	await program.parseAsync(['--json', 'auth', 'login', 'user@example.com'], { from: 'user' });
	expect(stdout).toBe('');
	expect(JSON.parse(stderr).error.message).toBe('Login did not return an access token.');
	expect(process.exitCode).toBe(1);
});

it('maps webhook endpoint flags to a partial update and leaves omitted booleans out', async () => {
	const update = vi
		.spyOn(WebhookResource.prototype, 'updateEndpoint')
		.mockResolvedValue({ id: 'example-endpoint' } as never);
	const program = new Command().option('--json').addCommand(webhooksCommand);
	await program.parseAsync(
		['--json', 'webhooks', 'endpoints', 'update', 'example-endpoint', '--no-signing'],
		{ from: 'user' },
	);
	await program.parseAsync(
		[
			'--json',
			'webhooks',
			'endpoints',
			'update',
			'example-endpoint',
			'--name',
			'ERP',
			'--inactive',
		],
		{ from: 'user' },
	);
	expect(update.mock.calls).toEqual([
		['example-endpoint', { signing_enabled: false }, 'example-account'],
		['example-endpoint', { name: 'ERP', is_active: false }, 'example-account'],
	]);
});

it('creates signed webhook endpoints with the default event set', async () => {
	const create = vi
		.spyOn(WebhookResource.prototype, 'createEndpoint')
		.mockResolvedValue({ id: 'example-endpoint' } as never);
	const program = new Command().option('--json').addCommand(webhooksCommand);
	await program.parseAsync(
		[
			'--json',
			'webhooks',
			'endpoints',
			'create',
			'--url',
			'https://example.com/hook',
			'--email',
			'ops@example.com',
			'--signing',
		],
		{ from: 'user' },
	);
	expect(create).toHaveBeenCalledWith(
		{ url: 'https://example.com/hook', email: 'ops@example.com', signing_enabled: true },
		'example-account',
	);
});

it('verifies a signed webhook delivery file with the configured secret', async () => {
	const secret = Buffer.from('example-webhook-secret').toString('base64');
	vi.stubEnv('ASSINAFY_WEBHOOK_SECRET', `whsec_${secret}`);
	const body = '{"event":"document_ready"}';
	const bodyFile = path.join(directory, 'body.json');
	writeFileSync(bodyFile, body);
	const timestamp = String(Math.floor(Date.now() / 1000));
	const signature = createHmac('sha256', Buffer.from(secret, 'base64'))
		.update(`msg_1.${timestamp}.${body}`)
		.digest('base64');
	const args = ['--id', 'msg_1', '--timestamp', timestamp];
	const program = () => new Command().option('--json').addCommand(webhooksCommand);
	await program().parseAsync(
		['--json', 'webhooks', 'verify', bodyFile, ...args, '--signature', `v1,${signature}`],
		{ from: 'user' },
	);
	expect(JSON.parse(stdout)).toEqual({ valid: true, id: 'msg_1' });
	expect(process.exitCode).toBe(0);
	await program().parseAsync(
		['--json', 'webhooks', 'verify', bodyFile, ...args, '--signature', 'v1,invalid'],
		{ from: 'user' },
	);
	expect(process.exitCode).toBe(1);
	expect(stderr).toContain('Invalid webhook signature');
	expect(stderr).not.toContain(secret);
});

it('sends signing tokens with the email-only production body', async () => {
	const send = vi.spyOn(DocumentResource.prototype, 'sendToken').mockResolvedValue({
		document: {
			resource: 'document',
			id: 'example-document',
			name: 'example.pdf',
			page_count: 1,
			created_by: 'Example User',
		},
		channel: 'email',
		recipient: 'signer@example.com',
	});
	const program = new Command().option('--json').addCommand(documentsCommand);
	await program.parseAsync(
		['--json', 'documents', 'send-token', 'example-document', '--email', 'signer@example.com'],
		{ from: 'user' },
	);
	expect(send).toHaveBeenCalledWith('example-document', 'signer@example.com');
	expect(JSON.parse(stdout)).toMatchObject({ channel: 'email', recipient: 'signer@example.com' });
});

it('lists signer documents with owner credentials when no access code is given', async () => {
	vi.stubEnv('ASSINAFY_SIGNER_ACCESS_CODE', undefined);
	const create = vi.spyOn(cliClient, 'createClient');
	const list = vi
		.spyOn(SignerDocumentsResource.prototype, 'listAsOwner')
		.mockResolvedValue({ data: [] });
	const program = new Command().option('--json').addCommand(signerCommand);
	await program.parseAsync(['--json', 'signer', 'documents', 'example-signer'], { from: 'user' });
	expect(list).toHaveBeenCalledWith('example-signer', expect.any(Object));
	expect(create.mock.calls[0]?.[1]).toBeUndefined();
});
