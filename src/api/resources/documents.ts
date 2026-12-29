import { promises as fs } from 'node:fs';
import path from 'node:path';
import { ApiError, ValidationError } from '../errors.js';
import type {
	DocumentArtifactName,
	DocumentStatus,
	ICreateDocumentFromTemplateOptions,
	IDetachTagResponse,
	IDocumentActivity,
	IDocumentActivityListParams,
	IDocumentDetailsResponse,
	IDocumentListItem,
	IDocumentListParams,
	IDocumentListResponse,
	IDocumentRetention,
	IDocumentSearchParams,
	IDocumentStatusInfo,
	IDocumentUploadResponse,
	IDocumentVerifyResponse,
	IEmptyResult,
	IEstimateCostResponse,
	IHiddenSignerOptions,
	IPublicDocumentInfo,
	ISendTokenResponse,
	ISigner,
	ISignerDocumentDetailsResponse,
	ISigningProgress,
	ITag,
	ITagListParams,
	ITemplateCostSigner,
	ITemplateDetailsResponse,
	ITemplateSigner,
	SendTokenChannel,
} from '../types.js';
import {
	appendFilePart,
	cleanParams,
	idempotencyHeaders,
	publicRequestConfig,
	requireDocumentArtifactName,
	requireEmail,
	requireSort,
	signerAccessConfig,
	validateCreditCeiling,
	validateDigitalCertificateMethod,
	validateExpiration,
	validateHiddenSigners,
	validateMessage,
	validateNullableBoolean,
	validateOptionalBoolean,
} from '../utils.js';
import { BaseResource } from './base.js';
import { validateTagName } from './tags.js';

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

const UPLOAD_CONTENT_TYPES: Readonly<Record<string, string>> = {
	'.pdf': 'application/pdf',
	'.doc': 'application/msword',
	'.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
	'.odt': 'application/vnd.oasis.opendocument.text',
};

const DOCUMENT_SORTS = ['name', '-name', 'updated_at', '-updated_at'] as const;

const READY_STATUSES: ReadonlySet<DocumentStatus | string> = new Set([
	'metadata_ready',
	'pending_signature',
	'pending_identity_review',
	'certificated',
]);

const FAILED_STATUSES: ReadonlySet<DocumentStatus | string> = new Set([
	'failed',
	'rejected_by_signer',
	'rejected_by_user',
	'expired',
]);

/** Input for uploading a document: either an on-disk file or an in-memory buffer. */
export type DocumentUploadSource =
	{ filePath: string; fileName?: string } | { buffer: Buffer; fileName: string };

export interface IDocumentUploadOptions {
	teamId?: string | null;
	/** Document name; defaults to the source file name. The API stores names as plain ASCII text. */
	name?: string;
	/** Optional metadata sent alongside the file (JSON-encoded). */
	metadata?: Record<string, unknown>;
	/** Sent as an Idempotency-Key header; reuse it only to recover a lost response. */
	idempotencyKey?: string;
	/** Override the default account ID configured on the client. */
	accountId?: string;
}

export class DocumentResource extends BaseResource {
	/** A null team makes this document visible workspace-wide. */
	async setTeam(documentId: string, teamId: string | null): Promise<IDocumentListItem> {
		const id = this.requireId(documentId, 'Document ID');
		const team_id = teamId === null ? null : this.requireId(teamId, 'Team ID');
		return this.call('Failed to move document', () =>
			this.http.put(`/documents/${id}/team`, { team_id }),
		);
	}

	async getRetention(documentId: string): Promise<IDocumentRetention> {
		const id = this.requireId(documentId, 'Document ID');
		return this.call('Failed to get document retention', () =>
			this.http.get(`/documents/${id}/retention`),
		);
	}

	/** Permanently exempt a document from retention and cancel any announced hiding. */
	async keep(documentId: string): Promise<IDocumentRetention> {
		const id = this.requireId(documentId, 'Document ID');
		return this.call('Failed to keep document', () =>
			this.http.put(`/documents/${id}/retention/keep`),
		);
	}

