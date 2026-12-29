import { isDeepStrictEqual } from 'node:util';
import { ValidationError } from '../errors.js';
import type {
	IAssignment,
	IAssignmentListParams,
	ICollectAssignmentEntry,
	ICreateAssignmentPayload,
	ICreateAssignmentResponse,
	ICreationOptions,
	IdentityVerificationImageName,
	IEmptyResult,
	IEstimateCostResponse,
	IIdentityReviewPayload,
	IReplacementPreview,
	IReplaceSignerPayload,
	IResendCostEstimate,
	IResendEmailResponse,
	IScheduledSend,
	ISignerCapacity,
	ISignerIdentityReview,
	ISignerNotificationHistory,
	IWhatsAppNotification,
	PaginatedResult,
	SignerReference,
} from '../types.js';
import {
	cleanParams,
	idempotencyHeaders,
	requireScheduledTime,
	requireSort,
	stripEmpty,
	validateAutomaticReminder,
	validateCreditCeiling,
	validateDigitalCertificateMethod,
	validateExpiration,
	validateHiddenSigners,
	validateMessage,
	validateNullableBoolean,
	validateRecipientChange,
	validateSignerOptions,
	validateSigningSteps,
	validateWorkflow,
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
	let signers = extractSignerRefs(payload);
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
	validateExpiration(payload.expires_at);
	validateNullableBoolean(payload.require_scroll_to_end, 'require_scroll_to_end');
	validateNullableBoolean(payload.require_signature_image, 'require_signature_image');
	validateWorkflow(payload.allow_handoff, payload.approvers);
	validateMessage(payload.message);
	const method = payload.method ?? 'virtual';
	const fields =
		method === 'collect' && Array.isArray(payload.entries)
			? payload.entries.flatMap((entry) => (Array.isArray(entry?.fields) ? entry.fields : []))
			: [];
	// Estimates price each signer once, even when they own multiple fields.
	if (!signers.length) signers = [...new Set(fields.map((field) => field?.signer_id))];
	if (!signers.length) {
		throw new ValidationError('At least one signer is required', {
			signers: payload.signers ?? payload.signer_ids ?? payload.signerIds,
		});
	}
	const normalisedSigners = signers.map((ref) => normaliseSignerRef(ref, options));
	if (payload.approvers?.length) {
		const signerIds = new Set(normalisedSigners.map((s) => s.id));
		if (signerIds.has(undefined) || payload.approvers.some((a) => signerIds.has(a.id)))
			throw new ValidationError(
				'Use signer IDs distinct from approver IDs when requesting approval',
			);
	}
	validateDigitalCertificateMethod(method, normalisedSigners);
	validateHiddenSigners(payload, normalisedSigners);
	if (method === 'collect' && !fields.length && !options.allowSignersWithoutId) {
		throw new ValidationError('entries are required for collect assignments');
	}
	const contacts = options.allowSignersWithoutId
		? normalisedSigners
		: assignmentContacts(normalisedSigners, method === 'collect' ? fields : undefined);
	if (!options.skipDigitalCertificateStepValidation) validateSigningSteps(contacts);

	return Object.fromEntries(
		Object.entries({
			method,
			signers: normalisedSigners,
			allow_handoff: payload.allow_handoff,
			approvers: payload.approvers,
			message: payload.message,
			expires_at: payload.expires_at,
			copy_receiver_ids: copyReceiverIds,
			reminder: payload.reminder,
			require_scroll_to_end: payload.require_scroll_to_end,
			require_signature_image: payload.require_signature_image,
			hide_signers: payload.hide_signers,
			hide_signer_count: payload.hide_signer_count,
			entries: payload.entries,
			max_total_credits: payload.max_total_credits,
		}).filter(([, value]) => value !== undefined),
	);
}

// One invitation and one signing step per contact, even when two capacities are printed.
function assignmentContacts(
	signers: Exclude<SignerReference, string>[],
	fields?: ICollectAssignmentEntry['fields'],
) {
	const contacts = new Map<string, Exclude<SignerReference, string>>();
	const repeated = new Set<string>();
	const placements = new Map<string, Set<string | undefined>>();
	for (const field of fields ?? []) {
		if (!field?.signer_id) throw new ValidationError('Each field needs a signer_id');
		const capacities = placements.get(field.signer_id) ?? new Set<string | undefined>();
		capacities.add(field.sign_as);
		placements.set(field.signer_id, capacities);
	}
	for (const signer of signers) {
		const id = signer.id!;
		const capacities = placements.get(id);
		if (fields && !capacities) throw new ValidationError('Each listed signer must own a field');
		const key = id.trimEnd().toLowerCase();
		const first = contacts.get(key);
		if (!first) {
			contacts.set(key, signer);
			continue;
		}
		const { sign_as: a, ...original } = first;
		const { sign_as: b, ...current } = signer;
		if (repeated.has(key) || !a || !b || a === b || !isDeepStrictEqual(original, current))
			throw new ValidationError(
				'A repeated contact requires two distinct capacities and matching signing options',
			);
		repeated.add(key);
		if (capacities && (capacities.size !== 2 || !capacities.has(a) || !capacities.has(b)))
			throw new ValidationError('Assign each field to one of the two capacities and use both');
	}
	return [...contacts.values()];
}

