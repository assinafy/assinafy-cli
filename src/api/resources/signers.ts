import { ApiError, ValidationError } from '../errors.js';
import type {
	ICreateSignerPayload,
	ICreateSignerResponse,
	ICreationOptions,
	IEmptyResult,
	ISigner,
	ISignerListParams,
	ISignerListResponse,
	IUpdateSignerPayload,
} from '../types.js';
import {
	cleanParams,
	idempotencyHeaders,
	requireEmail,
	requireSort,
	stripEmpty,
	validateNullableBoolean,
} from '../utils.js';
import { BaseResource } from './base.js';

function signerPhone(payload: IUpdateSignerPayload) {
	return payload.whatsapp_phone_number !== undefined
		? payload.whatsapp_phone_number
		: payload.phone;
}

function validatePhone(phone: string | null): void {
	if (typeof phone !== 'string' || !/\d/.test(phone))
		throw new ValidationError('whatsapp_phone_number must be a string containing digits');
}

/** Validate the locally knowable fields before creating a signer. */
export function validateCreateSignerPayload(payload: ICreateSignerPayload): void {
	if (typeof payload?.full_name !== 'string' || !payload.full_name.trim())
		throw new ValidationError('Signer full name is required');
	if (payload.email != null) requireEmail(payload.email);
	const phone = signerPhone(payload);
	if (phone != null) validatePhone(phone);
}

export class SignerResource extends BaseResource {
	/**
	 * Create a signer in the workspace.
	 *
	 * Only `full_name` is required. When an `email` is supplied the call is
	 * idempotent by email: an existing signer with that address is reused instead
	 * of duplicated.
	 */
	async create(
		payload: ICreateSignerPayload,
		accountId?: string,
		options: ICreationOptions = {},
	): Promise<ICreateSignerResponse> {
		const id = this.accountId(accountId);
		const headers = idempotencyHeaders(options.idempotencyKey);
		validateCreateSignerPayload(payload);

		// A replayed key must reach the API, which answers with the contact it first created.
		if (payload.email && !headers) {
			const existing = await this.findByEmail(payload.email, id);
			if (existing) {
				this.logger.info('Using existing signer', { signerId: existing.id });
				return existing;
			}
		}

		this.logger.info('Creating signer', { hasEmail: Boolean(payload.email) });
		try {
			return await this.call('Failed to create signer', () =>
				this.http.post(`/accounts/${id}/signers`, normaliseSignerPayload(payload), { headers }),
			);
		} catch (err) {
			if (err instanceof ApiError && [400, 409].includes(err.statusCode) && payload.email) {
				const duplicate = await this.findByEmail(payload.email, id);
				if (duplicate) {
					this.logger.info('Signer already exists, using existing signer', {
						signerId: duplicate.id,
					});
					return duplicate;
				}
			}
			throw err;
		}
	}

	/** Get a signer by ID. */
	async get(signerId: string, accountId?: string): Promise<ISigner> {
		const id = this.accountId(accountId);
		const sid = this.requireId(signerId, 'Signer ID');
		return this.call('Failed to fetch signer', () =>
			this.http.get(`/accounts/${id}/signers/${sid}`),
		);
	}

	/** List signers (`sort` accepts `full_name` or `updated_at`, with `-` for descending). */
	async list(params: ISignerListParams = {}, accountId?: string): Promise<ISignerListResponse> {
		const id = this.accountId(accountId);
		requireSort(params.sort, ['full_name', '-full_name', 'updated_at', '-updated_at']);
		return this.callList<ISigner>('Failed to list signers', () =>
			this.http.get(`/accounts/${id}/signers`, {
				params: cleanParams(params as unknown as Record<string, unknown>),
			}),
		);
	}

	/** Update supplied fields; verified channels on in-flight documents cannot change. */
	async update(
		signerId: string,
		payload: IUpdateSignerPayload,
		accountId?: string,
	): Promise<ICreateSignerResponse> {
		const id = this.accountId(accountId);
		const sid = this.requireId(signerId, 'Signer ID');
		if (
			payload.full_name !== undefined &&
			(typeof payload.full_name !== 'string' || !payload.full_name.trim())
		) {
			throw new ValidationError('Signer full name cannot be blank');
		}
		if (payload.email != null && payload.email !== '') requireEmail(payload.email);
		const phone = signerPhone(payload);
		if (phone != null && phone !== '') validatePhone(phone);
		validateNullableBoolean(payload.cancel_previous_links, 'cancel_previous_links');
		return this.call('Failed to update signer', () =>
			this.http.put(`/accounts/${id}/signers/${sid}`, normaliseSignerPayload(payload, true)),
		);
	}

	/** Delete a signer. */
	async delete(signerId: string, accountId?: string): Promise<IEmptyResult> {
		const id = this.accountId(accountId);
		const sid = this.requireId(signerId, 'Signer ID');
		return this.call('Failed to delete signer', () =>
			this.http.delete(`/accounts/${id}/signers/${sid}`),
		);
	}

	/** Find a signer by email via the API's `search` parameter. Returns `null` if none match. */
	async findByEmail(email: string, accountId?: string): Promise<ISigner | null> {
		requireEmail(email);
		try {
			const lower = email.toLowerCase();
			for (let page = 1; page <= MAX_SEARCH_PAGES; page++) {
				const { data, meta } = await this.list({ search: email, per_page: 50, page }, accountId);
				const match = data.find((s) => (s.email ?? '').toLowerCase() === lower);
				if (match) return match;
				if (!data.length) return null;
				if (meta?.last_page !== undefined) {
					if (page >= meta.last_page) return null;
				} else if (data.length < 50) {
					return null;
				}
			}
			throw new ValidationError('Signer email search exceeded the maximum page count');
		} catch (err) {
			if (err instanceof ApiError && err.statusCode === 404) {
				return null;
			}
			throw err;
		}
	}
}

const MAX_SEARCH_PAGES = 100;

function normaliseSignerPayload(
	payload: ICreateSignerPayload | IUpdateSignerPayload,
	keepNulls = false,
): Record<string, unknown> {
	const normalised: Record<string, unknown> = {
		full_name: payload.full_name,
		email: payload.email,
		whatsapp_phone_number: signerPhone(payload),
	};

	if (payload.government_id !== undefined) {
		normalised.government_id = payload.government_id;
	} else if (payload.cpf) {
		// Strip formatting; only forward a CPF when digits actually remain so a
		// value like "---" doesn't get sent as an empty string.
		const digits = payload.cpf.replace(/\D/g, '');
		if (digits) normalised.government_id = digits;
	}

	if ('cancel_previous_links' in payload)
		normalised.cancel_previous_links = payload.cancel_previous_links;

	if ('metadata' in payload && payload.metadata !== undefined) {
		normalised.metadata = payload.metadata;
	}

	return keepNulls
		? Object.fromEntries(Object.entries(normalised).filter(([, value]) => value !== undefined))
		: stripEmpty(normalised);
}
