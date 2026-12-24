import { mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Command } from '@commander-js/extra-typings';
import { expect, it, vi } from 'vitest';
import { AssinafyClient } from '../api';
import * as cliClient from '../lib/client';
import { assignmentsCommand } from './assignments';
import { documentsCommand } from './documents';
import { embedCommand } from './embed';
import { envelopesCommand } from './envelopes';
import { fieldsCommand } from './fields';
import { scheduledSendsCommand } from './scheduled-sends';
import { signerCommand } from './signer';
import { teamsCommand } from './teams';
import { templatesCommand } from './templates';
import { usersCommand } from './users';
import { webhooksCommand } from './webhooks';
import { workspacesCommand } from './workspaces';

it('runs envelope, embedded signing, delivery and notification CLI flows over local HTTP', async () => {
	const directory = mkdtempSync(path.join(tmpdir(), 'assinafy-envelope-flow-'));
	type Exchange = {
		method: string;
		path: string;
		body?: unknown;
		response?: unknown;
		public?: boolean;
		code?: boolean;
		scrolled?: boolean;
		idempotencyKey?: string;
		query?: string;
	};
	const queue: Exchange[] = [];
	const failures: unknown[] = [];
	const server = createServer(async (request, response) => {
		try {
			const next = queue.shift();
			expect(next, `Unexpected request ${request.method} ${request.url}`).toBeDefined();
			if (!next) throw new Error('Unexpected request');
			const url = new URL(request.url!, 'http://localhost');
			expect(request.method).toBe(next.method);
			if (next.query) expect(url.search).toBe(next.query);
			expect(url.pathname).toBe(`/v1${next.path}`);
			expect(request.headers['x-api-key']).toBe(next.public ? undefined : 'example-owner');
			expect(request.headers.authorization).toBeUndefined();
			expect(request.headers['idempotency-key']).toBe(next.idempotencyKey);
			expect(url.searchParams.get('scrolled_to_end')).toBe(next.scrolled ? 'true' : null);
			if (next.code) expect(url.searchParams.get('signer-access-code')).toBe('example-code');
			if (next.path === '/sign') expect(url.searchParams.get('document_id')).toBe('document');
			const chunks: Buffer[] = [];
			for await (const chunk of request) chunks.push(Buffer.from(chunk));
			const body = Buffer.concat(chunks).toString();
			expect(body ? JSON.parse(body) : undefined).toEqual(next.body);
			if (Buffer.isBuffer(next.response)) {
				response.setHeader('Content-Type', 'application/octet-stream');
				response.end(next.response);
			} else {
				response.setHeader('Content-Type', 'application/json');
				response.end(JSON.stringify({ status: 200, message: '', data: next.response ?? [] }));
			}
		} catch (error) {
			failures.push(error);
			response.writeHead(500).end();
		}
	});
	try {
		await new Promise<void>((resolve, reject) => {
			server.once('error', reject);
			server.listen(0, '127.0.0.1', resolve);
		});
		const address = server.address();
		if (!address || typeof address === 'string') throw new Error('No server address');
		vi.stubEnv('ASSINAFY_CONFIG_DIR', directory);
		vi.stubEnv('ASSINAFY_API_KEY', 'example-owner');
		vi.stubEnv('ASSINAFY_ACCOUNT_ID', 'account');
		vi.stubEnv('ASSINAFY_SIGNER_ACCESS_CODE', 'example-code');
		vi.stubEnv('ASSINAFY_EMBED_SESSION_TOKEN', 'session-token');
		vi.stubEnv('ASSINAFY_DOWNLOAD_TOKEN', 'download-token');
		vi.spyOn(cliClient, 'createClient').mockImplementation(
			(_config, options) =>
				new AssinafyClient({
					baseUrl: `http://127.0.0.1:${address.port}/v1`,
					allowInsecureHttp: true,
					apiKey: options?.omitCredentials ? undefined : 'example-owner',
					allowUnauthenticated: true,
					accountId: 'account',
				}),
		);
		let stdout = '';
		let stderr = '';
		vi.spyOn(process.stdout, 'write').mockImplementation((chunk) => {
			stdout += String(chunk);
			return true;
		});
		vi.spyOn(process.stderr, 'write').mockImplementation((chunk) => {
			stderr += String(chunk);
			return true;
		});
		const program = new Command()
			.exitOverride()
			.option('--json')
			.option('-q, --quiet')
			.addCommand(templatesCommand)
			.addCommand(fieldsCommand)
			.addCommand(envelopesCommand)
			.addCommand(assignmentsCommand)
			.addCommand(documentsCommand)
			.addCommand(scheduledSendsCommand)
			.addCommand(embedCommand)
			.addCommand(signerCommand)
			.addCommand(workspacesCommand)
			.addCommand(teamsCommand)
			.addCommand(usersCommand)
			.addCommand(webhooksCommand);
		async function run(args: string[], exchanges: Exchange[], failure = false) {
			queue.push(...exchanges);
			stdout = '';
			stderr = '';
			process.exitCode = 0;
			await program.parseAsync(['--json', '-q', ...args], { from: 'user' });
			expect(failures).toEqual([]);
			expect(queue).toHaveLength(0);
			expect(process.exitCode, stderr).toBe(failure ? 1 : 0);
			return stdout ? JSON.parse(stdout) : undefined;
		}

		await run(
			[
				'assignments',
				'create',
				'doc',
				'--signer-ids',
				'signer',
				'--require-signature-image',
				'--idempotency-key',
				'assignment-key',
			],
			[
				{
					method: 'POST',
					path: '/documents/doc/assignments',
					idempotencyKey: 'assignment-key',
					body: {
						method: 'virtual',
						signers: [{ id: 'signer' }],
						require_signature_image: true,
					},
					response: { id: 'assignment' },
				},
			],
		);
		const filters = ['--status', 'expired,certificated', '--method', 'virtual', '--tags', 'a,b'];
		const filterQuery = 'status=expired,certificated&method=virtual&tags=a,b';
		await run(
			['documents', 'search', 'Contract', ...filters],
			[
				{
					method: 'GET',
					path: '/accounts/account/documents/search',
					query: `?${filterQuery}&search=Contract`,
				},
			],
		);
		await run(
			['signer', 'search', 'signer', 'Contract', ...filters, '--sort=-updated_at', '--page', '2'],
			[
				{
					method: 'GET',
					path: '/signers/signer/documents/search',
					public: true,
					code: true,
					query: `?page=2&sort=-updated_at&${filterQuery}&search=Contract&signer-access-code=example-code`,
				},
			],
		);
		await run(
			['signer', 'documents', 'signer', ...filters],
			[
				{
					method: 'GET',
					path: '/signers/signer/documents',
					public: true,
					code: true,
					query: `?${filterQuery}&signer-access-code=example-code`,
				},
			],
		);

		const approvers = [{ id: 'reviewer', verification_method: 'Whatsapp' }];
		await run(
			['assignments', 'create', 'doc', '--signer-ids', 'signer', '--approvers', '{}'],
			[],
			true,
		);
		expect(JSON.parse(stderr).error.message).toContain('--approvers');
		const workflowOptions = [
			'doc',
			'--signer-ids',
			'signer',
			'--allow-handoff',
			'--approvers',
			JSON.stringify(approvers),
		];
		const assignmentBody = {
			method: 'virtual',
			signers: [{ id: 'signer' }],
			approvers,
			allow_handoff: true,
		};
		for (const action of ['estimate-cost', 'create']) {
			await run(
				['assignments', action, ...workflowOptions],
				[
					{
						method: 'POST',
						path: `/documents/doc/assignments${action === 'create' ? '' : '/estimate-cost'}`,
						body: assignmentBody,
						response: { id: 'assignment' },
					},
				],
			);
		}
		const preview = {
			documents: [{ id: 'doc', name: 'Example' }],
			channels: ['Email'],
			credits: 0,
		};
		const replacement = '/documents/doc/signers/signer/replacement';
		expect(
			await run(
				['assignments', 'preview-replacement', 'doc', 'signer'],
				[{ method: 'GET', path: replacement, response: preview }],
			),
		).toEqual(preview);
		const change = ['--document-ids', 'doc', '--reason', 'Contact changed', '--yes'];
		const reviewed = { document_ids: ['doc'], reason: 'Contact changed' };
		await run(
			[
				'assignments',
				'replace-signer',
				'doc',
				'signer',
				'--new-signer-id',
				'new',
				'--max-total-credits',
				'0',
				...change,
			],
			[
				{
					method: 'POST',
					path: replacement,
					body: { ...reviewed, signer_id: 'new', max_total_credits: 0 },
				},
			],
		);
		const participant = { public: true, code: true };
		const workflow = { role: 'signer', handoff: preview };
		expect(
			await run(
				['signer', 'workflow'],
				[{ ...participant, method: 'GET', path: '/signers/workflow', response: workflow }],
			),
		).toEqual(workflow);
		await run(
			['signer', 'handoff', '--full-name', 'Example', '--email', 'new@example.com', ...change],
			[
				{
					...participant,
					method: 'POST',
					path: '/signers/handoff',
					body: { ...reviewed, full_name: 'Example', email: 'new@example.com' },
				},
			],
		);
		await run(
			['signer', 'approve', '--scrolled-to-end', '--yes'],
			[
				{
					...participant,
					method: 'POST',
					path: '/signers/approve',
					body: { scrolled_to_end: true },
				},
			],
		);

		const retention = '/accounts/account/document-retention';
		const visible = { kept: false, deletes_on: null };
		const kept = { kept: true, deletes_on: null };
		const hidden = { id: 'document', name: null, hidden_on: '2027-01-08', erases_on: '2027-02-07' };
		const workspace = ['workspaces', 'retention'];
		expect(
			await run(
				[...workspace, 'get', 'account'],
				[{ method: 'GET', path: retention, response: { period: null } }],
			),
		).toEqual({ period: null });
		for (const period of ['P6M', null]) {
			const body = { period };
			expect(
				await run(
					[...workspace, 'set', 'account', '--period', period ?? 'off', '--yes'],
					[{ method: 'PUT', path: retention, body, response: body }],
				),
			).toEqual(body);
		}
		expect(
			await run(
				['documents', 'retention', 'document'],
				[{ method: 'GET', path: '/documents/document/retention', response: visible }],
			),
		).toEqual(visible);
		expect(
			await run(
				['documents', 'keep', 'document', '--yes'],
				[{ method: 'PUT', path: '/documents/document/retention/keep', response: kept }],
			),
		).toEqual(kept);
		expect(
			await run(
				[...workspace, 'hidden', 'account', '--page', '2', '--per-page', '3'],
				[
					{
						method: 'GET',
						path: `${retention}/hidden`,
						query: '?page=2&per-page=3',
						response: [hidden],
					},
				],
			),
		).toEqual({ data: [hidden] });
		expect(
			await run(
				[...workspace, 'restore', 'account', 'document', '--yes'],
				[{ method: 'PUT', path: `${retention}/hidden/document/restore`, response: kept }],
			),
		).toEqual(kept);
		const row = { id: 'document', awaiting_certification: false };
		expect(
			await run(
				['documents', 'search', '--expand', 'awaiting_certification'],
				[
					{
						method: 'GET',
						path: '/accounts/account/documents/search',
						query: '?expand=awaiting_certification',
						response: [row],
					},
				],
			),
		).toEqual({ data: [row] });
		await run(
			['templates', 'set-team', 'template', '--unfile', '--yes'],
			[
				{
					method: 'PUT',
					path: '/accounts/account/templates/template/team',
					body: { team_id: null },
				},
			],
		);
		await run(
			['workspaces', 'update', 'account', '--require-mfa', 'false'],
			[{ method: 'PUT', path: '/accounts/account', body: { require_mfa: false } }],
		);
		await run(
			[
				'fields',
				'create',
				'--name',
				'Plan',
				'--type',
				'choice',
				'--choices',
				'["A","B"]',
				'--display',
				'radio',
				'--optional',
			],
			[
				{
					method: 'POST',
					path: '/accounts/account/fields',
					body: {
						type: 'choice',
						name: 'Plan',
						choices: ['A', 'B'],
						display: 'radio',
						is_required: false,
					},
				},
			],
		);
		await run(['fields', 'update', 'field', '--choices', '{}'], [], true);
		expect(JSON.parse(stderr).error.message).toMatch(/JSON array/);
		await run(
			['fields', 'update', 'field', '--choices', '["A","C"]', '--required'],
			[
				{
					method: 'PUT',
					path: '/accounts/account/fields/field',
					body: { choices: ['A', 'C'], is_required: true },
				},
			],
		);
		const teamPath = '/accounts/account/teams';
		const team = { id: 'team', name: 'Legal', visibility: 'sender', member_ids: [] };
		expect(
			await run(
				['teams', 'create', '--name', 'Legal', '--visibility', 'sender'],
				[
					{
						method: 'POST',
						path: teamPath,
						body: { name: 'Legal', visibility: 'sender' },
						response: team,
					},
				],
			),
		).toEqual(team);
		await run(['teams', 'list'], [{ method: 'GET', path: teamPath, response: [team] }]);
		await run(
			['teams', 'update', 'team', '--name', 'Finance'],
			[{ method: 'PUT', path: `${teamPath}/team`, body: { name: 'Finance' } }],
		);
		await run(
			['teams', 'add-members', 'team', '--user-ids', 'user,second'],
			[
				{
					method: 'POST',
					path: `${teamPath}/team/members`,
					body: { user_ids: ['user', 'second'] },
				},
			],
		);
		const access = '/accounts/account/members/user/credentials';
		await run(['teams', 'credentials', 'user'], [{ method: 'GET', path: access }]);
		const reach = { api_key: false, oauth_grants: { grant: true } };
		await run(
			['teams', 'set-credentials', 'user', '--data', JSON.stringify(reach), '--yes'],
			[{ method: 'PUT', path: access, body: reach }],
		);
		await run(
			['teams', 'remove-member', 'team', 'user', '--yes'],
			[{ method: 'DELETE', path: `${teamPath}/team/members/user` }],
		);
		await run(
			['documents', 'set-team', 'doc', '--team-id', 'team', '--yes'],
			[{ method: 'PUT', path: '/documents/doc/team', body: { team_id: 'team' } }],
		);
		await run(
			['envelopes', 'set-team', 'env', '--unfile', '--yes'],
			[{ method: 'PUT', path: '/accounts/account/envelopes/env/team', body: { team_id: null } }],
		);
		await run(
			['teams', 'move', 'team', '--unfile', '--yes'],
			[{ method: 'PUT', path: `${teamPath}/team/move`, body: { team_id: null } }],
		);
		await run(
			['teams', 'delete', 'team', '--yes'],
			[{ method: 'DELETE', path: `${teamPath}/team` }],
		);
		await run(
			['workspaces', 'customer', 'account'],
			[{ method: 'GET', path: '/accounts/account/customer' }],
		);
		await run(
			['workspaces', 'update-customer', 'account', '--data', '{"name":"Example"}'],
			[{ method: 'PUT', path: '/accounts/account/customer', body: { name: 'Example' } }],
		);
		expect(
			await run(
				['signer', 'language', 'en-US'],
				[
					{
						method: 'PUT',
						path: '/signers/language',
						public: true,
						code: true,
						body: { language: 'en-US' },
						response: { language: 'en' },
					},
				],
			),
		).toEqual({ language: 'en' });
		const field = {
			field_id: 'field',
			signer_id: 'signer',
			display_settings: { top: 10, left: 10, width: 200, height: 90, fontSize: 12 },
		};
		const entries = [
			{ page_id: 'page', fields: [field] },
			{ page_id: 'second', fields: [field] },
		];
		await run(
			[
				'assignments',
				'estimate-cost',
				'doc',
				'--method',
				'collect',
				'--entries',
				JSON.stringify(entries),
			],
			[
				{
					method: 'POST',
					path: '/documents/doc/assignments/estimate-cost',
					body: { method: 'collect', entries, signers: [{ id: 'signer' }] },
				},
			],
		);
		const payload = {
			name: 'Example',
			max_total_credits: 0,
			signers: [{ id: 'signer', embedded: true }],
			documents: [{ id: 'document', signer_ids: ['signer'] }],
		};
		await run(
			['envelopes', 'estimate-cost', '--data', JSON.stringify(payload)],
			[
				{
					method: 'POST',
					path: '/accounts/account/envelopes/estimate-cost',
					body: payload,
					response: { total_credits: 0, has_sufficient_resources: true },
				},
			],
		);
		expect(
			await run(
				[
					'envelopes',
					'create',
					'--data',
					JSON.stringify(payload),
					'--idempotency-key',
					'operation-key',
				],
				[
					{
						method: 'POST',
						path: '/accounts/account/envelopes',
						body: payload,
						idempotencyKey: 'operation-key',
						response: { id: 'envelope' },
					},
				],
			),
		).toEqual({ id: 'envelope' });
		const scheduled = { id: 'schedule', status: 'pending' };
		const scheduledAssignment = {
			method: 'virtual',
			signers: [{ id: 'signer', sign_as: 'Witness' }],
			send_at: '2027-01-01T12:00:00Z',
			expires_at: null,
			max_total_credits: 0,
		};
		expect(
			await run(
				['assignments', 'schedule', 'document', '--data', JSON.stringify(scheduledAssignment)],
				[
					{
						method: 'POST',
						path: '/documents/document/scheduled-sends',
						body: scheduledAssignment,
						response: scheduled,
					},
				],
			),
		).toEqual(scheduled);
		await run(
			['scheduled-sends', 'list', '--document', 'document'],
			[{ method: 'GET', path: '/accounts/account/scheduled-sends', response: [scheduled] }],
		);
		await run(['scheduled-sends', 'cancel', 'schedule'], [], true);
		await run(
			['scheduled-sends', 'cancel', 'schedule', '--yes'],
			[
				{
					method: 'PUT',
					path: '/accounts/account/scheduled-sends/schedule/cancel',
					response: { ...scheduled, status: 'cancelled' },
				},
			],
		);
		await run(['scheduled-sends', 'send', 'schedule'], [], true);
		await run(
			['scheduled-sends', 'send', 'schedule', '--yes'],
			[
				{
					method: 'PUT',
					path: '/accounts/account/scheduled-sends/schedule/send',
					response: { ...scheduled, status: 'sent' },
				},
			],
		);
		const scheduledEnvelope = { ...payload, send_at: 1800000000 };
		await run(
			['envelopes', 'schedule', '--data', JSON.stringify(scheduledEnvelope)],
			[
				{
					method: 'POST',
					path: '/accounts/account/scheduled-sends',
					body: scheduledEnvelope,
					response: scheduled,
				},
			],
		);
		await run(
			['envelopes', 'estimate-resend-cost', 'envelope', 'signer'],
			[
				{
					method: 'POST',
					path: '/accounts/account/envelopes/envelope/signers/signer/estimate-resend-cost',
					response: { total: 0 },
				},
			],
		);
		await run(
			['documents', 'watchers', 'document'],
			[{ method: 'GET', path: '/documents/document/watchers' }],
		);
		await run(
			['documents', 'set-watchers', 'document', '--watcher-ids', '[]'],
			[{ method: 'PUT', path: '/documents/document/watchers', body: { watcher_ids: [] } }],
		);
		await run(
			['assignments', 'signer-capacities', 'document'],
			[
				{
					method: 'GET',
					path: '/documents/document/signer-capacities',
					response: [{ signer_id: 'signer', sign_as: 'Witness' }],
				},
			],
		);
		await run(
			['assignments', 'notification-history', 'document'],
			[
				{
					method: 'GET',
					path: '/documents/document/notification-history',
					response: [{ signer_id: 'signer', notification_history: [] }],
				},
			],
		);
		const added = { id: 'second', signer_ids: ['signer'], max_total_credits: 0 };
		await run(
			['envelopes', 'add-document', 'envelope', '--data', JSON.stringify(added)],
			[{ method: 'POST', path: '/accounts/account/envelopes/envelope/documents', body: added }],
		);
		await run(['envelopes', 'remove-document', 'envelope', 'second'], [], true);
		await run(
			['envelopes', 'remove-document', 'envelope', 'second', '--yes'],
			[{ method: 'DELETE', path: '/accounts/account/envelopes/envelope/documents/second' }],
		);
		await run(
			['embed', 'origins', 'create', '--origin', 'https://app.example.com'],
			[
				{
					method: 'POST',
					path: '/accounts/account/embed-origins',
					body: { origin: 'https://app.example.com' },
				},
			],
		);
		await run(
			['embed', 'session', 'document', 'assignment', 'signer'],
			[
				{
					method: 'POST',
					path: '/documents/document/assignments/assignment/signers/signer/embed-sessions',
					response: {
						url: 'https://example.com/embed/session-token',
						expires_at: '2026-11-11T12:05:00Z',
					},
				},
			],
		);
		await run(
			['embed', 'exchange', '--parent-origin', 'https://app.example.com'],
			[
				{
					method: 'POST',
					path: '/embed/sessions/session-token/exchange',
					public: true,
					body: { parent_origin: 'https://app.example.com' },
					response: {
						signer_access_code: 'example-code',
						document_id: 'document',
						signer_id: 'signer',
					},
				},
			],
		);
		await run(
			['signer', 'confirm-data', 'document', '--email', 'signer@example.com', '--accept-terms'],
			[
				{
					method: 'GET',
					path: '/documents/document',
					public: true,
					code: true,
					response: { id: 'document' },
				},
				{
					method: 'PUT',
					path: '/documents/document/signers/confirm-data',
					public: true,
					code: true,
					body: { email: 'signer@example.com', has_accepted_terms: true },
				},
			],
		);
		await run(
			['signer', 'sign', 'document', 'assignment', '--entries', '[]', '--scrolled-to-end'],
			[
				{
					method: 'GET',
					path: '/sign',
					public: true,
					code: true,
					response: { id: 'document', assignment: { id: 'assignment', method: 'virtual' } },
				},
				{
					method: 'POST',
					path: '/documents/document/assignments/assignment',
					scrolled: true,
					public: true,
					code: true,
					body: [],
				},
			],
		);
		await run(
			['signer', 'certified-copy', '--document-id', 'document'],
			[
				{
					method: 'POST',
					path: '/sign/certified-copy',
					public: true,
					code: true,
					body: { document_id: 'document' },
					response: {
						available: true,
						notification_method: 'Email',
						resends_left: null,
						sent_to: 's***@example.com',
					},
				},
			],
		);
		const pdf = Buffer.from('%PDF-1.7\nexample');
		const output = path.join(directory, 'signed.pdf');
		await run(
			['signer', 'download-copy', '--output', output],
			[{ method: 'GET', path: '/signers/downloads/download-token', public: true, response: pdf }],
		);
		expect(readFileSync(output)).toEqual(pdf);
		await run(
			['signer', 'download-copy', '--artifact', 'pades', '--output', output, '--force'],
			[
				{
					method: 'GET',
					path: '/signers/downloads/download-token/pades',
					public: true,
					response: pdf,
				},
			],
		);
		expect(readFileSync(output)).toEqual(pdf);
		if (process.platform !== 'win32') expect(statSync(output).mode & 0o777).toBe(0o600);
		await run(
			[
				'workspaces',
				'notification-policy',
				'update',
				'account',
				'--data',
				'{"owners_receive_all":false}',
			],
			[
				{
					method: 'PUT',
					path: '/accounts/account/notification-policy',
					body: { owners_receive_all: false },
				},
			],
		);
		await run(
			['users', 'push-preferences', 'update', '--set', '{"SignerViewed":false}'],
			[{ method: 'PUT', path: '/users/self/push-preferences', body: { SignerViewed: false } }],
		);
		await run(
			['webhooks', 'endpoints', 'test', 'endpoint'],
			[{ method: 'POST', path: '/accounts/account/webhooks/endpoints/endpoint/test' }],
		);
		await run(
			['webhooks', 'endpoints', 'rotate-secret', 'endpoint', '--keep-previous', '--yes'],
			[
				{
					method: 'POST',
					path: '/accounts/account/webhooks/endpoints/endpoint/secret/rotate',
					body: { keep_previous: true },
					response: {
						secret: 'example-secret',
						previous_secret_expires_at: '2026-11-12T12:00:00Z',
					},
				},
			],
		);
		await run(
			['envelopes', 'cancel', 'envelope', '--yes'],
			[{ method: 'PUT', path: '/accounts/account/envelopes/envelope/cancel' }],
		);
		await run(
			['envelopes', 'delete', 'envelope', '--yes'],
			[{ method: 'DELETE', path: '/accounts/account/envelopes/envelope' }],
		);
	} finally {
		server.closeAllConnections();
		await new Promise<void>((resolve) => server.close(() => resolve()));
		vi.restoreAllMocks();
		vi.unstubAllEnvs();
		rmSync(directory, { recursive: true, force: true });
		process.exitCode = 0;
	}
});