function extractSignerRefs(payload: ICreateAssignmentPayload): SignerReference[] {
	const aliases = [payload.signers, payload.signer_ids, payload.signerIds];
	if (aliases.some((value) => value !== undefined && !Array.isArray(value)))
		throw new ValidationError('Signer lists must be arrays');
	const populatedAliases = aliases.filter((value) => value?.length);
	if (populatedAliases.length > 1) {
		throw new ValidationError('Provide only one of signers, signer_ids, or signerIds');
	}
	return populatedAliases[0] ?? [];
}

function normaliseSignerRef(
	ref: SignerReference,
	options: { allowSignersWithoutId?: boolean },
): Exclude<SignerReference, string> {
	if (typeof ref === 'string') {
		if (!ref.trim()) throw new ValidationError('Signer ID cannot be empty');
		return { id: ref };
	}
	if (!ref || typeof ref !== 'object' || Array.isArray(ref))
		throw new ValidationError('Invalid signer reference', { ref });
	const id = ref.id ?? ref.signer_id;
	if (
		!(options.allowSignersWithoutId && id === undefined) &&
		(typeof id !== 'string' || !id.trim())
	)
		throw new ValidationError('Invalid signer reference', { ref });
	validateSignerOptions(ref);
	return Object.fromEntries(
		Object.entries({
			id,
			sign_as: ref.sign_as,
			verification_method: ref.verification_method,
			notification_methods: ref.notification_methods,
			step: ref.step,
			embedded: ref.embedded,
		}).filter(([, value]) => value !== undefined),
	);
}

export class AssignmentResource extends BaseResource {
	/** Review the ordered pending documents and invitation cost before replacing a signer. */
	async previewReplacement(documentId: string, signerId: string): Promise<IReplacementPreview> {
		const did = this.requireId(documentId, 'Document ID');
		const sid = this.requireId(signerId, 'Signer ID');
		return this.call('Failed to preview signer replacement', () =>
			this.http.get(`/documents/${did}/signers/${sid}/replacement`),
		);
	}

	/** Replace a pending signer with a different existing workspace contact. */
	async replaceSigner(
		documentId: string,
		signerId: string,
		payload: IReplaceSignerPayload,
	): Promise<IEmptyResult> {
		const did = this.requireId(documentId, 'Document ID');
		const sid = this.requireId(signerId, 'Signer ID');
		validateRecipientChange(payload);
		const next = this.requireId(payload.signer_id, 'Replacement signer ID');
		if (next === sid) throw new ValidationError('Choose a different signer');
		validateCreditCeiling(payload.max_total_credits);
		return this.call('Failed to replace signer', () =>
			this.http.post(`/documents/${did}/signers/${sid}/replacement`, payload),
		);
	}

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

	/** OAuth determines the workspace when the caller omits accountId. */
	async list(
		params: IAssignmentListParams = {},
		accountId?: string,
	): Promise<PaginatedResult<IAssignment>> {
		const useTokenWorkspace =
			accountId === undefined &&
			this.defaultAccountId === undefined &&
			this.http.defaults?.headers.Authorization;
		const id = useTokenWorkspace ? undefined : this.accountId(accountId);
		if ('search' in params) throw new ValidationError('assignment search is not supported');
		requireSort(params.sort, [
			'created_at',
			'-created_at',
			'expires_at',
			'-expires_at',
			'id',
			'-id',
		]);
		return this.callList<IAssignment>('Failed to list assignments', () =>
			this.http.get('/assignments', { params: cleanParams({ ...params, accountId: id }) }),
		);
	}

	/**
	 * Create a signing assignment for a document. After a lost response, repeat the
	 * call with the same `idempotencyKey` to read the original assignment.
	 */
	async create(
		documentId: string,
		payload: ICreateAssignmentPayload,
		options: ICreationOptions = {},
	): Promise<ICreateAssignmentResponse> {
		const docId = this.requireId(documentId, 'Document ID');
		const body = buildAssignmentPayload(payload);
		const headers = idempotencyHeaders(options.idempotencyKey);
		this.logger.info('Creating assignment', {
			documentId: docId,
			signers: (body.signers as unknown[]).length,
		});
		return this.call('Failed to create assignment', () =>
			this.http.post(`/documents/${docId}/assignments`, body, { headers }),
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
		const { method, signers, entries, allow_handoff, approvers, hide_signers, hide_signer_count } =
			body;
		const estimateBody = stripEmpty({
			method,
			signers,
			entries,
			allow_handoff,
			approvers,
			hide_signers,
			hide_signer_count,
		});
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
		expiresAt: string | number | null,
	): Promise<IAssignment> {
		const docId = this.requireId(documentId, 'Document ID');
		const asgId = this.requireId(assignmentId, 'Assignment ID');
		if (expiresAt === undefined) throw new ValidationError('expiresAt is required');
		validateExpiration(expiresAt, 'expiresAt');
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