	/** Read contacts who receive a completion email without document access. */
	async listWatchers(documentId: string): Promise<ISigner[]> {
		const id = this.requireId(documentId, 'Document ID');
		return this.call('Failed to list document watchers', () =>
			this.http.get(`/documents/${id}/watchers`),
		);
	}

	/** Replace all watchers; an empty list clears them. Owner credentials required. */
	async setWatchers(documentId: string, watcherIds: string[]): Promise<ISigner[]> {
		const id = this.requireId(documentId, 'Document ID');
		if (
			!Array.isArray(watcherIds) ||
			new Set(watcherIds).size > 10 ||
			watcherIds.some((value) => typeof value !== 'string' || !value.trim())
		) {
			throw new ValidationError('watcher_ids must contain at most 10 nonblank contact IDs');
		}
		return this.call('Failed to set document watchers', () =>
			this.http.put(`/documents/${id}/watchers`, { watcher_ids: watcherIds }),
		);
	}

	/**
	 * Upload a PDF, or a DOC, DOCX or ODT file that the API converts to PDF.
	 *
	 * @example
	 * ```ts
	 * await client.documents.upload({ filePath: './contract.pdf' });
	 * await client.documents.upload({ buffer, fileName: 'contract.pdf' }, { metadata });
	 * ```
	 */
	async upload(
		source: DocumentUploadSource,
		options: IDocumentUploadOptions = {},
	): Promise<IDocumentUploadResponse> {
		const headers = idempotencyHeaders(options.idempotencyKey);
		if (options.name !== undefined && !options.name.trim())
			throw new ValidationError('name cannot be blank');
		const { buffer, fileName } = await loadSource(source);
		validateUpload(buffer, fileName);

		const accountId = this.accountId(options.accountId);
		// The API names the document after the file part and would drop anything before a slash.
		const form = buildUploadForm(
			buffer,
			fileName,
			options.name?.replace(/[\\/]/g, '-') ?? fileName,
			options.metadata,
		);
		if (options.teamId != null) form.append('team_id', this.requireId(options.teamId, 'Team ID'));

		this.logger.info('Uploading document', { fileName, size: buffer.byteLength });

		const document = await this.call<IDocumentUploadResponse>('Document upload failed', () =>
			this.http.post(`/accounts/${accountId}/documents`, form, {
				headers: { 'Content-Type': 'multipart/form-data', ...headers },
			}),
		);

		if (!document?.id) {
			throw new ValidationError('Upload succeeded but no document ID was returned', {
				response: document as unknown as Record<string, unknown>,
			});
		}
		this.logger.info('Document uploaded', { documentId: document.id });
		return document;
	}

	/**
	 * List workspace documents. Pagination info (if any) is attached in `meta`.
	 * Supports `status`, `method`, `tags`, `search`, `sort`, `page`, `per_page`.
	 */
	async list(params: IDocumentListParams = {}, accountId?: string): Promise<IDocumentListResponse> {
		const id = this.accountId(accountId);
		requireSort(params.sort, DOCUMENT_SORTS);
		return this.callList<IDocumentListItem>('Failed to list documents', () =>
			this.http.get(`/accounts/${id}/documents`, {
				params: cleanParams(params as unknown as Record<string, unknown>),
			}),
		);
	}

	/** Lightweight document search with the same sort keys as list. */
	async search(
		params: IDocumentSearchParams = {},
		accountId?: string,
	): Promise<IDocumentListResponse> {
		const id = this.accountId(accountId);
		requireSort(params.sort, DOCUMENT_SORTS);
		return this.callList<IDocumentListItem>('Failed to search documents', () =>
			this.http.get(`/accounts/${id}/documents/search`, {
				params: cleanParams(params as unknown as Record<string, unknown>),
			}),
		);
	}

	/** Get document details. */
	async details(
		documentId: string,
		params: { expand?: 'envelope' | 'envelope_id' | 'envelope,envelope_id' } = {},
	): Promise<IDocumentDetailsResponse> {
		const id = this.requireId(documentId, 'Document ID');
		return this.fetchDetails(id, undefined, params);
	}

