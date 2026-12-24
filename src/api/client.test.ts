import { createServer, type IncomingHttpHeaders, type Server } from 'node:http';
import { describe, expect, it, vi } from 'vitest';
import { AssinafyClient } from './client';
import { ApiError, PartialWorkflowError, ValidationError } from './errors';

async function listen(server: Server): Promise<string> {
	await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
	const address = server.address();
	if (!address || typeof address === 'string') throw new Error('Test server did not bind');
	return `http://127.0.0.1:${address.port}`;
}

async function close(server: Server): Promise<void> {
	await new Promise<void>((resolve, reject) =>
		server.close((error) => (error ? reject(error) : resolve())),
	);
}

describe('AssinafyClient transport security', () => {
	it('requires HTTPS unless insecure local development is explicitly enabled', () => {
		expect(
			() => new AssinafyClient({ apiKey: 'test-key', baseUrl: 'http://example.test' }),
		).toThrow(/HTTPS/);
		expect(
			new AssinafyClient({
				apiKey: 'test-key',
				baseUrl: 'http://127.0.0.1:3000',
				allowInsecureHttp: true,
			}),
		).toBeInstanceOf(AssinafyClient);
		expect(
			() => new AssinafyClient({ apiKey: 'test-key', baseUrl: 'https://example.test/v1?x=1' }),
		).toThrow(/query string or fragment/);
		expect(
			() => new AssinafyClient({ apiKey: 'test-key', baseUrl: 'https://example.test/v1#docs' }),
		).toThrow(/query string or fragment/);
	});

	it.each(['http://localhost:3000', 'http://127.0.0.1:8080', 'http://127.10.0.5', 'http://[::1]'])(
		'accepts the loopback development base URL %s',
		(baseUrl) => {
			expect(
				new AssinafyClient({ apiKey: 'test-key', baseUrl, allowInsecureHttp: true }),
			).toBeInstanceOf(AssinafyClient);
		},
	);

	it.each([
		'http://example.test',
		'http://127.0.0.1.example.test',
		'http://localhost.example.test',
		'http://10.0.0.5',
		'ftp://127.0.0.1',
	])('refuses to send credentials in cleartext to non-loopback %s', (baseUrl) => {
		expect(
			() => new AssinafyClient({ apiKey: 'test-key', baseUrl, allowInsecureHttp: true }),
		).toThrow(/loopback/);
	});

	it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY])(
		'rejects invalid request timeout %s',
		(timeout) => {
			expect(() => new AssinafyClient({ apiKey: 'test-key', timeout })).toThrow(/finite positive/);
		},
	);

	it('does not forward credentials through an HTTP redirect', async () => {
		let targetHits = 0;
		const target = createServer((_request, response) => {
			targetHits++;
			response.end();
		});
		const targetUrl = await listen(target);
		const redirect = createServer((_request, response) => {
			response.writeHead(302, { Location: `${targetUrl}/capture` });
			response.end();
		});
		const redirectUrl = await listen(redirect);
		try {
			const client = new AssinafyClient({
				apiKey: 'test-key',
				baseUrl: redirectUrl,
				allowInsecureHttp: true,
			});
			await expect(client.documents.statuses()).rejects.toMatchObject({ statusCode: 302 });
			expect(targetHits).toBe(0);
		} finally {
			await close(redirect);
			await close(target);
		}
	});

	it('omits owner credentials from public and signer-code requests', async () => {
		const capturedHeaders: IncomingHttpHeaders[] = [];
		const server = createServer((request, response) => {
			capturedHeaders.push(request.headers);
			response.setHeader('Content-Type', 'application/json');
			response.end(
				JSON.stringify({ status: 200, data: { id: 'signer1', success: true, is_valid: false } }),
			);
		});
		const baseUrl = await listen(server);
		try {
			const client = new AssinafyClient({
				apiKey: 'owner-test-key',
				accountId: 'account1',
				baseUrl,
				allowInsecureHttp: true,
			});
			await client.fields.validate('field1', 'value', { signerAccessCode: 'signer-code' });
			await client.signerDocuments.self('signer-code');
			await client.auth.login('person@example.test', 'password');
			await client.documents.verify('signaturehash');
			await client.documents.getPublic('document1');
			await client.documents.sendToken('document1', { email: 'person@example.test' });
			expect(capturedHeaders).toHaveLength(6);
			for (const headers of capturedHeaders) {
				expect(headers).not.toHaveProperty('x-api-key');
				expect(headers).not.toHaveProperty('authorization');
			}
		} finally {
			await close(server);
		}
	});
});

