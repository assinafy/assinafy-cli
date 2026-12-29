import { ValidationError } from '../errors.js';
import type {
	IAccountIdentity,
	IAccountLogo,
	IAccountTheme,
	IAccountUsage,
	ICreateWorkspacePayload,
	ICreationOptions,
	IDocumentRetention,
	IDocumentRetentionSetting,
	IDocumentStatsParams,
	IDocumentStatsRow,
	IEmptyResult,
	IHiddenDocument,
	INotificationPolicy,
	IPaginationParams,
	IUpdateAccountIdentityPayload,
	IUpdateNotificationPolicyPayload,
	IUpdateWorkspacePayload,
	IUploadAccountLogoOptions,
	IWorkspaceListItem,
	IWorkspaceListResponse,
	IWorkspaceResponse,
	PaginatedResult,
} from '../types.js';
import {
	DOCUMENT_RETENTION_PERIODS,
	PUSH_PREFERENCE_CODES,
	WORKSPACE_EMAIL_CODES,
} from '../types.js';
import {
	appendFilePart,
	cleanParams,
	documentStatsParams,
	idempotencyHeaders,
	requireEmail,
	validateBooleanMap,
	validateOptionalBoolean,
} from '../utils.js';
import { BaseResource } from './base.js';

export class WorkspaceResource extends BaseResource {
	/** Create a new workspace. */
	async create(
		payload: ICreateWorkspacePayload,
		options: ICreationOptions = {},
	): Promise<IWorkspaceResponse> {
		const headers = idempotencyHeaders(options.idempotencyKey);
		if (!payload.name?.trim()) {
			throw new ValidationError('Workspace name is required');
		}
		validateNotificationSender(payload.notification_sender_type);
		return this.call('Failed to create workspace', () =>
			this.http.post('/accounts', payload, { headers }),
		);
	}

	/** List workspaces the authenticated user can access. */
	async list(): Promise<IWorkspaceListResponse> {
		return this.callList<IWorkspaceListItem>('Failed to list workspaces', () =>
			this.http.get('/accounts'),
		);
	}

	/** Fetch a single workspace. */
	async get(
		accountId: string,
		params: { expand?: 'signing_features' } = {},
	): Promise<IWorkspaceResponse> {
		const id = this.requireId(accountId, 'Account ID');
		return this.call('Failed to fetch workspace', () =>
			this.http.get(`/accounts/${id}`, { params }),
		);
	}

	/** Plan allowance and balances; unavailable to third-party OAuth applications. */
	async usage(accountId: string): Promise<IAccountUsage> {
		const id = this.requireId(accountId, 'Account ID');
		return this.call('Failed to fetch workspace usage', () =>
			this.http.get(`/accounts/${id}/usage`),
		);
	}

	/** Owner-only workspace identity, including nulls before the first save. */
	async getCustomer(accountId: string): Promise<IAccountIdentity> {
		const id = this.requireId(accountId, 'Account ID');
		return this.call('Failed to fetch workspace identity', () =>
			this.http.get(`/accounts/${id}/customer`),
		);
	}

	async updateCustomer(
		accountId: string,
		payload: IUpdateAccountIdentityPayload,
	): Promise<IAccountIdentity> {
		const id = this.requireId(accountId, 'Account ID');
		if (
			!payload ||
			typeof payload !== 'object' ||
			Array.isArray(payload) ||
			!Object.keys(payload).length
		)
			throw new ValidationError('Provide workspace identity fields');
		for (const [field, value] of Object.entries(payload)) {
			if (field === 'address') {
				if (
					!value ||
					typeof value !== 'object' ||
					Array.isArray(value) ||
					!Object.keys(value).length ||
					Object.values(value).some((v) => typeof v !== 'string')
				)
					throw new ValidationError('Provide address fields as strings');
			} else if (typeof value !== 'string')
				throw new ValidationError('Identity fields must be strings');
		}
		if (payload.email !== undefined) requireEmail(payload.email);
		return this.call('Failed to update workspace identity', () =>
			this.http.put(`/accounts/${id}/customer`, payload),
		);
	}

	async getDocumentRetention(accountId: string): Promise<IDocumentRetentionSetting> {
		const id = this.requireId(accountId, 'Account ID');
		return this.call('Failed to get document retention', () =>
			this.http.get(`/accounts/${id}/document-retention`),
		);
	}

	/** Applies to previously finished documents too. Pass null to disable future hiding. */
	async setDocumentRetention(
		accountId: string,
		period: IDocumentRetentionSetting['period'],
	): Promise<IDocumentRetentionSetting> {
		const id = this.requireId(accountId, 'Account ID');
		if (period !== null && !DOCUMENT_RETENTION_PERIODS.includes(period))
			throw new ValidationError(`period must be ${DOCUMENT_RETENTION_PERIODS.join(', ')} or null`);
		return this.call('Failed to set document retention', () =>
			this.http.put(`/accounts/${id}/document-retention`, { period }),
		);
	}

	async listHiddenDocuments(
		accountId: string,
		params: IPaginationParams = {},
	): Promise<PaginatedResult<IHiddenDocument>> {
		const id = this.requireId(accountId, 'Account ID');
		return this.callList('Failed to list hidden documents', () =>
			this.http.get(`/accounts/${id}/document-retention/hidden`, {
				params: cleanParams({ ...params }),
			}),
		);
	}