	/**
	 * Rename a document (`PATCH /documents/{id}`).
	 *
	 * Only permitted before the signature process starts — the API returns a
	 * 400 once an assignment is active.
	 */
	async rename(documentId: string, name: string): Promise<IDocumentDetailsResponse> {
		const id = this.requireId(documentId, 'Document ID');
		if (!name?.trim()) throw new ValidationError('name is required');
		return this.call('Failed to rename document', () =>
			this.http.patch(`/documents/${id}`, { name }, { params: { expand: 'assignment' } }),
		);
	}

	/** Alias for {@link details}. */
	async get(
		documentId: string,
		params: { expand?: 'envelope' | 'envelope_id' | 'envelope,envelope_id' } = {},
	): Promise<IDocumentDetailsResponse> {
		return this.details(documentId, params);
	}

	/** Read only the assignment items visible to this signer. */
	async getAsSigner(
		documentId: string,
		signerAccessCode: string,
	): Promise<ISignerDocumentDetailsResponse> {
		const id = this.requireId(documentId, 'Document ID');
		const code = this.requireId(signerAccessCode, 'signer-access-code');
		return this.call('Failed to fetch signer document', () =>
			this.http.get(`/documents/${id}`, signerAccessConfig(code)),
		);
	}

	/** Poll document status until ready (or a terminal status / timeout). */
	async waitUntilReady(
		documentId: string,
		options: { maxWaitMs?: number; pollIntervalMs?: number } = {},
	): Promise<IDocumentDetailsResponse> {
		const id = this.requireId(documentId, 'Document ID');
		const maxWaitMs = options.maxWaitMs ?? 30_000;
		const pollIntervalMs = options.pollIntervalMs ?? 2_000;
		if (!Number.isFinite(maxWaitMs) || maxWaitMs <= 0) {
			throw new ValidationError('maxWaitMs must be a positive finite number');
		}
		if (!Number.isFinite(pollIntervalMs) || pollIntervalMs <= 0) {
			throw new ValidationError('pollIntervalMs must be a positive finite number');
		}
		const start = Date.now();
		let attempts = 0;

		this.logger.info('Waiting for document to be ready', { documentId: id, maxWaitMs });

		while (Date.now() - start < maxWaitMs) {
			attempts++;
			try {
				const requestTimeoutMs = Math.max(1, maxWaitMs - (Date.now() - start));
				const details = await this.fetchDetails(id, requestTimeoutMs);
				const status = details.status ?? 'unknown';
				this.logger.debug('Document status check', { attempts, status });

				if (READY_STATUSES.has(status)) return details;
				if (FAILED_STATUSES.has(status)) {
					throw new ValidationError(`Document processing failed with status: ${status}`, {
						status,
					});
				}
			} catch (err) {
				if (err instanceof ValidationError) throw err;
				// A client-side error (bad/unknown id, unauthorized, forbidden) will
				// never become "ready" — surface it immediately instead of masking it
				// as a timeout after the full maxWaitMs. Keep retrying transient
				// failures (network blips, 5xx).
				if (err instanceof ApiError && err.statusCode >= 400 && err.statusCode < 500) {
					throw err;
				}
				this.logger.warn('Error checking document status', {
					error: err instanceof Error ? err.message : String(err),
				});
			}
			const remainingMs = maxWaitMs - (Date.now() - start);
			if (remainingMs <= 0) break;
			await sleep(Math.min(pollIntervalMs, remainingMs));
		}

		throw new ValidationError('Timeout waiting for document to be ready', {
			documentId: id,
			attempts,
		});
	}

	private fetchDetails(
		documentId: string,
		timeout?: number,
		params?: { expand?: string },
	): Promise<IDocumentDetailsResponse> {
		return this.call('Failed to fetch document details', () =>
			this.http.get(`/documents/${documentId}`, { timeout, ...(params?.expand ? { params } : {}) }),
		);
	}

