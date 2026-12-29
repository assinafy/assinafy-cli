import { ValidationError } from '../errors.js';
import type {
	ICreateFieldPayload,
	ICreationOptions,
	IEmptyResult,
	IFieldDefinition,
	IFieldType,
	IFieldValidateMultipleEntry,
	IFieldValidationResult,
	IUpdateFieldPayload,
} from '../types.js';
import { cleanParams, idempotencyHeaders, signerAccessConfig } from '../utils.js';
import { BaseResource } from './base.js';

// The certificate renders choices in Windows-1252, including its printable 0x80–0x9F mappings.
const PRINTABLE_CHOICE = /^[ -~\u00a0-\u00ff€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ]+$/u;
const MARKUP = /[<>]|&(?:#(?:\d+|x[\da-f]+)|[a-z][a-z\d]+);/i;

function validateChoices(payload: IUpdateFieldPayload, creating = false) {
	const { choices, display } = payload;
	if (payload.type !== undefined && payload.type !== 'choice') return;
	if (display != null && display !== 'menu' && display !== 'radio')
		throw new ValidationError('display must be menu, radio or null');
	if (choices === undefined && !(creating && payload.type === 'choice')) return;
	if (
		!Array.isArray(choices) ||
		choices.length < 2 ||
		choices.length > 20 ||
		new Set(choices).size !== choices.length ||
		choices.some(
			(value) =>
				typeof value !== 'string' ||
				!value ||
				value.trim() !== value ||
				[...value].length > 100 ||
				!PRINTABLE_CHOICE.test(value) ||
				MARKUP.test(value),
		)
	)
		throw new ValidationError(
			'choices must contain 2–20 distinct Windows-1252 labels of 1–100 characters without markup',
		);
}

export class FieldsResource extends BaseResource {
	/** Create a field definition. */
	async create(
		payload: ICreateFieldPayload,
		accountId?: string,
		options: ICreationOptions = {},
	): Promise<IFieldDefinition> {
		const headers = idempotencyHeaders(options.idempotencyKey);
		validateChoices(payload, true);
		if (!payload.type) throw new ValidationError('field type is required');
		if (!payload.name) throw new ValidationError('field name is required');
		const id = this.accountId(accountId);
		return this.call('Failed to create field definition', () =>
			this.http.post(`/accounts/${id}/fields`, payload, { headers }),
		);
	}

	/**
	 * List field definitions for the workspace.
	 *
	 * @param params.include_inactive  return inactive fields too
	 * @param params.include_standard  also return `signature`, `initial`, `signatureDate`
	 */
	async list(
		params: { include_inactive?: boolean; include_standard?: boolean } = {},
		accountId?: string,
	): Promise<IFieldDefinition[]> {
		const id = this.accountId(accountId);
		return this.call('Failed to list field definitions', () =>
			this.http.get(`/accounts/${id}/fields`, {
				params: cleanParams(params as Record<string, unknown>),
			}),
		);
	}

	/** Get a single field definition by ID. */
	async get(fieldId: string, accountId?: string): Promise<IFieldDefinition> {
		const id = this.accountId(accountId);
		const fid = this.requireId(fieldId, 'Field ID');
		return this.call('Failed to fetch field definition', () =>
			this.http.get(`/accounts/${id}/fields/${fid}`),
		);
	}

	/** Update a field definition. */
	async update(
		fieldId: string,
		payload: IUpdateFieldPayload,
		accountId?: string,
	): Promise<IFieldDefinition> {
		const id = this.accountId(accountId);
		const fid = this.requireId(fieldId, 'Field ID');
		validateChoices(payload);
		return this.call('Failed to update field definition', () =>
			this.http.put(`/accounts/${id}/fields/${fid}`, payload),
		);
	}

	/** Delete a field definition. Fails if the field has been used. */
	async delete(fieldId: string, accountId?: string): Promise<IEmptyResult> {
		const id = this.accountId(accountId);
		const fid = this.requireId(fieldId, 'Field ID');
		return this.call('Failed to delete field definition', () =>
			this.http.delete(`/accounts/${id}/fields/${fid}`),
		);
	}

	/**
	 * Validate a single value against a field definition.
	 *
	 * Pass `signerAccessCode` for signer-side validation (the typical use case);
	 * omit it when the caller is authenticated via API key.
	 */
	async validate(
		fieldId: string,
		value: unknown,
		options: { signerAccessCode?: string; accountId?: string } = {},
	): Promise<IFieldValidationResult> {
		const id = this.accountId(options.accountId);
		const fid = this.requireId(fieldId, 'Field ID');
		if (value === undefined) throw new ValidationError('value is required');
		return this.call('Failed to validate field value', () =>
			this.http.post(
				`/accounts/${id}/fields/${fid}/validate`,
				{ value },
				validationConfig(options.signerAccessCode),
			),
		);
	}

	/** Validate multiple values at once. */
	async validateMultiple(
		entries: IFieldValidateMultipleEntry[],
		options: { signerAccessCode?: string; accountId?: string } = {},
	): Promise<IFieldValidationResult[]> {
		if (!Array.isArray(entries) || entries.length === 0) {
			throw new ValidationError('entries must be a non-empty array');
		}
		if (
			entries.some(
				(entry) =>
					!entry ||
					typeof entry !== 'object' ||
					typeof entry.field_id !== 'string' ||
					!entry.field_id ||
					entry.value === undefined,
			)
		) {
			throw new ValidationError('each entry must contain field_id and value');
		}
		const id = this.accountId(options.accountId);
		return this.call('Failed to validate field values', () =>
			this.http.post(
				`/accounts/${id}/fields/validate-multiple`,
				entries,
				validationConfig(options.signerAccessCode),
			),
		);
	}

	/** List the platform's supported field types. */
	async listTypes(): Promise<IFieldType[]> {
		return this.call('Failed to list field types', () => this.http.get('/field-types'));
	}
}

function validationConfig(signerAccessCode?: string) {
	if (signerAccessCode === undefined) return undefined;
	if (typeof signerAccessCode !== 'string' || !signerAccessCode.trim()) {
		throw new ValidationError('signerAccessCode is required when supplied');
	}
	return signerAccessConfig(signerAccessCode);
}