describe('AssinafyClient.uploadAndRequestSignatures', () => {
	it.each([
		{ signers: [{ name: 'Ana', verification_method: 'SMS' }] },
		{ signers: [{ name: 'Ana', sign_as: 'witness' as never }] },
		{ signers: [{ name: 'Ana' }], requireScrollToEnd: 'true' as never },
		{ signers: [{ name: 'Ana', notification_methods: ['SMS'] }] },
		{ signers: [{ name: 'Ana', step: 1.5 }] },
		{ signers: [{ name: 'Ana', step: 2 }] },
		{ signers: [{ name: 'Ana', step: 1 }, { name: 'Bruno' }] },
		{ signers: [{ name: 'Ana', verification_method: 'DigitalCertificate' }, { name: 'Bruno' }] },
		{ signers: [{ name: '', email: 'ana@example.com' }] },
		{ signers: [{ name: 'Ana Lima', email: 'not-an-email' }] },
		{
			signers: [{ name: 'Ana Lima', email: 'ana@example.com' }],
			expiresAt: '2026-02-31T00:00:00Z',
		},
		{ signers: [{ name: 'Ana Lima', email: 'ana@example.com' }], reminder: 'monthly' as never },
		{ signers: [{ name: 'Ana Lima', email: 'ana@example.com' }], copyReceivers: [''] },
	])('rejects invalid local input before uploading: $signers', async (input) => {
		const client = new AssinafyClient({ apiKey: 'test-key', accountId: 'acc' });
		const upload = vi.spyOn(client.documents, 'upload');

		await expect(
			client.uploadAndRequestSignatures({
				source: { buffer: Buffer.from('%PDF-1.7'), fileName: 'contract.pdf' },
				waitForReady: false,
				...input,
			}),
		).rejects.toThrow();
		expect(upload).not.toHaveBeenCalled();
	});

	it.each(['Whatsapp', 'IdDocumentFaceMatchBasic'] as const)(
		'forwards %s signer controls and government data after creation',
		async (verification_method) => {
			const client = new AssinafyClient({ apiKey: 'test-key', accountId: 'acc' });
			vi.spyOn(client.documents, 'upload').mockResolvedValue({ id: 'document1' } as never);
			const createSigner = vi
				.spyOn(client.signers, 'create')
				.mockResolvedValue({ id: 'signer1' } as never);
			const createAssignment = vi
				.spyOn(client.assignments, 'create')
				.mockResolvedValue({ id: 'assignment1' } as never);

			await client.uploadAndRequestSignatures({
				source: { buffer: Buffer.from('%PDF-1.7'), fileName: 'contract.pdf' },
				waitForReady: false,
				signers: [
					{
						name: 'Ana Lima',
						email: 'ana@example.com',
						verification_method,
						government_id: '00000000000',
						notification_methods: ['Whatsapp'],
						step: 1,
						sign_as: 'Witness',
					},
				],
				copyReceivers: ['copy1'],
				requireScrollToEnd: true,
				requireSignatureImage: true,
				reminder: 'weekly',
			});
			expect(createSigner).toHaveBeenCalledWith(
				{ full_name: 'Ana Lima', email: 'ana@example.com', government_id: '00000000000' },
				undefined,
			);

			expect(createAssignment).toHaveBeenCalledWith('document1', {
				method: 'virtual',
				signers: [
					{
						id: 'signer1',
						verification_method,
						notification_methods: ['Whatsapp'],
						step: 1,
						sign_as: 'Witness',
					},
				],
				copy_receiver_ids: ['copy1'],
				require_scroll_to_end: true,
				require_signature_image: true,
				reminder: 'weekly',
			});
		},
	);

	it('reports the created document and signers when the assignment fails', async () => {
		const client = new AssinafyClient({ apiKey: 'test-key', accountId: 'acc' });
		vi.spyOn(client.documents, 'upload').mockResolvedValue({ id: 'document1' } as never);
		vi.spyOn(client.signers, 'create')
			.mockResolvedValueOnce({ id: 'signer1' } as never)
			.mockResolvedValueOnce({ id: 'signer2' } as never);
		vi.spyOn(client.assignments, 'create').mockRejectedValue(
			new ApiError('Saldo insuficiente.', 402),
		);

		const failure = await client
			.uploadAndRequestSignatures({
				source: { buffer: Buffer.from('%PDF-1.7'), fileName: 'contract.pdf' },
				waitForReady: false,
				signers: [
					{ name: 'Ana Lima', email: 'ana@example.com' },
					{ name: 'Bruno Souza', email: 'bruno@example.com' },
				],
			})
			.catch((err: unknown) => err);

		expect(failure).toBeInstanceOf(PartialWorkflowError);
		const partial = failure as PartialWorkflowError;
		expect(partial.documentId).toBe('document1');
		expect(partial.signerIds).toEqual(['signer1', 'signer2']);
		expect(partial.message).toContain('Saldo insuficiente.');
		expect(partial.message).toContain('document1');
		expect(partial.cause).toBeInstanceOf(ApiError);
	});

	it('reports the uploaded document when processing never becomes ready', async () => {
		const client = new AssinafyClient({ apiKey: 'test-key', accountId: 'acc' });
		vi.spyOn(client.documents, 'upload').mockResolvedValue({ id: 'document1' } as never);
		vi.spyOn(client.documents, 'waitUntilReady').mockRejectedValue(
			new ValidationError('Timeout waiting for document to be ready'),
		);
		const createSigner = vi.spyOn(client.signers, 'create');

		const failure = await client
			.uploadAndRequestSignatures({
				source: { buffer: Buffer.from('%PDF-1.7'), fileName: 'contract.pdf' },
				signers: [{ name: 'Ana Lima', email: 'ana@example.com' }],
			})
			.catch((err: unknown) => err);

		expect(failure).toBeInstanceOf(PartialWorkflowError);
		expect((failure as PartialWorkflowError).documentId).toBe('document1');
		expect((failure as PartialWorkflowError).signerIds).toEqual([]);
		expect(createSigner).not.toHaveBeenCalled();
	});

	it('uses WhatsApp assignment controls for a phone-only signer', async () => {
		const client = new AssinafyClient({ apiKey: 'test-key', accountId: 'acc' });
		vi.spyOn(client.documents, 'upload').mockResolvedValue({ id: 'document1' } as never);
		vi.spyOn(client.signers, 'create').mockResolvedValue({ id: 'signer1' } as never);
		const createAssignment = vi
			.spyOn(client.assignments, 'create')
			.mockResolvedValue({ id: 'assignment1' } as never);

		await client.uploadAndRequestSignatures({
			source: { buffer: Buffer.from('%PDF-1.7'), fileName: 'contract.pdf' },
			waitForReady: false,
			teamId: 'legal',
			allowHandoff: true,
			approvers: [{ id: 'reviewer' }],
			signers: [{ name: 'Ana Lima', whatsapp_phone_number: '+5500000000000' }],
		});

		expect(client.documents.upload).toHaveBeenCalledWith(expect.anything(), { teamId: 'legal' });
		expect(createAssignment).toHaveBeenCalledWith('document1', {
			method: 'virtual',
			allow_handoff: true,
			approvers: [{ id: 'reviewer' }],
			signers: [
				{
					id: 'signer1',
					verification_method: 'Whatsapp',
					notification_methods: ['Whatsapp'],
					step: undefined,
				},
			],
		});
	});
});