	/** Download an artifact: the certificated PDF by default, or the original with a signer code. */
	async download(
		documentId: string,
		artifactName?: DocumentArtifactName,
		options: { signerAccessCode?: string } = {},
	): Promise<Buffer> {
		const id = this.requireId(documentId, 'Document ID');
		const artifact = requireDocumentArtifactName(
			artifactName ?? (options.signerAccessCode === undefined ? 'certificated' : 'original'),
		);
		const config = this.artifactConfig(options);
		return this.callBinary('Failed to download document', () =>
			this.http.get<ArrayBuffer>(`/documents/${id}/download/${artifact}`, {
				...config,
				responseType: 'arraybuffer',
			}),
		);
	}

	/** Download the document thumbnail. */
	async thumbnail(
		documentId: string,
		options: { artifact?: 'certificated'; signerAccessCode?: string } = {},
	): Promise<Buffer> {
		const config = this.artifactConfig(options);
		const id = this.requireId(documentId, 'Document ID');
		return this.callBinary('Failed to download document thumbnail', () =>
			this.http.get<ArrayBuffer>(`/documents/${id}/thumbnail`, {
				...config,
				responseType: 'arraybuffer',
			}),
		);
	}

	/** Download a single page as a JPEG. */
	async downloadPage(
		documentId: string,
		pageId: string,
		options: { artifact?: 'certificated'; signerAccessCode?: string } = {},
	): Promise<Buffer> {
		const config = this.artifactConfig(options);
		const docId = this.requireId(documentId, 'Document ID');
		const pid = this.requireId(pageId, 'Page ID');
		return this.callBinary('Failed to download page', () =>
			this.http.get<ArrayBuffer>(`/documents/${docId}/pages/${pid}/download`, {
				...config,
				responseType: 'arraybuffer',
			}),
		);
	}

	private artifactConfig(options: { artifact?: 'certificated'; signerAccessCode?: string }) {
		if (options.artifact !== undefined && options.artifact !== 'certificated') {
			throw new ValidationError('artifact must be certificated');
		}
		const params = options.artifact === undefined ? {} : { artifact: options.artifact };
		return options.signerAccessCode === undefined
			? { params }
			: signerAccessConfig(this.requireId(options.signerAccessCode, 'signer-access-code'), params);
	}

	/** Fetch one page of the document activity log (20 entries by default). */
	async activities(
		documentId: string,
		params: IDocumentActivityListParams = {},
	): Promise<IDocumentActivity[]> {
		const id = this.requireId(documentId, 'Document ID');
		requireSort(params.sort, ['id', '-id', 'event', '-event']);
		const result = await this.call<IDocumentActivity[] | null>(
			'Failed to fetch document activities',
			() => this.http.get(`/documents/${id}/activities`, { params: cleanParams({ ...params }) }),
		);
		return result ?? [];
	}

	/** Delete a document, optionally only while it has no assignment. */
	async delete(
		documentId: string,
		options: { unassignedOnly?: boolean } = {},
	): Promise<IEmptyResult> {
		const id = this.requireId(documentId, 'Document ID');
		validateOptionalBoolean(options.unassignedOnly, 'unassignedOnly');
		return this.call('Failed to delete document', () =>
			this.http.delete(`/documents/${id}`, {
				params: cleanParams({ unassigned_only: options.unassignedOnly }),
			}),
		);
	}

	/** Cancel an open document while retaining its files and history. */
	async cancel(documentId: string): Promise<IDocumentDetailsResponse> {
		const id = this.requireId(documentId, 'Document ID');
		return this.call('Failed to cancel document', () => this.http.put(`/documents/${id}/cancel`));
	}

	/** List the tags attached to a document, optionally with usage counts. */
	async listTags(
		documentId: string,
		accountId?: string,
		params: Pick<ITagListParams, 'expand'> = {},
	): Promise<ITag[]> {
		const accId = this.accountId(accountId);
		const docId = this.requireId(documentId, 'Document ID');
		return this.call('Failed to list document tags', () =>
			this.http.get(`/accounts/${accId}/documents/${docId}/tags`, {
				params: cleanParams({ ...params }),
			}),
		);
	}

