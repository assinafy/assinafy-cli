import { ValidationError } from '../errors.js';
import type {
	IAssignment,
	IAssignmentListParams,
	ICreateAssignmentPayload,
	ICreateAssignmentResponse,
	IdentityVerificationImageName,
	IEstimateCostResponse,
	IIdentityReviewPayload,
	IResendCostEstimate,
	IResendEmailResponse,
	IScheduledSend,
	ISignerCapacity,
	ISignerIdentityReview,
	ISignerNotificationHistory,
	IWhatsAppNotification,
	PaginatedResult,
	SignerCapacity,
	SignerReference,
} from '../types.js';
import {
	cleanParams,
	requireExpiration,
	requireScheduledTime,
	requireSort,
	validateAutomaticReminder,
	validateCreditCeiling,
	validateDigitalCertificateMethod,
	validateSignerOptions,
	validateSigningSteps,
} from '../utils.js';
import { BaseResource } from './base.js';

/**
 * Normalise an assignment payload into the shape the API expects:
 * `signers: [{ id }]` plus optional docs-level fields.
 */
export function buildAssignmentPayload(
	payload: ICreateAssignmentPayload,
	options: {
		allowSignersWithoutId?: boolean;
		skipDigitalCertificateStepValidation?: boolean;
	} = {},
): Record<string, unknown> {
	if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
		throw new ValidationError('Assignment payload must be an object');
	}
	if (
		payload.method !== undefined &&
		payload.method !== 'virtual' &&
		payload.method !== 'collect'
	) {
		throw new ValidationError('method must be virtual or collect');
	}
	const signers = extractSignerRefs(payload);
	validateCreditCeiling(payload.max_total_credits);
	validateAutomaticReminder(payload.reminder);
	if (payload.copy_receiver_ids !== undefined && payload.copy_receivers !== undefined) {
		throw new ValidationError('Provide only one of copy_receiver_ids or copy_receivers');
	}
	const copyReceiverIds = payload.copy_receiver_ids ?? payload.copy_receivers;
	if (
		copyReceiverIds !== undefined &&
		(!Array.isArray(copyReceiverIds) ||
			copyReceiverIds.some((id) => typeof id !== 'string' || !id.trim()))
	) {
		throw new ValidationError('copy_receiver_ids must contain nonblank IDs');
	}
	if (payload.expires_at != null) requireScheduledTime(payload.expires_at, 'expires_at');
	// The docs mark `signers` "Required for virtual" only, but the API prices per signer in both
	// modes and answers a signer-less body with
	// 400 "Pelo menos um signatários precisa ser informado." A collect estimate needs them too.
	if (signers.length === 0) {
		throw new ValidationError('At least one signer is required', {
			signers: payload.signers ?? payload.signer_ids ?? payload.signerIds,
		});
	}
	const method = payload.method ?? 'virtual';
	const normalisedSigners = signers.map((ref) => normaliseSignerRef(ref, options));
	validateDigitalCertificateMethod(method, normalisedSigners);
	if (method === 'collect' && !Array.isArray(payload.entries)) {
		throw new ValidationError('entries are required for collect assignments');
	}
	if (!options.skipDigitalCertificateStepValidation) {
		validateSigningSteps(normalisedSigners);
	}

	return Object.fromEntries(
		Object.entries({
			method,
			signers: normalisedSigners,
			message: payload.message,
			expires_at: payload.expires_at,
			copy_receiver_ids: copyReceiverIds,
			reminder: payload.reminder,
			entries: payload.entries,
			max_total_credits: payload.max_total_credits,
		}).filter(([, value]) => value !== undefined),
	);
}

function extractSignerRefs(payload: ICreateAssignmentPayload): SignerReference[] {
	const populatedAliases = [payload.signers, payload.signer_ids, payload.signerIds].filter(
		(value) => Array.isArray(value) && value.length > 0,
	);
	if (populatedAliases.length > 1) {
		throw new ValidationError('Provide only one of signers, signer_ids, or signerIds');
	}
	if (Array.isArray(payload.signers) && payload.signers.length > 0) {
		return payload.signers;
	}

	const legacy = payload.signer_ids ?? payload.signerIds;
	return Array.isArray(legacy) ? legacy : [];
}

