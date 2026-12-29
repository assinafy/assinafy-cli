import { validateHeaderValue } from 'node:http';
import axios, { type AxiosRequestConfig } from 'axios';
import { ApiError, AssinafyError, NetworkError, ValidationError } from './errors.js';
import type {
	AssignmentMethod,
	AssignmentNotificationMethod,
	AssignmentVerificationMethod,
	DocumentArtifactName,
	IAssignmentApprover,
	IDocumentStatsParams,
	IHandoffPayload,
	IHiddenSignerOptions,
	IReplaceSignerPayload,
	Logger,
} from './types.js';
import { SIGNER_CAPACITIES, type SignerCapacity } from './types.js';

const DOCUMENT_ARTIFACT_NAMES: readonly DocumentArtifactName[] = [
	'original',
	'certificated',
	'certificate-page',
	'pades',
	'bundle',
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VERIFICATION_METHODS: readonly AssignmentVerificationMethod[] = [
	'Email',
	'Whatsapp',
	'DigitalCertificate',
	'IdDocumentFaceMatchBasic',
];
const NOTIFICATION_METHODS: readonly AssignmentNotificationMethod[] = ['Email', 'Whatsapp'];

/**
 * Unwrap the Assinafy API envelope `{ status, message, data }`.
 * Throws {@link ApiError} when the envelope reports a non-success status.
 */
export function handleAssinafyResponse<T>(response: unknown): T {
	const resp = response as { status?: number; data?: T; message?: string } | null | undefined;

	if (resp && typeof resp === 'object' && resp.status !== undefined && 'data' in resp) {
		if ((resp.status as number) >= 200 && (resp.status as number) < 300) {
			return resp.data as T;
		}
		throw ApiError.fromResponse(resp.status as number, resp);
	}

	return response as T;
}

/**
 * Convert an unknown thrown value into a typed SDK error.
 * Axios errors become {@link ApiError} / {@link NetworkError}; SDK errors pass through.
 */
export function toSdkError(error: unknown, fallbackMessage: string): AssinafyError {
	if (error instanceof AssinafyError) {
		return error;
	}

	if (axios.isAxiosError(error)) {
		const status = error.response?.status;
		if (status) {
			return ApiError.fromResponse(status, error.response?.data ?? null, error.response?.headers);
		}
		// Axios errors retain the complete request config, including auth headers,
		// body, and query values. Never attach the raw error as a public cause.
		return new NetworkError(`${fallbackMessage}: ${error.message}`);
	}

	if (error instanceof Error) {
		return new AssinafyError(`${fallbackMessage}: ${error.message}`, {}, { cause: error });
	}

	return new AssinafyError(fallbackMessage, { cause: error });
}

/** No-op logger used when the caller does not supply one. */
export function createNoopLogger(): Logger {
	return {
		debug: () => undefined,
		info: () => undefined,
		warn: () => undefined,
		error: () => undefined,
	};
}

/** Strip undefined values from a params record (Axios sends `undefined` as literal). */
export function cleanParams(params: Record<string, unknown>): Record<string, unknown> {
	const out: Record<string, unknown> = {};
	for (const [key, value] of Object.entries(params)) {
		if (value !== undefined && value !== null) {
			out[normalizeQueryKey(key)] = value;
		}
	}
	return out;
}

/** Strip nullish values from a JSON request body without renaming any keys. */
export function stripEmpty(body: Record<string, unknown>): Record<string, unknown> {
	const out: Record<string, unknown> = {};
	for (const [key, value] of Object.entries(body)) {
		if (value !== undefined && value !== null) {
			out[key] = value;
		}
	}
	return out;
}

/** Append a multipart file part over a copy-free view of the binary data. */
export function appendFilePart(
	form: FormData,
	data: Uint8Array,
	contentType: string,
	fileName: string,
): void {
	const view = new Uint8Array(data.buffer as ArrayBuffer, data.byteOffset, data.byteLength);
	form.append('file', new Blob([view], { type: contentType }), fileName);
}

/** Remove owner credentials from a request that is public or signer-authenticated. */
export function publicRequestConfig(config: AxiosRequestConfig = {}): AxiosRequestConfig {
	return {
		...config,
		headers: { ...config.headers, Authorization: undefined, 'X-Api-Key': undefined },
	};
}

/** Build an isolated signer-access-code request config. */
export function signerAccessConfig(
	signerAccessCode: string,
	params: Record<string, unknown> = {},
	headers: Record<string, string> = {},
): AxiosRequestConfig {
	return publicRequestConfig({
		params: cleanParams({ ...params, 'signer-access-code': signerAccessCode }),
		headers,
	});
}

/** Validate an RFC 3339 timestamp before it reaches an API request body. */
export function requireIso8601(value: string, name = 'timestamp'): string {
	const match =
		/^([0-9]{4})-([0-9]{2})-([0-9]{2})T([0-9]{2}):([0-9]{2}):([0-9]{2})(?:\.[0-9]+)?(?:Z|[+-]([0-9]{2}):([0-9]{2}))$/.exec(
			value,
		);
	if (!match) {
		throw new ValidationError(`${name} must be a valid ISO 8601 timestamp`);
	}

	const year = Number(match[1]);
	const month = Number(match[2]);
	const day = Number(match[3]);
	const hour = Number(match[4]);
	const minute = Number(match[5]);
	const second = Number(match[6]);
	const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
	const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
	const timezoneHour = match[7] === undefined ? 0 : Number(match[7]);
	const timezoneMinute = match[8] === undefined ? 0 : Number(match[8]);

	if (
		month < 1 ||
		month > 12 ||
		day < 1 ||
		day > (daysInMonth[month - 1] ?? 0) ||
		hour > 23 ||
		minute > 59 ||
		second > 59 ||
		timezoneHour > 14 ||
		(timezoneHour === 14 && timezoneMinute !== 0) ||
		timezoneMinute > 59 ||
		!Number.isFinite(Date.parse(value))
	) {
		throw new ValidationError(`${name} must be a valid ISO 8601 timestamp`);
	}
	return value;
}

/** Validate a date, offsetless UTC time, or offset-qualified expiration without rewriting it. */
export function requireExpiration(value: string, name = 'expires_at'): string {
	const timestamp = /^\d{4}-\d{2}-\d{2}$/.test(value)
		? `${value}T23:59:00Z`
		: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?$/.test(value)
			? `${value}Z`
			: value;
	requireIso8601(timestamp, name);
	return value;
}

export function validateExpiration(
	value: string | number | null | undefined,
	name = 'expires_at',
): void {
	if (typeof value === 'string' && /^\d+$/.test(value)) value = Number(value);
	if (value != null && value !== '') requireScheduledTime(value, name);
}

export function validateNullableBoolean(value: unknown, name: string): void {
	if (value != null && typeof value !== 'boolean')
		throw new ValidationError(`${name} must be a boolean or null`);
}

/** Validate absolute scheduled times; the server checks its clock and scheduling window. */
export function requireScheduledTime(value: string | number, name = 'send_at'): void {
	if (typeof value === 'number') {
		if (!Number.isSafeInteger(value))
			throw new ValidationError(`${name} must be an integer Unix time`);
	} else if (typeof value === 'string') {
		requireExpiration(value, name);
	} else {
		throw new ValidationError(`${name} must be an ISO 8601 time or integer Unix time`);
	}
}

/** Reject an invalid email before it reaches an API request body or query. */
export function requireEmail(value: string | null | undefined): string {
	if (typeof value !== 'string' || !EMAIL_RE.test(value)) {
		throw new ValidationError('Invalid email address', { email: value });
	}
	return value;
}

export function validateIds(values: string[], name: string): void {
	if (
		!Array.isArray(values) ||
		!values.length ||
		values.some((id) => typeof id !== 'string' || !id.trim()) ||
		new Set(values).size !== values.length
	)
		throw new ValidationError(`${name} must contain distinct nonblank IDs`);
}

export function validateRecipientChange(payload: IHandoffPayload | IReplaceSignerPayload): void {
	validateIds(payload?.document_ids, 'document_ids');
	const reason = payload.reason;
	if (
		typeof reason !== 'string' ||
		!reason.trim() ||
		[...reason].length > 255 ||
		/<[^>]*>/.test(reason)
	)
		throw new ValidationError('reason must contain 1–255 plain text characters');
}

export function validateOptionalBoolean(value: unknown, name: string): void {
	if (value !== undefined && typeof value !== 'boolean')
		throw new ValidationError(`${name} must be a boolean`);
}

export function validateMessage(value: string | null | undefined): void {
	if (value != null && typeof value !== 'string')
		throw new ValidationError('message must be text or null');
}

/** The count can only be hidden with the names; a certificate signer's single file shows everyone. */
export function validateHiddenSigners(
	options: IHiddenSignerOptions,
	signers: readonly { verification_method?: unknown }[] = [],
): void {
	validateNullableBoolean(options.hide_signers, 'hide_signers');
	validateNullableBoolean(options.hide_signer_count, 'hide_signer_count');
	if (options.hide_signer_count && !options.hide_signers)
		throw new ValidationError('hide_signer_count requires hide_signers');
	if (
		options.hide_signers &&
		signers.some((signer) => signer.verification_method === 'DigitalCertificate')
	)
		throw new ValidationError('hide_signers does not support DigitalCertificate signers');
}

export function validateWorkflow(
	allowHandoff?: boolean | null,
	approvers?: IAssignmentApprover[],
): void {
	validateNullableBoolean(allowHandoff, 'allow_handoff');
	if (approvers === undefined) return;
	if (!Array.isArray(approvers)) throw new ValidationError('approvers must be an array');
	if (!approvers.length) return;
	validateIds(
		approvers.map((a) => a?.id),
		'approvers',
	);
	for (const { verification_method } of approvers) {
		if (verification_method !== undefined && !NOTIFICATION_METHODS.includes(verification_method))
			throw new ValidationError('Approvers require Email or Whatsapp verification');
	}
}

/** Validate the shared verification, notification, and step fields on signer entries. */
export function validateSignerOptions(input: {
	sign_as?: unknown;
	verification_method?: unknown;
	notification_methods?: unknown;
	step?: unknown;
	embedded?: unknown;
}): void {
	if (input.sign_as != null && !SIGNER_CAPACITIES.includes(input.sign_as as SignerCapacity)) {
		throw new ValidationError('sign_as must be a published signer capacity or null');
	}
	validateOptionalBoolean(input.embedded, 'embedded');
	if (
		input.embedded === true &&
		input.verification_method !== undefined &&
		!['Email', 'Whatsapp'].includes(input.verification_method as string)
	) {
		throw new ValidationError('Embedded signing requires Email or Whatsapp verification');
	}
	if (
		input.verification_method !== undefined &&
		!VERIFICATION_METHODS.includes(input.verification_method as AssignmentVerificationMethod)
	) {
		throw new ValidationError(
			`verification_method must be one of: ${VERIFICATION_METHODS.join(', ')}`,
		);
	}
	if (
		input.notification_methods !== undefined &&
		(!Array.isArray(input.notification_methods) ||
			input.notification_methods.some(
				(method) => !NOTIFICATION_METHODS.includes(method as AssignmentNotificationMethod),
			))
	) {
		throw new ValidationError(
			`notification_methods must contain only: ${NOTIFICATION_METHODS.join(', ')}`,
		);
	}
	const notifications = (input.notification_methods ?? []) as string[];
	if (notifications.length > 1) {
		throw new ValidationError('notification_methods accepts exactly one method per signer');
	}
	const [notification] = notifications;
	if (
		notification !== undefined &&
		(input.verification_method === 'Email' || input.verification_method === 'Whatsapp') &&
		notification !== input.verification_method
	) {
		throw new ValidationError(
			`${input.verification_method} verification requires the ${input.verification_method} notification method`,
		);
	}
	if (input.step !== undefined && !Number.isInteger(input.step)) {
		throw new ValidationError('step must be an integer');
	}
}

/** A zero ceiling is meaningful: reject non-finite or negative costs before a send. */
export function validateCreditCeiling(value: number | null | undefined): void {
	if (value != null && (typeof value !== 'number' || !Number.isFinite(value) || value < 0)) {
		throw new ValidationError('max_total_credits must be a finite non-negative number');
	}
}

/** Validate the automatic email reminder cadence shared by assignments and envelopes. */
export function validateAutomaticReminder(value: unknown): void {
	if (value !== undefined && value !== null && value !== 'daily' && value !== 'weekly') {
		throw new ValidationError('reminder must be daily, weekly, or null');
	}
}

export function idempotencyHeaders(key: string | undefined): Record<string, string> | undefined {
	if (key === undefined) return undefined;
	if (typeof key !== 'string' || !key.trim()) {
		throw new ValidationError('idempotencyKey must be nonblank text');
	}
	try {
		validateHeaderValue('Idempotency-Key', key);
	} catch {
		throw new ValidationError('idempotencyKey must be a valid HTTP header value');
	}
	return { 'Idempotency-Key': key };
}

/** Shared guard for partial notification maps; the API owns future event names. */
export function validateBooleanMap(payload: unknown, allowed: readonly string[]): void {
	if (
		!payload ||
		typeof payload !== 'object' ||
		Array.isArray(payload) ||
		!Object.keys(payload).length
	) {
		throw new ValidationError('At least one notification preference is required');
	}
	for (const [key, value] of Object.entries(payload)) {
		if (!allowed.includes(key))
			throw new ValidationError(`Unknown notification preference: ${key}`);
		if (typeof value !== 'boolean') throw new ValidationError(`${key} must be a boolean`);
	}
}

/** Certificate signing completes a virtual item and cannot complete placed fields. */
export function validateDigitalCertificateMethod(
	method: AssignmentMethod,
	signers: readonly { verification_method?: unknown }[],
): void {
	if (
		method !== 'virtual' &&
		signers.some((signer) => signer.verification_method === 'DigitalCertificate')
	) {
		throw new ValidationError('DigitalCertificate signers require method: virtual', {
			code: 'digital_certificate_requires_virtual',
		});
	}
}

/** Validate the sequencing rules for assignment signers. */
export function validateSigningSteps(
	signers: readonly { verification_method?: unknown; step?: unknown }[],
): void {
	const withSteps = signers.filter((signer) => signer.step !== undefined);
	if (withSteps.length > 0) {
		if (withSteps.length !== signers.length) {
			throw new ValidationError('step must be supplied for every signer when used');
		}
		const steps = [...new Set(withSteps.map((signer) => signer.step as number))].sort(
			(a, b) => a - b,
		);
		if (steps.some((step, index) => step !== index + 1)) {
			throw new ValidationError('steps must form a contiguous sequence starting at 1');
		}
	}
	validateDigitalCertificateSteps(signers);
}

/** Enforce the documented one-digital-certificate-signer-per-step constraint. */
export function validateDigitalCertificateSteps(
	signers: readonly { verification_method?: unknown; step?: unknown }[],
): void {
	for (const signer of signers) {
		if (
			signer.verification_method === 'DigitalCertificate' &&
			signers.some((other) => other !== signer && (other.step ?? 1) === (signer.step ?? 1))
		) {
			throw new ValidationError('a DigitalCertificate signer must be alone in its signing step');
		}
	}
}

/** Validate and serialize the query shared by account/user statistics endpoints. */
export function documentStatsParams(params: IDocumentStatsParams = {}): Record<string, unknown> {
	if (params.granularity !== undefined && !['monthly', 'daily'].includes(params.granularity)) {
		throw new ValidationError('granularity must be monthly or daily');
	}
	if (params.month !== undefined && !/^\d{4}-(0[1-9]|1[0-2])$/.test(params.month)) {
		throw new ValidationError('month must use YYYY-MM format');
	}
	if (params.granularity === 'daily' && !params.month) {
		throw new ValidationError('month is required for daily statistics');
	}
	return cleanParams(params as Record<string, unknown>);
}

/** Validate an artifact before it is interpolated into a request path. */
export function requireDocumentArtifactName(value: string): DocumentArtifactName {
	if ((DOCUMENT_ARTIFACT_NAMES as readonly string[]).includes(value)) {
		return value as DocumentArtifactName;
	}
	throw new ValidationError(`artifact must be one of: ${DOCUMENT_ARTIFACT_NAMES.join(', ')}`);
}

/** Validate a signer image type before it is interpolated into a request path. */
export function requireSignerImageType(value: string): 'signature' | 'initial' {
	if (value === 'signature' || value === 'initial') return value;
	throw new ValidationError('image type must be signature or initial');
}

/** Validate a live-supported sort value before sending it to an endpoint. */
export function requireSort<T extends string>(
	value: T | undefined,
	allowed: readonly T[],
): T | undefined {
	if (value === undefined || allowed.includes(value)) return value;
	throw new ValidationError(`sort must be one of: ${allowed.join(', ')}`);
}

function normalizeQueryKey(key: string): string {
	return key === 'per_page' ? 'per-page' : key;
}

/** Strip a single trailing slash from a base URL, so paths can always join with a leading `/`. */
export function normalizeBaseUrl(raw: string): string {
	return raw.endsWith('/') ? raw.slice(0, -1) : raw;
}