	/**
	 * Replace the document's tag set. Production accepts tag names and creates missing tags.
	 * An empty array detaches all tags. Values are forwarded unchanged.
	 */
	async replaceTags(documentId: string, tags: string[], accountId?: string): Promise<ITag[]> {
		const accId = this.accountId(accountId);
		const docId = this.requireId(documentId, 'Document ID');
		if (!Array.isArray(tags)) throw new ValidationError('tags must be an array');
		tags.forEach(validateTagName);
		return this.call('Failed to replace document tags', () =>
			this.http.put(`/accounts/${accId}/documents/${docId}/tags`, { tags }),
		);
	}

	/** Attach additional tag names without removing existing ones. Production creates missing tags. */
	async addTags(documentId: string, tags: string[], accountId?: string): Promise<ITag[]> {
		const accId = this.accountId(accountId);
		const docId = this.requireId(documentId, 'Document ID');
		if (!Array.isArray(tags) || tags.length === 0) {
			throw new ValidationError('tags must be a non-empty array');
		}
		tags.forEach(validateTagName);
		return this.call('Failed to add document tags', () =>
			this.http.post(`/accounts/${accId}/documents/${docId}/tags`, { tags }),
		);
	}

	/** Detach a single tag from a document (the tag itself is not deleted). */
	async detachTag(
		documentId: string,
		tagId: string,
		accountId?: string,
	): Promise<IDetachTagResponse> {
		const accId = this.accountId(accountId);
		const docId = this.requireId(documentId, 'Document ID');
		const tid = this.requireId(tagId, 'Tag ID');
		return this.call('Failed to detach document tag', () =>
			this.http.delete(`/accounts/${accId}/documents/${docId}/tags/${tid}`),
		);
	}

	/**
	 * Create a document from a template.
	 *
	 * @example
	 * ```ts
	 * await client.documents.createFromTemplate('tmpl_id', [
	 *   { role_id: 'role_id', id: 'signer_id', verification_method: 'Email', notification_methods: ['Email'] },
	 * ], { name: 'My Contract' });
	 * ```
	 */
	async createFromTemplate(
		templateId: string,
		signers: ITemplateSigner[],
		options: ICreateDocumentFromTemplateOptions = {},
		accountId?: string,
	): Promise<IDocumentDetailsResponse> {
		const tmplId = this.requireId(templateId, 'Template ID');
		const accId = this.accountId(accountId);
		validateTemplateSigners(signers, { requireIdentity: true });
		validateCreditCeiling(options.max_total_credits);
		if (options.team_id != null) this.requireId(options.team_id, 'Team ID');
		const { idempotencyKey, ...bodyOptions } = options;
		const headers = idempotencyHeaders(idempotencyKey);
		validateExpiration(options.expires_at);
		validateNullableBoolean(options.require_signature_image, 'require_signature_image');
		validateMessage(options.message);
		validateHiddenSigners(options);
		if (
			options.editor_fields !== undefined &&
			(!Array.isArray(options.editor_fields) ||
				options.editor_fields.some((field) => !field?.field_id || typeof field.value !== 'string'))
		) {
			throw new ValidationError('editor_fields must contain field_id and value');
		}
		if (options.tags !== undefined) {
			if (!Array.isArray(options.tags)) throw new ValidationError('tags must be an array');
			options.tags.forEach(validateTagName);
		}
		await this.validateCertificateTemplateMethod(tmplId, accId, signers, options);
		const body: Record<string, unknown> = { ...bodyOptions, signers };
		this.logger.info('Creating document from template', { templateId: tmplId, accountId: accId });
		return this.call('Failed to create document from template', () =>
			this.http.post(`/accounts/${accId}/templates/${tmplId}/documents`, body, { headers }),
		);
	}