function normaliseSignerRef(
	ref: SignerReference,
	options: { allowSignersWithoutId?: boolean },
): {
	id?: string;
	sign_as?: SignerCapacity | null;
	verification_method?: string;
	notification_methods?: string[];
	step?: number;
	embedded?: boolean;
} {
	if (typeof ref === 'string') {
		if (!ref.trim()) throw new ValidationError('Signer ID cannot be empty');
		return { id: ref };
	}
	if (ref && typeof ref === 'object') {
		const input = ref as {
			id?: string;
			signer_id?: string;
			sign_as?: SignerCapacity | null;
			verification_method?: string;
			notification_methods?: string[];
			step?: number;
			embedded?: boolean;
		};
		const id = input.id ?? input.signer_id;
		validateSignerOptions(input);
		const normalised = Object.fromEntries(
			Object.entries({
				id,
				sign_as: input.sign_as,
				verification_method: input.verification_method,
				notification_methods: input.notification_methods,
				step: input.step,
				embedded: input.embedded,
			}).filter(([, value]) => value !== undefined),
		);

		if (typeof id === 'string' && id.trim().length > 0) {
			return normalised as {
				id: string;
				verification_method?: string;
				notification_methods?: string[];
			};
		}

		if (options.allowSignersWithoutId && Object.keys(normalised).length > 0) {
			return normalised as { verification_method?: string; notification_methods?: string[] };
		}

		if (options.allowSignersWithoutId && Object.keys(normalised).length === 0) {
			return {};
		}
	}
	throw new ValidationError('Invalid signer reference', { ref: ref as unknown });
}

export class AssignmentResource extends BaseResource {
	/** Keep a request for later; no invitation or charge until the server sends it. */
	async schedule(
		documentId: string,
		payload: ICreateAssignmentPayload & { send_at: string | number },
	): Promise<IScheduledSend> {
		const id = this.requireId(documentId, 'Document ID');
		requireScheduledTime(payload?.send_at);
		const body = { ...buildAssignmentPayload(payload), send_at: payload.send_at };
		return this.call('Failed to schedule assignment', () =>
			this.http.post(`/documents/${id}/scheduled-sends`, body),
		);
	}

	async signerCapacities(documentId: string): Promise<ISignerCapacity[]> {
		const id = this.requireId(documentId, 'Document ID');
		return this.call('Failed to fetch signer capacities', () =>
			this.http.get(`/documents/${id}/signer-capacities`),
		);
	}

	async notificationHistory(documentId: string): Promise<ISignerNotificationHistory[]> {
		const id = this.requireId(documentId, 'Document ID');
		return this.call('Failed to fetch notification history', () =>
			this.http.get(`/documents/${id}/notification-history`),
		);
	}

	/** Fetch an account review and available evidence for a signer's identity verification. */
	async getIdentityVerification(
		documentId: string,
		assignmentId: string,
		signerId: string,
	): Promise<ISignerIdentityReview> {
		const docId = this.requireId(documentId, 'Document ID');
		const asgId = this.requireId(assignmentId, 'Assignment ID');
		const sid = this.requireId(signerId, 'Signer ID');
		return this.call('Failed to fetch signer identity review', () =>
			this.http.get(
				`/documents/${docId}/assignments/${asgId}/signers/${sid}/identity-verification`,
			),
		);
	}

	/** Download JPEG/PNG evidence or the document PDF, available only while the review is open. */
	async downloadIdentityVerificationImage(
		documentId: string,
		assignmentId: string,
		signerId: string,
		name: IdentityVerificationImageName,
	): Promise<Buffer> {
		const docId = this.requireId(documentId, 'Document ID');
		const asgId = this.requireId(assignmentId, 'Assignment ID');
		const sid = this.requireId(signerId, 'Signer ID');
		if (!['document_front', 'document_back', 'document_pdf', 'face'].includes(name)) {
			throw new ValidationError('Unknown identity verification image name');
		}
		return this.callBinary('Failed to download identity review image', () =>
			this.http.get<ArrayBuffer>(
				`/documents/${docId}/assignments/${asgId}/signers/${sid}/identity-verification/images/${name}`,
				{ responseType: 'arraybuffer' },
			),
		);
	}

	/** Approve certification or reject/cancel the document; the optional note is private to reviewers. */
	async reviewIdentityVerification(
		documentId: string,
		assignmentId: string,
		signerId: string,
		payload: IIdentityReviewPayload,
	): Promise<ISignerIdentityReview> {
		const docId = this.requireId(documentId, 'Document ID');
		const asgId = this.requireId(assignmentId, 'Assignment ID');
		const sid = this.requireId(signerId, 'Signer ID');
		if (!payload || !['Approved', 'Rejected'].includes(payload.decision)) {
			throw new ValidationError('decision must be Approved or Rejected');
		}
		if (
			payload.note != null &&
			(typeof payload.note !== 'string' || [...payload.note].length > 2000)
		) {
			throw new ValidationError('note must contain at most 2000 characters');
		}
		return this.call('Failed to decide signer identity review', () =>
			this.http.post(
				`/documents/${docId}/assignments/${asgId}/signers/${sid}/identity-verification/review`,
				{ decision: payload.decision, note: payload.note },
			),
		);
	}

