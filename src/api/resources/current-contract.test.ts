import { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { describe, expect, it } from 'vitest';
import { AssinafyClient } from '../client';
import type { ICreateEnvelopePayload } from '../envelope-types';
import { ValidationError } from '../errors';
import type { ICreateAssignmentPayload } from '../types';

function capture() {
	const client = new AssinafyClient({ apiKey: 'example-key', accountId: 'account' });
	const requests: Array<{
		url?: string;
		body: unknown;
		headers: InternalAxiosRequestConfig['headers'];
		params: Record<string, unknown>;
		method?: string;
	}> = [];
	client.getAxiosInstance().defaults.adapter = async (config) => {
		requests.push({
			url: config.url,
			params: config.params,
			method: config.method,
			body: config.data ? JSON.parse(config.data) : undefined,
			headers: config.headers,
		});
		return {
			config,
			status: 200,
			statusText: 'OK',
			headers: {},
			data:
				config.responseType === 'arraybuffer'
					? Buffer.from('example-bytes')
					: { status: 200, data: config.url?.endsWith('/templates') ? [] : { id: 'example' } },
		};
	};
	return { client, requests };
}

it('uses placed fields as collect signers and preserves explicit no-expiry and no-ceiling values', async () => {
	const { client, requests } = capture();
	const entries = [
		{
			page_id: 'page',
			fields: [
				{
					signer_id: 'signer',
					field_id: 'field',
					display_settings: { top: 1, left: 1, width: 100, height: 40, fontSize: 12 },
				},
			],
		},
	];
	const payload = { method: 'collect' as const, entries };
	await client.assignments.create('doc', { ...payload, max_total_credits: null, expires_at: '' });
	await client.assignments.estimateCost('doc', payload);
	expect(requests.map((r) => r.body)).toEqual([
		{ ...payload, signers: [{ id: 'signer' }], max_total_credits: null, expires_at: '' },
		{ ...payload, signers: [{ id: 'signer' }] },
	]);
});
it('rejects duplicate or unplaced collect signers before creation', async () => {
	const { client, requests } = capture();
	const entries = [{ page_id: 'page', fields: [{ signer_id: 'one', field_id: 'field' }] }];
	for (const signers of [['two'], ['one', 'one']])
		await expect(
			client.assignments.create('doc', { method: 'collect', entries, signers }),
		).rejects.toBeInstanceOf(ValidationError);
	expect(requests).toHaveLength(0);
});

it('validates repeated contacts before sending', async () => {
	const { client, requests } = capture();
	const first = { id: 'one', sign_as: 'Witness' as const };
	const second = { id: 'one', sign_as: 'Party' as const };
	for (const signers of [
		[first, first],
		[first, second, first],
		[first, { ...second, id: 'ONE' }],
		[first, { ...second, embedded: true }],
		[first, { ...second, notification_methods: ['Email'] }],
	])
		await expect(client.assignments.create('doc', { signers })).rejects.toThrow(ValidationError);
	expect(requests).toHaveLength(0);
});

it.each(['Plano 🚀', 'A &amp; B', '&#65;', '&#x41;'])(
	'rejects a nonprintable or encoded choice %s on create and update',
	async (label) => {
		const { client, requests } = capture();
		const choices = ['A', label];
		await expect(client.fields.create({ type: 'choice', name: 'Plan', choices })).rejects.toThrow(
			ValidationError,
		);
		await expect(client.fields.update('field', { choices })).rejects.toThrow(ValidationError);
		expect(requests).toHaveLength(0);
	},
);

it('preserves printable Windows-1252 choices', async () => {
	const { client, requests } = capture();
	const choices = ['A & B', 'Preço – 10 €', '“Opção”'];
	await client.fields.update('field', { choices });
	expect(requests[0]?.body).toEqual({ choices });
});

it('rejects invalid choice fields, MFA policy and scroll declarations before transport', async () => {
	const { client, requests } = capture();
	for (const choices of [
		undefined,
		['A'],
		['A', 'A'],
		['A', ' B'],
		['A', 'B\nC'],
		['A', '<B>'],
		['A', 'B'.repeat(101)],
	])
		await expect(client.fields.create({ type: 'choice', name: 'Plan', choices })).rejects.toThrow(
			ValidationError,
		);
	await expect(client.fields.update('field', { display: 'list' as never })).rejects.toThrow(
		ValidationError,
	);
	await expect(client.workspaces.update('account', { require_mfa: 1 as never })).rejects.toThrow(
		ValidationError,
	);
	await expect(
		client.signerDocuments.signMultiple(['doc'], 'code', { scrolledToEnd: 'true' as never }),
	).rejects.toThrow(ValidationError);
	expect(requests).toHaveLength(0);
});

it('preserves both capacities and scroll requirements on scheduled collect requests', async () => {
	const { client, requests } = capture();
	const signers = (['Witness', 'Party'] as const).map((sign_as) => ({ id: 'one', sign_as }));
	const fields = signers.map(({ sign_as }) => ({ signer_id: 'one', field_id: 'field', sign_as }));
	const payload = {
		method: 'collect' as const,
		signers,
		entries: [{ page_id: 'page', fields }],
		require_scroll_to_end: true,
		send_at: 1893456000,
	};
	await client.assignments.schedule('doc', payload);
	expect(requests[0]?.body).toEqual(payload);
	await expect(
		client.assignments.create('doc', {
			...payload,
			entries: [{ page_id: 'page', fields: fields.slice(1) }],
		}),
	).rejects.toThrow(ValidationError);
	await expect(
		client.assignments.create('doc', { ...payload, require_scroll_to_end: 'true' as never }),
	).rejects.toThrow(ValidationError);
	expect(requests).toHaveLength(1);
});

it('forwards scroll declarations only when explicitly supplied', async () => {
	const { client, requests } = capture();
	await client.signerDocuments.getAssignment('code', undefined, {
		expand: 'require_scroll_to_end',
	});
	expect(requests[0]?.params.expand).toBe('require_scroll_to_end');
	await client.signerDocuments.signMultiple(['doc'], 'code');
	expect(requests[1]?.params).not.toHaveProperty('scrolled_to_end');
	const options = { scrolledToEnd: true };
	await client.signerDocuments.signMultiple(['doc'], 'code', options);
	await client.signerDocuments.startCertificate('code', 'doc', options);
	await client.signerDocuments.completeCertificate('code', 'token', 'doc', options);
	for (const request of requests.slice(2))
		expect(request.params).toEqual({ 'signer-access-code': 'code', scrolled_to_end: true });
});

it('filters templates by status, tag IDs and update time', async () => {
	const { client, requests } = capture();
	const params = { status: 'Ready', tags: 'one,two', sort: '-updated_at' as const };
	await client.templates.list(params);
	expect(requests[0]?.params).toEqual(params);
});

it('rejects invalid team settings before transport', async () => {
	const { client, requests } = capture();
	for (const call of [
		client.teams.create({ name: '  ' }),
		client.teams.update('team', {}),
		client.teams.update('team', { visibility: 'public' as never }),
		client.teams.delete('team', { teamId: '' }),
		client.teams.move('team', ''),
		client.teams.addMembers('team', []),
		client.teams.removeMember('team', '/'),
		client.teams.updateMemberCredentials('user', { api_key: 'true' as never }),
		client.teams.updateMemberCredentials('user', { oauth_grants: { grant: 1 as never } }),
		client.teams.updateMemberCredentials('user', {}),
		client.documents.setTeam('doc', ''),
		client.envelopes.setTeam('env', ' '),
		client.templates.setTeam('template', ' '),
		client.signerDocuments.setLanguage('code', 'fr'),
		client.workspaces.updateCustomer('account', { address: [] as never }),
	])
		await expect(call).rejects.toBeInstanceOf(ValidationError);
	expect(requests).toHaveLength(0);
});
describe('current assignment and signer contracts', () => {
	it.each(['Witness', null])(
		'preserves signer capacity %s on creation and estimates',
		async (sign_as) => {
			const { client, requests } = capture();
			const payload = {
				method: 'virtual',
				signers: [{ id: 'signer', sign_as }],
			} as ICreateAssignmentPayload;
			await client.assignments.create('document', payload);
			await client.assignments.estimateCost('document', payload);
			expect(requests.map((r) => r.body)).toEqual([payload, payload]);
		},
	);

	it('forwards a zero credit ceiling and embedded signer without dropping either', async () => {
		const { client, requests } = capture();
		const payload = {
			method: 'virtual',
			max_total_credits: 0,
			signers: [{ id: 'signer', embedded: true }],
		} as ICreateAssignmentPayload;
		await client.assignments.create('document', payload);
		expect(requests[0]?.body).toEqual(payload);
	});

	it('normalizes assignment aliases and forwards reminder controls', async () => {
		const { client, requests } = capture();
		await client.assignments.create('document', {
			signers: ['signer'],
			copy_receivers: ['copy'],
			reminder: 'daily',
		});
		await client.envelopes.create({ ...envelope, reminder: 'weekly' });
		expect(requests[0]?.body).toEqual({
			method: 'virtual',
			signers: [{ id: 'signer' }],
			copy_receiver_ids: ['copy'],
			reminder: 'daily',
		});
		expect(requests[1]?.body).toEqual({ ...envelope, reminder: 'weekly' });
	});

	it('keeps assignment estimates to their published request fields', async () => {
		const { client, requests } = capture();
		await client.assignments.estimateCost('document', {
			signers: ['signer'],
			message: 'Create only',
			expires_at: '2027-01-01T12:00:00Z',
			copy_receiver_ids: ['copy'],
			reminder: 'daily',
			max_total_credits: 0,
		});
		expect(requests[0]?.body).toEqual({
			method: 'virtual',
			signers: [{ id: 'signer' }],
		});
	});

	it('sends atomic unassigned-only document deletion as a boolean query', async () => {
		const { client, requests } = capture();
		await client.documents.delete('document', { unassignedOnly: true });
		expect(requests[0]).toMatchObject({
			method: 'delete',
			params: { unassigned_only: true },
		});
	});

	it('preserves explicit null and empty contact clears on signer updates', async () => {
		const { client, requests } = capture();
		await client.signers.update('signer', {
			email: null,
			whatsapp_phone_number: null,
			government_id: null,
		});
		expect(requests[0]?.body).toEqual({
			email: null,
			whatsapp_phone_number: null,
			government_id: null,
		});
		await client.signers.update('signer', {
			email: '',
			whatsapp_phone_number: '',
			government_id: '',
		});
		expect(requests[1]?.body).toEqual({ email: '', whatsapp_phone_number: '', government_id: '' });
	});

	it('searches beyond a server-capped page without pagination headers', async () => {
		const { client } = capture();
		const pages: number[] = [];
		client.getAxiosInstance().defaults.adapter = async (config) => {
			pages.push(config.params.page);
			const data =
				config.params.page === 1
					? Array.from({ length: 50 }, (_, i) => ({
							id: String(i),
							email: `other${i}@example.com`,
						}))
					: [{ id: 'target', email: 'signer@example.com' }];
			return { config, status: 200, statusText: 'OK', headers: {}, data: { status: 200, data } };
		};
		expect(await client.signers.findByEmail('signer@example.com')).toMatchObject({ id: 'target' });
		expect(pages).toEqual([1, 2]);
	});
});

const envelope: ICreateEnvelopePayload = {
	name: 'Example contract',
	signers: [
		{ id: 'signer', verification_method: 'Email', notification_methods: ['Email'], embedded: true },
	],
	documents: [{ id: 'document', signer_ids: ['signer'], expires_at: null }],
	message: null,
	max_total_credits: 0,
};

describe('envelope boundaries', () => {
	it('preserves nullable fields, zero ceilings, false flags and idempotency headers', async () => {
		const { client, requests } = capture();
		await client.envelopes.create(envelope, { idempotencyKey: 'example-creation-key' });
		expect(requests[0]?.body).toEqual(envelope);
		expect(requests[0]?.headers.get('Idempotency-Key')).toBe('example-creation-key');
		await client.envelopes.update('envelope', { message: null });
		expect(requests[1]?.body).toEqual({ message: null });
		await client.envelopes.addDocument('envelope', {
			id: 'second',
			signer_ids: ['signer'],
			expires_at: 0,
			max_total_credits: 0,
		});
		expect(requests[2]?.body).toMatchObject({ expires_at: 0, max_total_credits: 0 });
		await client.documents.createFromTemplate(
			'template',
			[{ id: 'signer', role_id: 'role', embedded: false }],
			{ idempotencyKey: 'template-key', max_total_credits: 0, team_id: 'team' },
		);
		expect(requests[3]?.headers.get('Idempotency-Key')).toBe('template-key');
		expect(requests[3]?.body).toMatchObject({
			max_total_credits: 0,
			signers: [{ embedded: false }],
		});
		expect(requests[3]?.body).toHaveProperty('team_id', 'team');
		expect(requests[3]?.body).not.toHaveProperty('idempotencyKey');
	});

	it('forwards null ceilings and handoff as unset options', async () => {
		const { client, requests } = capture();
		await client.envelopes.create({ ...envelope, max_total_credits: null, allow_handoff: null });
		expect(requests[0]?.body).toMatchObject({ max_total_credits: null, allow_handoff: null });
	});
	it.each([-1, NaN, Infinity, '0'])(
		'rejects invalid credit ceiling %s before any send',
		async (value) => {
			const { client, requests } = capture();
			await expect(
				client.envelopes.create({ ...envelope, max_total_credits: value as number }),
			).rejects.toBeInstanceOf(ValidationError);
			await expect(
				client.assignments.create('document', {
					method: 'virtual',
					signers: ['signer'],
					max_total_credits: value as number,
				}),
			).rejects.toBeInstanceOf(ValidationError);
			expect(requests).toHaveLength(0);
		},
	);

	it.each(['monthly', '', false])('rejects invalid automatic reminder %s', async (reminder) => {
		const { client, requests } = capture();
		await expect(
			client.assignments.create('document', {
				signers: ['signer'],
				reminder: reminder as never,
			}),
		).rejects.toBeInstanceOf(ValidationError);
		await expect(
			client.envelopes.create({ ...envelope, reminder: reminder as never }),
		).rejects.toBeInstanceOf(ValidationError);
		expect(requests).toHaveLength(0);
	});

	it.each(['', ' ', 'key\r\nX-Injected: value'])(
		'rejects an invalid idempotency header',
		async (key) => {
			const { client, requests } = capture();
			await expect(
				client.envelopes.create(envelope, { idempotencyKey: key }),
			).rejects.toBeInstanceOf(ValidationError);
			expect(requests).toHaveLength(0);
		},
	);

	it('rejects inconsistent document/signature assignments before charging', async () => {
		const { client, requests } = capture();
		const invalid: ICreateEnvelopePayload[] = [
			{ ...envelope, documents: [] },
			{ ...envelope, documents: Array(21).fill(envelope.documents[0]) },
			{ ...envelope, documents: [...envelope.documents, ...envelope.documents] },
			{ ...envelope, documents: [{ id: 'document', signer_ids: ['unknown'] }] },
			{ ...envelope, documents: [{ id: 'document', signer_ids: ['signer', 'signer'] }] },
			{ ...envelope, documents: [{ id: 'document', signer_ids: ['signer'], method: 'collect' }] },
			{ ...envelope, signers: [...envelope.signers, { id: 'unused' }] },
			{ ...envelope, signers: [{ id: 'signer', step: 1 } as never] },
			{
				...envelope,
				signers: [{ id: 'signer', verification_method: 'DigitalCertificate', embedded: true }],
			},
			{
				...envelope,
				signers: [
					{ id: 'signer', verification_method: 'Whatsapp', notification_methods: ['Email'] },
				],
			},
		];
		for (const payload of invalid)
			await expect(client.envelopes.create(payload)).rejects.toBeInstanceOf(ValidationError);
		expect(requests).toHaveLength(0);
	});

	it('allows certificate and biometric signers without weakening certificate isolation', async () => {
		const { client, requests } = capture();
		for (const verification_method of ['DigitalCertificate', 'IdDocumentFaceMatchBasic'] as const) {
			await client.envelopes.estimateCost({
				...envelope,
				signers: [{ id: 'signer', verification_method, notification_methods: ['Email'] }],
			});
		}
		await expect(
			client.envelopes.create({
				...envelope,
				signers: [{ id: 'signer', verification_method: 'DigitalCertificate' }, { id: 'second' }],
				documents: [{ id: 'document', signer_ids: ['signer', 'second'] }],
			}),
		).rejects.toThrow(/alone/);
		expect(requests).toHaveLength(2);
	});
});

describe('embedded signing and signer authentication', () => {
	it.each([
		'https://example.com/path',
		'https://example.com/a/..',
		'https://example.com?query',
		'https://user@example.com',
		'https://*.example.com',
		'http://example.com',
		' https://example.com',
		'https://example.com/#fragment',
	])('rejects a non-origin %s', async (origin) => {
		const { client, requests } = capture();
		await expect(client.embed.createOrigin(origin)).rejects.toBeInstanceOf(ValidationError);
		expect(requests).toHaveLength(0);
	});

	it.each([
		'https://app.example.com',
		'https://app.example.com:8443/',
		'http://localhost:3000',
		'http://127.0.0.1:5173',
	])('accepts the supported origin %s', async (origin) => {
		const { client, requests } = capture();
		await client.embed.createOrigin(origin);
		expect(requests[0]?.body).toEqual({ origin });
	});

	it('strips owner credentials for token exchanges and signer-scoped artifact reads', async () => {
		const { client, requests } = capture();
		client.getAxiosInstance().defaults.headers.common.Authorization = 'Bearer example-owner';
		await client.embed.exchangeSession('session-token', 'https://app.example.com');
		await client.documents.getAsSigner('document', 'access-code');
		await client.documents.thumbnail('document', {
			artifact: 'certificated',
			signerAccessCode: 'access-code',
		});
		await client.documents.downloadPage('document', 'page', {
			artifact: 'certificated',
			signerAccessCode: 'access-code',
		});
		await client.documents.download('document', 'original', { signerAccessCode: 'access-code' });
		await client.signerDocuments.downloadCertifiedCopy('download-token');
		for (const request of requests) {
			expect(request.headers.get('X-Api-Key')).toBeUndefined();
			expect(request.headers.get('Authorization')).toBeUndefined();
		}
		expect(requests[0]?.body).toEqual({ parent_origin: 'https://app.example.com' });
		expect(requests[2]?.params).toEqual({
			artifact: 'certificated',
			'signer-access-code': 'access-code',
		});
		await expect(
			client.documents.thumbnail('document', { signerAccessCode: ' ' }),
		).rejects.toThrow();
		expect(requests).toHaveLength(6);
	});

	it('confirms certificate data without calling the gated /sign endpoint', async () => {
		const { client } = capture();
		const paths: string[] = [];
		client.getAxiosInstance().defaults.adapter = async (config) => {
			paths.push(`${config.method} ${config.url}`);
			if (config.url === '/sign') throw new Error('Certificate data has not been confirmed');
			expect(config.headers.get('X-Api-Key')).toBeUndefined();
			return {
				config,
				status: 200,
				statusText: 'OK',
				headers: {},
				data: { status: 200, data: config.method === 'get' ? { id: 'document' } : [] },
			};
		};
		await expect(
			client.signerDocuments.confirmData('document', 'code', { has_accepted_terms: true }),
		).resolves.toEqual([]);
		expect(paths).toEqual([
			'get /documents/document',
			'put /documents/document/signers/confirm-data',
		]);
	});

	it('selects the target envelope document before signing and still rejects mismatched assignments', async () => {
		const { client } = capture();
		let writes = 0;
		client.getAxiosInstance().defaults.adapter = async (config) => {
			if (config.method === 'get') expect(config.params.document_id).toBe('target');
			else {
				expect(config.params.scrolled_to_end).toBe(true);
				writes++;
			}
			return {
				config,
				status: 200,
				statusText: 'OK',
				headers: {},
				data: {
					status: 200,
					data: { id: 'target', assignment: { id: 'assignment', method: 'virtual' } },
				},
			};
		};
		await client.signerDocuments.sign('target', 'assignment', 'code', [], { scrolledToEnd: true });
		await expect(client.signerDocuments.sign('target', 'other', 'code', [])).rejects.toThrow(
			/does not match/,
		);
		expect(writes).toBe(1);
	});
});

it('accepts only explicit retention periods or null and checks both restore IDs', async () => {
	const { client, requests } = capture();
	for (const period of [undefined, '', 'P1Y', 12, 'off']) {
		await expect(
			client.workspaces.setDocumentRetention('account', period as never),
		).rejects.toBeInstanceOf(ValidationError);
	}
	await expect(client.workspaces.restoreDocument('account', '')).rejects.toBeInstanceOf(
		ValidationError,
	);
	await expect(client.workspaces.restoreDocument('', 'document')).rejects.toBeInstanceOf(
		ValidationError,
	);
	expect(requests).toHaveLength(0);
	for (const period of ['P3M', 'P6M', 'P12M', 'P24M', 'P60M', null] as const) {
		await client.workspaces.setDocumentRetention('account', period);
		expect(requests.at(-1)?.body).toEqual({ period });
	}
});

describe('notification controls', () => {
	it('accepts plan notices only as personal email preferences', async () => {
		const { client, requests } = capture();
		const events = { PlanLimitNear: false, PlanLimitReached: true };
		await client.users.updateNotificationPreferences(events);
		await expect(
			client.workspaces.updateNotificationPolicy('account', { events: events as never }),
		).rejects.toBeInstanceOf(ValidationError);
		expect(requests.map((r) => r.body)).toEqual([events]);
	});
	it('forwards explicit false preferences and secret rotation overlap', async () => {
		const { client, requests } = capture();
		await client.users.updatePushPreferences({ SignerViewed: false });
		await client.workspaces.updateNotificationPolicy('account', {
			owners_receive_all: false,
			events: { SignerSigned: false },
		});
		await client.webhooks.rotateEndpointSecret('endpoint', undefined, { keep_previous: true });
		await client.webhooks.rotateEndpointSecret('endpoint', undefined, { keep_previous: false });
		expect(requests.map((r) => r.body)).toEqual([
			{ SignerViewed: false },
			{ owners_receive_all: false, events: { SignerSigned: false } },
			{ keep_previous: true },
			{ keep_previous: false },
		]);
	});

	it('rejects mistyped or empty preferences without silently resetting settings', async () => {
		const { client, requests } = capture();
		for (const body of [{}, { SignerViewed: 'false' }, { Unknown: true }, []]) {
			await expect(client.users.updatePushPreferences(body as never)).rejects.toBeInstanceOf(
				ValidationError,
			);
		}
		for (const body of [{}, { events: {} }, { owners_receive_all: 'false' }, { typo: true }]) {
			await expect(
				client.workspaces.updateNotificationPolicy('account', body as never),
			).rejects.toBeInstanceOf(ValidationError);
		}
		await expect(
			client.webhooks.rotateEndpointSecret('endpoint', undefined, {
				keep_previous: 'true' as never,
			}),
		).rejects.toBeInstanceOf(ValidationError);
		expect(requests).toHaveLength(0);
	});
});

it('selects each envelope document for certificate start and completion without changing the opaque operation token', async () => {
	const { client, requests } = capture();
	await client.signerDocuments.startCertificate('code', 'document');
	await client.signerDocuments.completeCertificate('code', 'opaque+/token=', 'document');
	expect(requests.map((r) => r.body)).toEqual([
		{ 'signer-access-code': 'code', document_id: 'document' },
		{ 'signer-access-code': 'code', document_id: 'document', token: 'opaque+/token=' },
	]);
	await expect(client.signerDocuments.startCertificate('code', ' ')).rejects.toBeInstanceOf(
		ValidationError,
	);
	expect(requests).toHaveLength(2);
});

describe('scheduled requests and watcher boundaries', () => {
	it.each([undefined, null, '', '2026-02-30T00:00:00Z', NaN, Infinity, 1.5, {}, []])(
		'rejects invalid send_at %s before sending',
		async (send_at) => {
			const { client, requests } = capture();
			await expect(
				client.assignments.schedule('document', { signers: ['signer'], send_at: send_at as never }),
			).rejects.toBeInstanceOf(ValidationError);
			await expect(
				client.envelopes.schedule({ ...envelope, send_at: send_at as never }),
			).rejects.toBeInstanceOf(ValidationError);
			expect(requests).toHaveLength(0);
		},
	);
	it('preserves scheduled payloads including explicit no expiration and signer capacity', async () => {
		const { client, requests } = capture();
		const body = {
			method: 'virtual' as const,
			send_at: '2027-01-01T12:00:00-03:00',
			expires_at: null,
			signers: [{ id: 'signer', sign_as: 'Witness' as const }],
			max_total_credits: 0,
		};
		await client.assignments.schedule('document', body);
		expect(requests[0]?.body).toEqual(body);
		expect(requests[0]?.headers.get('Idempotency-Key')).toBeUndefined();
	});
	it.each(['witness', ['Witness'], false, 1])(
		'rejects invalid signer capacity %s',
		async (sign_as) => {
			const { client, requests } = capture();
			await expect(
				client.assignments.create('document', {
					signers: [{ id: 'signer', sign_as: sign_as as never }],
				}),
			).rejects.toBeInstanceOf(ValidationError);
			expect(requests).toHaveLength(0);
		},
	);
	it('clears watchers and forwards duplicate IDs without inventing an ordering', async () => {
		const { client, requests } = capture();
		await client.documents.setWatchers('document', []);
		await client.documents.setWatchers('document', ['signer', 'signer']);
		await client.documents.setWatchers('document', Array(11).fill('signer'));
		expect(requests.map((r) => r.body)).toEqual([
			{ watcher_ids: [] },
			{ watcher_ids: ['signer', 'signer'] },
			{ watcher_ids: Array(11).fill('signer') },
		]);
	});
	it.each([null, {}, [' '], [1], Array.from({ length: 11 }, (_, i) => `signer_${i}`)])(
		'rejects invalid watcher list %s',
		async (ids) => {
			const { client, requests } = capture();
			await expect(client.documents.setWatchers('document', ids as never)).rejects.toBeInstanceOf(
				ValidationError,
			);
			expect(requests).toHaveLength(0);
		},
	);
});

it.each([42, ['document'], { toString: () => 'document' }])(
	'rejects non-string path IDs %s before transport',
	async (id) => {
		const { client, requests } = capture();
		await expect(client.documents.get(id as never)).rejects.toBeInstanceOf(ValidationError);
		await expect(client.scheduledSends.cancel(id as never)).rejects.toBeInstanceOf(ValidationError);
		expect(requests).toHaveLength(0);
	},
);
it.each([null, [], 'body'])('rejects a non-object assignment payload %s', async (body) => {
	const { client, requests } = capture();
	await expect(client.assignments.create('document', body as never)).rejects.toBeInstanceOf(
		ValidationError,
	);
	expect(requests).toHaveLength(0);
});
it.each([' ', { id: ' ' }])('rejects blank assignment signer IDs %s', async (signer) => {
	const { client, requests } = capture();
	await expect(client.assignments.create('document', { signers: [signer] })).rejects.toBeInstanceOf(
		ValidationError,
	);
	expect(requests).toHaveLength(0);
});

it('forwards signature image requirements, including explicit false, on every creation route', async () => {
	const { client, requests } = capture();
	const payload = { signers: [{ id: 'signer' }], require_signature_image: false };
	await client.assignments.create('doc', payload);
	await client.assignments.schedule('doc', {
		...payload,
		require_signature_image: true,
		send_at: 1893456000,
	});
	await client.documents.createFromTemplate('template', [{ id: 'signer', role_id: 'role' }], {
		require_signature_image: true,
	});
	await client.envelopes.create({ ...envelope, require_signature_image: true });
	expect(requests.map((r) => (r.body as Record<string, unknown>).require_signature_image)).toEqual([
		false,
		true,
		true,
		true,
	]);
	const invalid = { require_signature_image: 'true' as never };
	await expect(client.assignments.create('doc', { ...payload, ...invalid })).rejects.toThrow(
		ValidationError,
	);
	await expect(client.envelopes.create({ ...envelope, ...invalid })).rejects.toThrow(
		ValidationError,
	);
	await expect(
		client.documents.createFromTemplate('template', [{ id: 'signer', role_id: 'role' }], invalid),
	).rejects.toThrow(ValidationError);
	expect(requests).toHaveLength(4);
});

it('sends the assignment idempotency key only as a header', async () => {
	const { client, requests } = capture();
	const payload = { signers: ['signer'] };
	await client.assignments.create('doc', payload, { idempotencyKey: 'assignment-key' });
	await client.assignments.create('doc', payload);
	expect(requests[0]?.headers.get('Idempotency-Key')).toBe('assignment-key');
	expect(requests[0]?.body).toEqual({ method: 'virtual', signers: [{ id: 'signer' }] });
	expect(requests[1]?.headers.get('Idempotency-Key')).toBeUndefined();
	await expect(
		client.assignments.create('doc', payload, { idempotencyKey: 'key\r\nX-Injected: value' }),
	).rejects.toThrow(ValidationError);
	expect(requests).toHaveLength(2);
});

it.each([
	['contract.pdf', 'application/pdf'],
	['contract.doc', 'application/msword'],
	['CONTRACT.DOCX', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
	['contract.odt', 'application/vnd.oasis.opendocument.text'],
])('uploads %s with its content type', async (fileName, type) => {
	const { client } = capture();
	let form: FormData | undefined;
	client.getAxiosInstance().defaults.adapter = async (config) => {
		form = config.data;
		return { config, status: 200, statusText: 'OK', headers: {}, data: { id: 'document' } };
	};
	await client.documents.upload({ buffer: Buffer.from('example'), fileName });
	expect(form?.get('file')).toMatchObject({ type });
	await expect(
		client.documents.upload({ buffer: Buffer.from('example'), fileName: 'contract.txt' }),
	).rejects.toThrow(ValidationError);
});

it('downloads the original by default with a signer code and the certified copy as owner', async () => {
	const { client, requests } = capture();
	await client.documents.download('doc');
	await client.documents.download('doc', undefined, { signerAccessCode: 'code' });
	await client.documents.download('doc', 'pades', { signerAccessCode: 'code' });
	expect(requests.map((r) => r.url)).toEqual(
		['certificated', 'original', 'pades'].map((name) => `/documents/doc/download/${name}`),
	);
});

describe('hidden signers', () => {
	const hidden = { hide_signers: true, hide_signer_count: true };
	const signers = [{ id: 'signer' }];
	const certificate = [{ id: 'signer', verification_method: 'DigitalCertificate' }];
	const send = {
		assignment: (c: AssinafyClient, options: object, list: object[] = signers) =>
			c.assignments.create('doc', { signers: list, ...options }),
		'assignment estimate': (c: AssinafyClient, options: object, list: object[] = signers) =>
			c.assignments.estimateCost('doc', { signers: list, ...options }),
		'scheduled assignment': (c: AssinafyClient, options: object, list: object[] = signers) =>
			c.assignments.schedule('doc', { signers: list, ...options, send_at: 1893456000 }),
		envelope: (c: AssinafyClient, options: object, list: object[] = signers) =>
			c.envelopes.create({
				name: 'Example',
				signers: list as { id: string }[],
				documents: [{ id: 'doc', signer_ids: ['signer'] }],
				...options,
			}),
		template: (c: AssinafyClient, options: object, list: object[] = signers) =>
			c.documents.createFromTemplate(
				'template',
				list.map((s) => ({ ...s, role_id: 'role' })),
				options,
			),
		'template estimate': (c: AssinafyClient, options: object, list: object[] = signers) =>
			c.documents.estimateCostFromTemplate(
				'template',
				list.map((s) => ({ ...s, role_id: 'role' })),
				undefined,
				options,
			),
	};

	it.each(Object.entries(send))('forwards and validates both options on %s', async (_, run) => {
		const { client, requests } = capture();
		await run(client, hidden);
		expect(requests[0]?.body).toMatchObject(hidden);
		requests.length = 0;
		for (const invalid of [
			{ hide_signer_count: true },
			{ hide_signers: false, hide_signer_count: true },
			{ hide_signers: 'true' },
		])
			await expect(run(client, invalid)).rejects.toBeInstanceOf(ValidationError);
		await expect(run(client, { hide_signers: true }, certificate)).rejects.toThrow(
			'hide_signers does not support DigitalCertificate signers',
		);
		expect(requests.filter((r) => r.method !== 'get')).toHaveLength(0);
	});

	it('refuses an invalid combination in the upload workflow before uploading', async () => {
		const { client, requests } = capture();
		const source = { buffer: Buffer.from('%PDF-1.7'), fileName: 'example.pdf' };
		const people = [{ name: 'Example', email: 'signer@example.com' }];
		await expect(
			client.uploadAndRequestSignatures({ source, signers: people, hideSignerCount: true }),
		).rejects.toBeInstanceOf(ValidationError);
		expect(requests).toHaveLength(0);
	});
});

it.each<[string, (c: AssinafyClient, idempotencyKey: string) => Promise<unknown>]>([
	[
		'workspace',
		(c, idempotencyKey) => c.workspaces.create({ name: 'Example' }, { idempotencyKey }),
	],
	[
		'signer',
		(c, idempotencyKey) =>
			c.signers.create({ full_name: 'Example', email: null }, undefined, { idempotencyKey }),
	],
	['tag', (c, idempotencyKey) => c.tags.create({ name: 'Example' }, undefined, { idempotencyKey })],
	[
		'team',
		(c, idempotencyKey) => c.teams.create({ name: 'Example' }, undefined, { idempotencyKey }),
	],
	[
		'field',
		(c, idempotencyKey) =>
			c.fields.create({ name: 'Example', type: 'text' }, undefined, { idempotencyKey }),
	],
])('sends the %s creation key only as a header', async (_, run) => {
	const { client, requests } = capture();
	await run(client, 'example-key-1');
	expect(requests).toHaveLength(1);
	expect(requests[0]?.headers.get('Idempotency-Key')).toBe('example-key-1');
	expect(JSON.stringify(requests[0]?.body)).not.toContain('example-key-1');
	await expect(run(client, ' ')).rejects.toBeInstanceOf(ValidationError);
	expect(requests).toHaveLength(1);
});

it('accepts null team visibility on creation only', async () => {
	const { client, requests } = capture();
	await client.teams.create({ name: 'Example', visibility: null });
	expect(requests[0]?.body).toEqual({ name: 'Example', visibility: null });
	await expect(client.teams.update('team', { visibility: null as never })).rejects.toBeInstanceOf(
		ValidationError,
	);
	expect(requests).toHaveLength(1);
});

it('keeps the upload content type alongside its creation key', async () => {
	const { client } = capture();
	const seen: InternalAxiosRequestConfig[] = [];
	client.getAxiosInstance().defaults.adapter = async (config) => {
		seen.push(config);
		const data = { status: 200, data: { id: 'doc', name: 'example.pdf' } };
		return { config, status: 200, statusText: 'OK', headers: {}, data };
	};
	const source = { buffer: Buffer.from('%PDF-1.7'), fileName: 'example.pdf' };
	await client.documents.upload(source, { idempotencyKey: 'example-key-1' });
	expect(seen[0]?.headers.get('Idempotency-Key')).toBe('example-key-1');
	expect(seen[0]?.headers.get('Content-Type')).toContain('multipart/form-data');
});

it('sends listing sorts, pages and counts, and the link cancellation choice', async () => {
	const { client, requests } = capture();
	client.getAxiosInstance().interceptors.response.use((response) => {
		if (response.config.method === 'get') response.data = { status: 200, data: [] };
		return response;
	});
	await client.signers.list({ sort: '-updated_at' });
	await client.tags.list({ sort: '-created_at', page: 2, per_page: 50, expand: 'in_use' });
	await client.documents.listTags('doc', undefined, { expand: 'documents_count' });
	await client.templates.list({ expand: 'default_document_tags' });
	await client.webhooks.listDispatches({ sort: '-delivered' });
	expect(requests.map((r) => r.params)).toEqual([
		{ sort: '-updated_at' },
		{ sort: '-created_at', page: 2, 'per-page': 50, expand: 'in_use' },
		{ expand: 'documents_count' },
		{ expand: 'default_document_tags' },
		{ sort: '-delivered' },
	]);
	await expect(client.tags.list({ sort: 'color' as never })).rejects.toBeInstanceOf(
		ValidationError,
	);
	requests.length = 0;
	const change = { email: 'new@example.com', cancel_previous_links: true };
	await client.signers.update('signer', change);
	expect(requests[0]?.body).toEqual(change);
	await expect(
		client.signers.update('signer', { cancel_previous_links: 'yes' as never }),
	).rejects.toBeInstanceOf(ValidationError);
});

it('sends keyed signer creation to the API and reuses the contact behind a duplicate email', async () => {
	const methods: string[] = [];
	const contact = { id: 'existing', full_name: 'Example', email: 'signer@example.com' };
	const { client } = capture();
	client.getAxiosInstance().defaults.adapter = async (config) => {
		methods.push(config.method ?? '');
		const base = { config, statusText: '', headers: {} };
		if (config.method === 'get')
			return { ...base, status: 200, data: { status: 200, data: [contact] } };
		const response = {
			...base,
			status: 400,
			data: { status: 400, message: 'Duplicate', data: null },
		};
		throw new AxiosError('Bad Request', 'ERR_BAD_REQUEST', config, null, response);
	};
	const payload = { full_name: 'Example', email: 'signer@example.com' };
	await expect(
		client.signers.create(payload, undefined, { idempotencyKey: 'example-key' }),
	).resolves.toEqual(contact);
	expect(methods).toEqual(['post', 'get']);
	await client.signers.create(payload);
	expect(methods).toEqual(['post', 'get', 'get']);
});

it('estimates collect without entries but still requires them to create', async () => {
	const { client, requests } = capture();
	const payload = { method: 'collect' as const, signers: [{ id: 'signer' }] };
	await client.assignments.estimateCost('doc', payload);
	expect(requests[0]?.body).toEqual(payload);
	await expect(client.assignments.create('doc', payload)).rejects.toBeInstanceOf(ValidationError);
	expect(requests).toHaveLength(1);
});

it('rejects a blank template team instead of filing the document workspace-wide', async () => {
	const { client, requests } = capture();
	const signers = [{ role_id: 'role', id: 'signer' }];
	await expect(
		client.documents.createFromTemplate('template', signers, { team_id: '' }),
	).rejects.toBeInstanceOf(ValidationError);
	expect(requests).toHaveLength(0);
	await client.documents.createFromTemplate('template', signers, { team_id: null });
	expect(requests.at(-1)?.body).toMatchObject({ team_id: null });
});