	/** Estimate the credit cost of creating a document from a template. */
	async estimateCostFromTemplate(
		templateId: string,
		signers: ITemplateCostSigner[],
		accountId?: string,
		options: IHiddenSignerOptions = {},
	): Promise<IEstimateCostResponse> {
		const tmplId = this.requireId(templateId, 'Template ID');
		const accId = this.accountId(accountId);
		validateTemplateSigners(signers, { requireIdentity: false });
		validateHiddenSigners(options);
		await this.validateCertificateTemplateMethod(tmplId, accId, signers, options);
		return this.call('Failed to estimate cost from template', () =>
			this.http.post(`/accounts/${accId}/templates/${tmplId}/documents/estimate-cost`, {
				hide_signers: options.hide_signers,
				hide_signer_count: options.hide_signer_count,
				signers,
			}),
		);
	}

	/**
	 * Verify a document by its signature hash. Always resolves (the API
	 * returns `200` even for an unknown hash, with `is_valid: false`).
	 */
	async verify(hash: string): Promise<IDocumentVerifyResponse> {
		const h = this.requireId(hash, 'Signature hash');
		return this.call('Failed to verify document', () =>
			this.http.get(`/documents/${h}/verify`, publicRequestConfig()),
		);
	}

	/**
	 * `GET /documents/statuses` — list every possible document status with
	 * its description and whether documents in that status can be deleted.
	 */
	async statuses(): Promise<IDocumentStatusInfo[]> {
		return this.call('Failed to list document statuses', () =>
			this.http.get('/documents/statuses'),
		);
	}

	/**
	 * `GET /public/documents/{document_id}` — public, unauthenticated lookup of
	 * basic document info (used by the signing portal before the signer
	 * authenticates via the access code).
	 */
	async getPublic(documentId: string): Promise<IPublicDocumentInfo> {
		const id = this.requireId(documentId, 'Document ID');
		return this.call('Failed to fetch public document info', () =>
			this.http.get(`/public/documents/${id}`, publicRequestConfig()),
		);
	}

	/**
	 * `PUT /public/documents/{document_id}/send-token` — email a one-time access
	 * token to a signer who has not signed a pending document yet. The API sends
	 * `{ channel: 'email', recipient }`; only the `email` channel is accepted.
	 * The `{ email }` form is kept for existing callers and sends the same body.
	 */
	async sendToken(
		documentId: string,
		recipient: string | { email: string },
		channel: SendTokenChannel = 'email',
	): Promise<ISendTokenResponse> {
		const id = this.requireId(documentId, 'Document ID');
		const email = typeof recipient === 'object' ? recipient?.email : recipient;
		if (channel !== 'email') throw new ValidationError('channel must be email');
		requireEmail(email);
		return this.call('Failed to send signing token', () =>
			this.http.put(
				`/public/documents/${id}/send-token`,
				{ channel, recipient: email },
				publicRequestConfig(),
			),
		);
	}

	/** Quick check: has every signer completed their assignment? */
	async isFullySigned(documentId: string): Promise<boolean> {
		const details = await this.details(documentId);
		if (details.status === 'certificated') return true;
		const { signed, total } = signingCounts(details);
		return total > 0 && signed === total;
	}

	/** Summarise signing progress for UI display. */
	async getSigningProgress(documentId: string): Promise<ISigningProgress> {
		const { signed, total } = signingCounts(await this.details(documentId));
		const pending = Math.max(total - signed, 0);
		const percentage = total > 0 ? Math.round((signed / total) * 10_000) / 100 : 0;
		return { signed, total, pending, percentage };
	}