	/**
	 * List assignments across the account (`GET /assignments`).
	 *
	 * The endpoint is account-scoped via a required `accountId` query parameter
	 * (note the camelCase — it differs from the path style used elsewhere).
	 * Supports `page` / `per-page`; `created_at` sorting is live-verified.
	 */
	async list(
		params: IAssignmentListParams = {},
		accountId?: string,
	): Promise<PaginatedResult<IAssignment>> {
		const id = this.accountId(accountId);
		if ('search' in params) throw new ValidationError('assignment search is not supported');
		requireSort(params.sort, ['created_at', '-created_at']);
		return this.callList<IAssignment>('Failed to list assignments', () =>
			this.http.get('/assignments', { params: cleanParams({ ...params, accountId: id }) }),
		);
	}

	/** Create a signing assignment for a document. */
	async create(
		documentId: string,
		payload: ICreateAssignmentPayload,
	): Promise<ICreateAssignmentResponse> {
		const docId = this.requireId(documentId, 'Document ID');
		// buildAssignmentPayload normalises (and validates non-empty) the signer
		// list; reuse its output for the count instead of extracting twice.
		const body = buildAssignmentPayload(payload);
		this.logger.info('Creating assignment', {
			documentId: docId,
			signers: (body.signers as unknown[]).length,
		});
		return this.call('Failed to create assignment', () =>
			this.http.post(`/documents/${docId}/assignments`, body),
		);
	}

	/** Estimate the cost (in credits) of creating the assignment. */
	async estimateCost(
		documentId: string,
		payload: ICreateAssignmentPayload,
	): Promise<IEstimateCostResponse> {
		const docId = this.requireId(documentId, 'Document ID');
		const body = buildAssignmentPayload(payload, {
			allowSignersWithoutId: true,
			skipDigitalCertificateStepValidation: true,
		});
		const estimateBody = Object.fromEntries(
			Object.entries({ method: body.method, signers: body.signers, entries: body.entries }).filter(
				([, value]) => value !== undefined,
			),
		);
		return this.call('Failed to estimate assignment cost', () =>
			this.http.post(`/documents/${docId}/assignments/estimate-cost`, estimateBody),
		);
	}

	/**
	 * Update the expiration date of an existing assignment.
	 * Accepts an ISO 8601 timestamp, a UTC date/time without an offset, a date
	 * (23:59 UTC), or `null` to clear the expiration.
	 */
	async resetExpiration(
		documentId: string,
		assignmentId: string,
		expiresAt: string | null,
	): Promise<IAssignment> {
		const docId = this.requireId(documentId, 'Document ID');
		const asgId = this.requireId(assignmentId, 'Assignment ID');
		if (expiresAt !== null) requireExpiration(expiresAt, 'expiresAt');
		// `null` is meaningful here ("no expiration"), so don't strip it.
		return this.call('Failed to update assignment expiration', () =>
			this.http.put(`/documents/${docId}/assignments/${asgId}/reset-expiration`, {
				expires_at: expiresAt,
			}),
		);
	}

	/** Resend the signing notification to a single signer. */
	async resendNotification(
		documentId: string,
		assignmentId: string,
		signerId: string,
	): Promise<IResendEmailResponse> {
		const docId = this.requireId(documentId, 'Document ID');
		const asgId = this.requireId(assignmentId, 'Assignment ID');
		const sid = this.requireId(signerId, 'Signer ID');
		return this.call('Failed to resend signer notification', () =>
			this.http.put(`/documents/${docId}/assignments/${asgId}/signers/${sid}/resend`),
		);
	}

	/** Estimate the cost of resending a signer notification. */
	async estimateResendCost(
		documentId: string,
		assignmentId: string,
		signerId: string,
	): Promise<IResendCostEstimate> {
		const docId = this.requireId(documentId, 'Document ID');
		const asgId = this.requireId(assignmentId, 'Assignment ID');
		const sid = this.requireId(signerId, 'Signer ID');
		return this.call('Failed to estimate resend cost', () =>
			this.http.post(
				`/documents/${docId}/assignments/${asgId}/signers/${sid}/estimate-resend-cost`,
			),
		);
	}

	/**
	 * `GET /documents/{documentId}/assignments/{assignmentId}/whatsapp-notifications`
	 * — list every WhatsApp notification rendered + sent for an assignment.
	 */
	async listWhatsAppNotifications(
		documentId: string,
		assignmentId: string,
	): Promise<IWhatsAppNotification[]> {
		const docId = this.requireId(documentId, 'Document ID');
		const asgId = this.requireId(assignmentId, 'Assignment ID');
		return this.call('Failed to list WhatsApp notifications', () =>
			this.http.get(`/documents/${docId}/assignments/${asgId}/whatsapp-notifications`),
		);
	}
}