	/** Restoring before erasure also exempts the document from future retention. */
	async restoreDocument(accountId: string, documentId: string): Promise<IDocumentRetention> {
		const id = this.requireId(accountId, 'Account ID');
		const did = this.requireId(documentId, 'Document ID');
		return this.call('Failed to restore document', () =>
			this.http.put(`/accounts/${id}/document-retention/hidden/${did}/restore`),
		);
	}

	async getNotificationPolicy(accountId: string): Promise<INotificationPolicy> {
		const id = this.requireId(accountId, 'Account ID');
		return this.call('Failed to fetch notification policy', () =>
			this.http.get(`/accounts/${id}/notification-policy`),
		);
	}

	/** Owner-only partial merge; false disables the alert workspace-wide. */
	async updateNotificationPolicy(
		accountId: string,
		payload: IUpdateNotificationPolicyPayload,
	): Promise<INotificationPolicy> {
		const id = this.requireId(accountId, 'Account ID');
		if (
			!payload ||
			typeof payload !== 'object' ||
			Array.isArray(payload) ||
			!Object.keys(payload).length ||
			Object.keys(payload).some((key) => !['events', 'owners_receive_all'].includes(key))
		)
			throw new ValidationError('Provide events and/or owners_receive_all');
		if (payload.owners_receive_all !== undefined && typeof payload.owners_receive_all !== 'boolean')
			throw new ValidationError('owners_receive_all must be a boolean');
		if (payload.events !== undefined)
			validateBooleanMap(payload.events, [...WORKSPACE_EMAIL_CODES, ...PUSH_PREFERENCE_CODES]);
		if (payload.events === undefined && payload.owners_receive_all === undefined)
			throw new ValidationError('At least one notification policy field is required');
		return this.call('Failed to update notification policy', () =>
			this.http.put(`/accounts/${id}/notification-policy`, payload),
		);
	}

	/** Fetch the workspace's public branding theme. */
	async getTheme(accountId: string): Promise<IAccountTheme> {
		const id = this.requireId(accountId, 'Account ID');
		return this.call('Failed to fetch workspace theme', () =>
			this.http.get(`/accounts/${id}/theme`),
		);
	}

	/** Download the workspace logo image. */
	async downloadLogo(accountId: string): Promise<Buffer> {
		const id = this.requireId(accountId, 'Account ID');
		return this.callBinary('Failed to download workspace logo', () =>
			this.http.get<ArrayBuffer>(`/accounts/${id}/logo`, { responseType: 'arraybuffer' }),
		);
	}

	/** Upload or replace the workspace logo image. */
	async uploadLogo(
		accountId: string,
		logo: Buffer,
		options: IUploadAccountLogoOptions = {},
	): Promise<IAccountLogo> {
		const id = this.requireId(accountId, 'Account ID');
		if (!Buffer.isBuffer(logo) || logo.byteLength === 0) {
			throw new ValidationError('Logo buffer is required');
		}

		const contentType = options.contentType ?? 'image/png';
		const form = new FormData();
		appendFilePart(form, logo, contentType, options.fileName ?? 'logo.png');

		return this.call('Failed to upload workspace logo', () =>
			this.http.post(`/accounts/${id}/logo`, form, {
				headers: { 'Content-Type': 'multipart/form-data' },
			}),
		);
	}

	/** Delete the workspace logo. */
	async deleteLogo(accountId: string): Promise<IEmptyResult> {
		const id = this.requireId(accountId, 'Account ID');
		return this.call('Failed to delete workspace logo', () =>
			this.http.delete(`/accounts/${id}/logo`),
		);
	}

	/** Fetch monthly or daily document-funnel statistics for a workspace. */
	async stats(accountId: string, params: IDocumentStatsParams = {}): Promise<IDocumentStatsRow[]> {
		const id = this.requireId(accountId, 'Account ID');
		return this.call('Failed to fetch workspace statistics', () =>
			this.http.get(`/accounts/${id}/stats`, { params: documentStatsParams(params) }),
		);
	}

	/** Update a workspace. */
	async update(accountId: string, payload: IUpdateWorkspacePayload): Promise<IWorkspaceResponse> {
		const id = this.requireId(accountId, 'Account ID');
		validateNotificationSender(payload.notification_sender_type);
		validateOptionalBoolean(payload.require_mfa, 'require_mfa');
		return this.call('Failed to update workspace', () => this.http.put(`/accounts/${id}`, payload));
	}

	/**
	 * Delete a workspace.
	 *
	 * By default fails with `ApiError` (400) if the workspace has an active
	 * paid subscription; pass `{ force: true }` to cancel it and delete anyway.
	 */
	async delete(accountId: string, options: { force?: boolean } = {}): Promise<IEmptyResult> {
		const id = this.requireId(accountId, 'Account ID');
		validateOptionalBoolean(options.force, 'force');
		return this.call('Failed to delete workspace', () =>
			this.http.delete(`/accounts/${id}`, options.force ? { data: { force: true } } : undefined),
		);
	}
}

function validateNotificationSender(value: string | undefined): void {
	if (value !== undefined && value !== 'User' && value !== 'Account') {
		throw new ValidationError('notification_sender_type must be User or Account');
	}
}