	private async validateCertificateTemplateMethod(
		templateId: string,
		accountId: string,
		signers: readonly { role_id: string; verification_method?: unknown }[],
		options: IHiddenSignerOptions,
	): Promise<void> {
		if (!signers.some((signer) => signer.verification_method === 'DigitalCertificate')) return;
		const template = await this.call<ITemplateDetailsResponse>('Failed to fetch template', () =>
			this.http.get(`/accounts/${accountId}/templates/${templateId}`),
		);
		const nonSignerRoles = new Set(
			template.roles
				?.filter(
					(role) => role.assignment_type === 'Editor' || role.assignment_type === 'CopyReceiver',
				)
				.map((role) => role.id),
		);
		const method = template.pages?.some((page) =>
			page.fields.some((field) => !nonSignerRoles.has(field.role_id)),
		)
			? 'collect'
			: 'virtual';
		const signing = signers.filter((signer) => !nonSignerRoles.has(signer.role_id));
		validateDigitalCertificateMethod(method, signing);
		validateHiddenSigners(options, signing);
	}
}

function signingCounts({ assignment }: IDocumentDetailsResponse) {
	const { summary, signers } = assignment ?? {};
	return {
		total: summary?.signer_count ?? signers?.length ?? 0,
		signed:
			summary?.completed_count ??
			signers?.filter((signer) => signer.completed === true).length ??
			0,
	};
}

function validateTemplateSigners(signers: unknown, options: { requireIdentity: boolean }): void {
	if (!Array.isArray(signers)) throw new ValidationError('signers must be an array');
	for (const value of signers) {
		if (!value || typeof value !== 'object') {
			throw new ValidationError('each template signer must be an object');
		}
		const signer = value as {
			role_id?: unknown;
			id?: unknown;
			email?: unknown;
			name?: unknown;
		};
		if (typeof signer.role_id !== 'string' || !signer.role_id) {
			throw new ValidationError('each template signer requires role_id');
		}
		if (signer.id !== undefined) {
			if (typeof signer.id !== 'string' || !signer.id) {
				throw new ValidationError('each template signer requires a valid id');
			}
		} else if (options.requireIdentity) {
			if (typeof signer.email !== 'string') {
				throw new ValidationError('each template signer requires an id or email');
			}
			requireEmail(signer.email);
			if (signer.name !== undefined && (typeof signer.name !== 'string' || !signer.name.trim())) {
				throw new ValidationError('template signer name cannot be blank');
			}
		}
	}
	// The server knows which roles ignore verification, notification and signing-step controls.
}

async function loadSource(
	source: DocumentUploadSource,
): Promise<{ buffer: Buffer; fileName: string }> {
	if ('buffer' in source) {
		if (!source.fileName) {
			throw new ValidationError('fileName is required when uploading a Buffer');
		}
		return { buffer: source.buffer, fileName: source.fileName };
	}
	if (!source.filePath) {
		throw new ValidationError('filePath is required');
	}
	const { size } = await fs.stat(source.filePath);
	if (size > MAX_UPLOAD_BYTES) {
		throw new ValidationError('File size exceeds maximum allowed (25MB)', {
			fileSize: size,
			maxSize: MAX_UPLOAD_BYTES,
		});
	}
	const buffer = await fs.readFile(source.filePath);
	return { buffer, fileName: source.fileName ?? path.basename(source.filePath) };
}

function uploadContentType(fileName: string): string | undefined {
	return UPLOAD_CONTENT_TYPES[path.extname(fileName).toLowerCase()];
}

function validateUpload(buffer: Buffer, fileName: string): void {
	if (!buffer || buffer.byteLength === 0) {
		throw new ValidationError('File buffer is empty', { fileName });
	}
	if (!uploadContentType(fileName)) {
		throw new ValidationError('Only PDF, DOC, DOCX and ODT files are supported', { fileName });
	}
	if (buffer.byteLength > MAX_UPLOAD_BYTES) {
		throw new ValidationError('File size exceeds maximum allowed (25MB)', {
			fileSize: buffer.byteLength,
			maxSize: MAX_UPLOAD_BYTES,
		});
	}
}

function buildUploadForm(
	buffer: Buffer,
	fileName: string,
	name: string,
	metadata: Record<string, unknown> | undefined,
): FormData {
	const form = new FormData();
	appendFilePart(form, buffer, uploadContentType(fileName)!, name);
	if (metadata) {
		form.append('metadata', JSON.stringify(metadata));
	}
	return form;
}

function sleep(ms: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms));
}
