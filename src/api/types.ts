/** Document lifecycle states emitted by the API. */
export type DocumentStatus =
	| 'uploading'
	| 'uploaded'
	| 'metadata_processing'
	| 'metadata_ready'
	| 'pending_signature'
	| 'pending_identity_review'
	| 'expired'
	| 'certificating'
	| 'certificated'
	| 'rejected_by_signer'
	| 'rejected_by_user'
	| 'failed';

/** Artifact names available for document download. */
export type DocumentArtifactName =
	'original' | 'certificated' | 'certificate-page' | 'pades' | 'bundle';

/** Assignment methods supported by the API. */
export type AssignmentMethod = 'virtual' | 'collect';

/** Verification methods accepted by assignment signer entries. */
export type AssignmentVerificationMethod =
	'Email' | 'Whatsapp' | 'DigitalCertificate' | 'IdDocumentFaceMatchBasic' | (string & {});

/** Notification methods accepted by assignment signer entries. */
export type AssignmentNotificationMethod = 'Email' | 'Whatsapp' | (string & {});

/** OAuth provider currently accepted by the Assinafy authentication API. */
export type SocialLoginProvider = 'google';

/** Minimal logger contract (compatible with console, pino, winston, etc.). */
export interface Logger {
	debug: (message: string, context?: Record<string, unknown>) => void;
	info: (message: string, context?: Record<string, unknown>) => void;
	warn: (message: string, context?: Record<string, unknown>) => void;
	error: (message: string, context?: Record<string, unknown>) => void;
}

/** Client configuration options. */
export interface AssinafyClientOptions {
	/** Assinafy API key. Preferred authentication method (sends `X-Api-Key` header). */
	apiKey?: string;
	/**
	 * OAuth access token or user JWT. Sends `Authorization: Bearer <token>`.
	 * `apiKey` takes precedence when both options are supplied.
	 */
	token?: string;
	/**
	 * Build a client without credentials for public, OAuth bootstrap, or signer-code calls.
	 */
	allowUnauthenticated?: boolean;
	/** Default account (workspace) ID applied to account-scoped endpoints. */
	accountId?: string;
	/** Override the API base URL. Defaults to https://api.assinafy.com.br/v1. */
	baseUrl?: string;
	/**
	 * Allow a plaintext `http://` base URL. Restricted to loopback hosts
	 * (`localhost`, `127.0.0.0/8`, `[::1]`) so the API key can never leave the
	 * machine in cleartext; any other host is rejected even with this enabled.
	 */
	allowInsecureHttp?: boolean;
	/**
	 * Default `whsec_` endpoint signing secret for {@link WebhookVerifier}
	 * (`client.webhookVerifier`). Each endpoint has its own secret; construct a
	 * separate verifier per endpoint when several are signed.
	 */
	webhookSecret?: string;
	/** Request timeout in milliseconds. Defaults to 30_000. */
	timeout?: number;
	/** Optional logger. Defaults to a no-op logger. */
	logger?: Logger;
}

/**
 * Payload for creating a signer.
 *
 * The official API requires only `full_name`; email and WhatsApp are optional
 * delivery channels.
 */
export interface ICreateSignerPayload {
	full_name: string;
	email?: string | null;
	whatsapp_phone_number?: string | null;
	/** PHP SDK compatibility alias for `whatsapp_phone_number`. */
	phone?: string;
	/** CPF or numeric/alphanumeric CNPJ; forwarded unchanged for server normalization. */
	government_id?: string | null;
	/** Compatibility extension for a Brazilian CPF; non-digits are stripped. */
	cpf?: string;
	/** Compatibility extension for integration-defined signer metadata. */
	metadata?: Record<string, unknown>;
}

/** Payload for updating a signer. */
export interface IUpdateSignerPayload {
	full_name?: string;
	email?: string | null;
	whatsapp_phone_number?: string | null;
	/** PHP SDK compatibility alias for `whatsapp_phone_number`. */
	phone?: string;
	/** CPF or numeric/alphanumeric CNPJ; forwarded unchanged for server normalization. */
	government_id?: string | null;
	/** Backwards-compatible alias for `government_id`. */
	cpf?: string;
	/**
	 * With a changed email or WhatsApp number, stop signing links already sent there
	 * that open without a code. Nothing is sent; resend to deliver the new link.
	 */
	cancel_previous_links?: boolean | null;
}

/** Signer object as returned by the API. */
export interface ISigner {
	language?: 'pt-BR' | 'en' | null;
	resource?: string;
	id: string;
	full_name: string;
	email: string | null;
	whatsapp_phone_number?: string | null;
	government_id?: string | null;
	cpf?: string | null;
	has_accepted_terms?: boolean;
	/** Only returned by `GET /signers/self`. */
	has_signature?: boolean;
	/** Only returned by `GET /signers/self`. */
	has_initial?: boolean;
	metadata?: Record<string, unknown>;
}

/** Signer profile returned by `GET /signers/self`. */
export interface ISignerSelf extends ISigner {
	has_signature: boolean;
	has_initial: boolean;
	is_signature_reusable: boolean;
	verification_method?: AssignmentVerificationMethod;
}

/** Identity-document provider session states. */
export type IdentityVerificationStatus =
	'Pending' | 'InReview' | 'Approved' | 'Declined' | 'Expired' | 'Abandoned';

/** Signer-facing state from `GET /signers/identity-verification`. */
export interface IIdentityVerificationState {
	can_start: boolean;
	status: IdentityVerificationStatus | null;
	/** Private capture link; preserve its fragment and never log it. */
	url: string | null;
	expires_at: string | null;
	completed_at: string | null;
}

/** Explicit signer consent required before opening a biometric provider session. */
export interface IStartIdentityVerificationPayload {
	consent: true;
}

/** Hosted session from `POST /signers/identity-verification`. */
export interface IIdentityVerificationSession {
	id: string;
	/** Private capture link; open as-is, including any fragment. */
	url: string;
	expires_at: string | null;
}

/** Evidence names available only while an identity review is open. */
export type IdentityVerificationImageName =
	'document_front' | 'document_back' | 'document_pdf' | 'face';

/** Account review of an `IdDocumentFaceMatchBasic` verification. */
export interface ISignerIdentityReview {
	id: string;
	status: IdentityVerificationStatus;
	provider?: 'AssinafyVerify';
	verification_method: 'IdDocumentFaceMatchBasic';
	reason_codes: Array<{ code: string; description: string }>;
	evidence_available: boolean;
	expected: { name: string | null; cpf: string | null } | null;
	document: { type: string | null; name: string | null; cpf: string | null } | null;
	matches: { cpf: boolean | null; name: number | null; birth_date: boolean | null } | null;
	checks: Array<{ name: string; result: string; score: number | null; reasons: string[] }>;
	images: IdentityVerificationImageName[];
	ruleset_version: string | null;
	evidence_sha256: string | null;
	reviewed_by: { id: string; name: string } | null;
	reviewed_at: string | null;
	review_note: string | null;
	completed_at: string | null;
}

/** Approval releases certification; rejection cancels the document and notifies its recipients. */
export interface IIdentityReviewPayload {
	decision: 'Approved' | 'Rejected';
	/** At most 2,000 Unicode characters; recorded privately and sent to the provider. */
	note?: string | null;
}

/** Signer data returned after accepting the platform terms. */
export interface ISignerTermsAcceptance {
	full_name: string;
	email: string | null;
	has_accepted_terms: boolean;
}

/** Email or WhatsApp OTP and the access code from the same verification message. */
export interface IVerifySignerCodePayload {
	signerAccessCode: string;
	verificationCode: string;
}

/** Web PKI operation token returned when starting an ICP-Brasil A1/A3 signature. */
export interface ICertificateStartResponse {
	token: string;
}

/** Certificate identity returned after the Web PKI operation completes. */
export interface ICertificateCompleteResponse {
	signerName: string;
}

export type ICreateSignerResponse = ISigner;

/** Pagination metadata extracted from `X-Pagination-*` response headers. */
export interface PaginationMeta {
	current_page?: number;
	last_page?: number;
	per_page?: number;
	total?: number;
}

/** Shape returned by every paginated list call in the SDK. */
export interface PaginatedResult<T> {
	data: T[];
	meta?: PaginationMeta;
}

/** Direct status body used by successful API operations without a `data` member. */
export interface IStatusResponse {
	status: number;
	message: string;
}

/** Unwrapped `data: []` returned by successful operations without result data. */
export type IEmptyResult = unknown[];

/** @deprecated use {@link PaginatedResult} — retained for existing type imports. */
export type IPaginatedResponse<T> = PaginatedResult<T>;

export type ISignerListResponse = PaginatedResult<ISigner>;

/** Capacity stated by the sender on the certificate page. */
export const SIGNER_CAPACITIES = [
	'Sign',
	'Approve',
	'Acknowledge',
	'Party',
	'Witness',
	'Intervening',
	'Receipt',
	'IssuerEndorserGuarantor',
	'IssuerEndorserGuarantorSurety',
	'Surety',
	'PartySurety',
	'JointDebtor',
	'PartyJointDebtor',
	'ContractingParty',
	'ContractedParty',
	'Landlord',
	'Tenant',
	'Buyer',
	'Seller',
	'AttorneyInFact',
	'LegalRepresentative',
	'Employer',
	'Employee',
] as const;
export type SignerCapacity = (typeof SIGNER_CAPACITIES)[number];

/** Automatic email reminder cadence accepted when creating a signing request. */
export type AutomaticReminder = 'daily' | 'weekly';

/** Signer reference accepted by the assignment endpoints. */
export type SignerReference =
	| string
	| {
			id?: string;
			signer_id?: string;
			sign_as?: SignerCapacity | null;
			verification_method?: AssignmentVerificationMethod;
			/** Empty means infer the channel from verification, with Email as the default. */
			notification_methods?: AssignmentNotificationMethod[];
			embedded?: boolean;
			/** Integer signing-order value forwarded to the assignment API. */
			step?: number;
	  };

export interface IAssignmentApprover {
	id: string;
	verification_method?: 'Email' | 'Whatsapp';
}

export interface IReplacementPreview {
	documents: Array<{ id: string; name: string | null }>;
	channels: Array<'Email' | 'Whatsapp'>;
	credits: number;
}

export interface ISignerWorkflow {
	role: 'signer' | 'approver';
	handoff: IReplacementPreview | null;
}

interface IRecipientChange {
	/** All pending document IDs in the exact order reviewed. */
	document_ids: string[];
	reason: string;
}

export interface IReplaceSignerPayload extends IRecipientChange {
	signer_id: string;
	max_total_credits?: number | null;
}

export interface IHandoffPayload extends IRecipientChange {
	full_name: string;
	email?: string;
	whatsapp_phone_number?: string;
}

/** Options shared by creations that accept an `Idempotency-Key` header. */
export interface ICreationOptions {
	/** Reuse it only to recover a lost response; the original result is returned unchanged. */
	idempotencyKey?: string;
}

/** Paid-plan privacy options; incompatible with DigitalCertificate signers. */
export interface IHiddenSignerOptions {
	/** Hide the signers from each other in messages, signer reads and certified copies. */
	hide_signers?: boolean | null;
	/** Also hide how many signers there are. Requires `hide_signers: true`. */
	hide_signer_count?: boolean | null;
}

/** Payload for creating an assignment. */
export interface ICreateAssignmentPayload extends IHiddenSignerOptions {
	allow_handoff?: boolean | null;
	approvers?: IAssignmentApprover[];
	require_scroll_to_end?: boolean | null;
	/** Refuse signatures without a stored signature image; certificate signers are exempt. */
	require_signature_image?: boolean | null;
	method?: AssignmentMethod;
	/** Reject the send if its total credit cost exceeds this ceiling. */
	max_total_credits?: number | null;
	/**
	 * List of signers. Each entry may be a signer id string, or an object with
	 * `id` / `signer_id`. For cost estimation, entries may omit the ID and
	 * specify only `verification_method` / `notification_methods`.
	 *
	 * The SDK normalises them to the docs-sanctioned `signers: [{ ... }]`
	 * shape before sending.
	 */
	signers?: SignerReference[];
	/** Legacy field still accepted by the API docs and used by the PHP SDK. */
	signer_ids?: string[];
	/** Camel-case legacy alias used by the quick-start docs. */
	signerIds?: string[];
	message?: string;
	expires_at?: string | number | null;
	copy_receiver_ids?: string[];
	/** @deprecated Use `copy_receiver_ids`; this alias is normalized before transport. */
	copy_receivers?: string[];
	reminder?: AutomaticReminder | null;
	/** Field placement entries. Required when `method` is `collect`. */
	entries?: ICollectAssignmentEntry[];
}

/**
 * A field placement rectangle on a document page. Geometry values are pixels
 * in Assinafy's 150-DPI page image, measured from the upper-left corner.
 */
export interface IDisplaySettings {
	left: number;
	top: number;
	width: number;
	height: number;
	fontSize: number;
	fontFamily?: string;
	backgroundColor?: string;
}

/** One page's field placements, used by `collect`-method assignments. */
export interface ICollectAssignmentEntry {
	page_id: string;
	fields: Array<{
		signer_id: string;
		sign_as?: SignerCapacity;
		field_id: string;
		/** Label shown on this document in place of the field definition's name. */
		field_name?: string | null;
		/** Overrides the field definition's `is_required` on this document. */
		field_required?: boolean | null;
		display_settings?: IDisplaySettings;
	}>;
}

/** Direct signing URL generated for one signer (inside `assignment.signing_urls`). */
export interface ISigningUrl {
	signer_id: string;
	url: string | null;
	embedded?: boolean;
}

/**
 * One tracked notification-delivery record, returned inside
 * `assignment.signers[].notification_history` (account-owner contexts only).
 */
export interface IAssignmentSignerNotification {
	event: string;
	status: string;
	error_code?: string | null;
	error_message?: string | null;
	sent_at?: string | null;
	failed_at?: string | null;
}

/**
 * Signer as embedded inside an assignment. Extends the base {@link ISigner}
 * with the per-assignment verification / notification / ordering fields the
 * API returns. `completed` and `notification_history` are only present in
 * account-owner contexts.
 */
export interface IAssignmentSigner extends ISigner {
	verification_method?: AssignmentVerificationMethod | null;
	notification_methods?: AssignmentNotificationMethod[] | null;
	step?: number | null;
	notified?: boolean | null;
	completed?: boolean | null;
	identity_verification_status?: IdentityVerificationStatus | null;
	notification_history?: IAssignmentSignerNotification[] | null;
}

/**
 * One item (field placement instance) inside an assignment. `signer` and
 * `field` are embedded objects whose exact shape varies by context (the API's
 * own spec leaves them generic); `display_settings` follows {@link IDisplaySettings}
 * for collect items but may be a non-object value for virtual or legacy ones.
 */
export interface IAssignmentItem {
	id: string;
	page: { id: string; number: number; height: number; width: number; download_url: string } | null;
	signer: (Partial<ISigner> & Record<string, unknown>) | null;
	/** Per-document overrides of the field definition, when set. */
	field_name?: string | null;
	field_required?: boolean | null;
	field: (Partial<IFieldDefinition> & Record<string, unknown>) | null;
	display_settings: unknown;
	value: unknown;
	completed: boolean;
}

/** Signer summary entry inside `assignment.summary.signers` (account-owner contexts). */
export interface IAssignmentSummarySigner extends ISigner {
	completed: boolean;
}

/** Assignment object as returned by the API. */
export interface IAssignment {
	/** Present only when the signers are hidden from each other. */
	hide_signers?: true;
	/** Present only when the number of signers is hidden too. */
	hide_signer_count?: true;
	/** Resource type (`assignment`); present in single-resource responses. */
	resource?: string;
	id: string;
	/** The document may have been deleted. */
	document_id?: string | null;
	created_at?: string;
	sender_email?: string | null;
	/** `virtual` or `collect`. Documented as `null` for some `collect` responses. */
	method: AssignmentMethod | null;
	/** ISO 8601 timestamp, or `null` when the assignment does not expire. */
	expires_at?: string | null;
	expiration?: string;
	message?: string | null;
	signers: IAssignmentSigner[];
	/** Request payloads use signer IDs; responses may expand them to objects. */
	copy_receivers?: Array<string | Record<string, unknown>>;
	items?: IAssignmentItem[];
	summary?: {
		signer_count: number;
		completed_count: number;
		signers: IAssignmentSummarySigner[];
	};
	signing_urls?: ISigningUrl[];
}

export type ICreateAssignmentResponse = IAssignment;

export interface IResendEmailResponse {
	is_sent?: boolean;
	document_id?: string;
	signer_id?: string;
}

/** One line item in a cost-estimation `breakdown`. */
export interface IEstimateCostBreakdownItem {
	code: string;
	name: string;
	cost: number;
	quantity: number;
	unit_cost: number;
}

/**
 * Cost-estimation response shared by the assignment `estimate-cost` and the
 * template `documents/estimate-cost` endpoints (identical shape per the docs).
 */
export interface IEstimateCostResponse {
	documents: number;
	credits: number;
	needs_extra_document: boolean;
	extra_document_cost: number;
	total_credits: number;
	breakdown: IEstimateCostBreakdownItem[];
	document_balance: number | null;
	credit_balance: number | null;
	has_sufficient_resources: boolean;
	blocking_reason: 'PendingPayment' | 'InsufficientDocuments' | 'InsufficientCredits' | null;
	message: string | null;
}

/** Cost-estimation response for resending a single signer notification. */
export type IResendCostEstimate =
	| IEstimateCostResponse
	| {
			total: number;
			breakdown: Pick<IEstimateCostBreakdownItem, 'code' | 'name' | 'cost'>[];
			/** Null when the workspace has unlimited credits. */
			credit_balance: number | null;
			has_sufficient_credits: boolean;
	  };

/** Webhook payload envelope. */
export interface IWebhookPayload {
	id?: number;
	event?: string;
	type?: string;
	message?: string | null;
	payload?: Record<string, unknown> | null;
	origin?: Record<string, unknown> | null;
	subject?: Record<string, unknown>;
	object?: Record<string, unknown>;
	account_id?: string;
	data?: {
		document_uuid?: string;
		document_id?: string;
		[key: string]: unknown;
	};
	[key: string]: unknown;
}

/** Known webhook event names. */
export type WebhookEventType =
	| 'document_uploaded'
	| 'document_metadata_ready'
	| 'document_prepared'
	| 'assignment_created'
	| 'document_ready'
	| 'signature_requested'
	| 'signer_created'
	| 'signer_email_verified'
	| 'signer_whatsapp_verified'
	| 'signer_identity_verified'
	| 'signer_identity_verification_failed'
	| 'signer_identity_review_required'
	| 'signer_identity_review_approved'
	| 'signer_identity_review_rejected'
	| 'signer_data_confirmed'
	| 'signer_viewed_document'
	| 'signer_signed_document'
	| 'signer_rejected_document'
	| 'user_rejected_document'
	| 'document_processing_failed'
	| 'template_created'
	| 'template_processed'
	| 'template_processing_failed'
	| 'signature_reminder_sent'
	| 'signature_request_delivery_failed'
	| 'signature_request_delivered'
	| 'signature_request_opened'
	| 'document_approved'
	| 'approval_rejected'
	| 'signer_handoff'
	| 'signer_replaced'
	| 'document_expiring'
	| 'document_expired'
	| 'document_contract_updated'
	| 'document_contract_renewal_notice'
	| 'document_contract_expiring'
	| 'document_contract_expired'
	| 'document_contract_renewed'
	| 'document_contract_terminated'
	| 'document_contract_amended'
	| 'document_contract_amendment_updated';

/** Rendered document-page metadata returned by document and template endpoints. */
export interface IDocumentPage {
	id: string;
	number: number;
	height: number;
	width: number;
	download_url: string;
}

/** Artifact URLs embedded in document responses. */
export interface IDocumentArtifacts {
	original: string;
	certificated?: string;
	'certificate-page'?: string;
	pades?: string;
	bundle?: string;
	thumbnail?: string;
}

/**
 * Document listing item (paginated).
 *
 * The list endpoint auto-expands `assignment` and `pages`, so live list items
 * carry the full document shape — `artifacts`, `pages`, `assignment`,
 * `signing_url`, `decline_reason` and `declined_by` are all present. They are
 * optional here because the exact set can vary by document status.
 */
export interface IDocumentListItem {
	/** Only requested by documents.search with expand: 'awaiting_certification'. */
	awaiting_certification?: boolean;
	/** Only on a signer's own document listings. */
	is_readable?: boolean;
	team_id?: string | null;
	resource?: string;
	id: string;
	name: string;
	status: DocumentStatus;
	account_id?: string;
	template_id?: string | null;
	/** Tags attached to the document (inline `{ id, name, color }` shape). */
	tags?: IInlineTag[];
	/** Downloadable artifact URLs (`original` always present once processed). */
	artifacts?: IDocumentArtifacts;
	/** Rendered page metadata (auto-expanded by the list endpoint). */
	pages?: IDocumentPage[];
	/** Embedded assignment (auto-expanded); `null` before signatures are requested. */
	assignment?: IAssignment | null;
	/** Direct signing URL when an assignment is active. */
	signing_url?: string | null;
	/** Public certificate verification details; null before certification or on older certificates. */
	verification_code?: string | null;
	verification_url?: string | null;
	decline_reason?: string | null;
	declined_by?: ISigner | string | null;
	created_at: string;
	updated_at?: string;
	is_closed?: boolean;
}

export const DOCUMENT_RETENTION_PERIODS = ['P3M', 'P6M', 'P12M', 'P24M', 'P60M'] as const;

export interface IDocumentRetentionSetting {
	/** null disables future hiding. Already hidden documents remain scheduled for erasure. */
	period: (typeof DOCUMENT_RETENTION_PERIODS)[number] | null;
}

export interface IDocumentRetention {
	/** Announced hiding date, 30 days before scheduled erasure. */
	deletes_on: string | null;
	kept: boolean;
}

export interface IHiddenDocument {
	id: string;
	name: string | null;
	hidden_on: string;
	erases_on: string;
}

export type IDocumentListResponse = PaginatedResult<IDocumentListItem>;

/** Query parameters accepted by `documents.list`. */
export interface IDocumentListParams extends IPaginationParams {
	envelope_id?: string;
	/** Filter by document status; separate several with commas to match any. */
	status?: DocumentStatus | string;
	/** Filter by signature method (`virtual` or `collect`). */
	method?: AssignmentMethod;
	/** Comma-separated list of tag IDs (AND semantics). */
	tags?: string;
	search?: string;
	sort?: 'name' | '-name' | 'updated_at' | '-updated_at';
}

/** Query parameters accepted by the lightweight document search endpoint. */
export interface IDocumentSearchParams extends IDocumentListParams {
	expand?: 'awaiting_certification';
}

/** Document upload response. */
export interface IDocumentUploadResponse {
	team_id?: string | null;
	resource?: string;
	id: string;
	account_id: string;
	template_id: string | null;
	name: string;
	status: DocumentStatus;
	/** Absent immediately after upload; present once a signature request is active. */
	assignment?: IAssignment | null;
	/** Direct signing URL; present once the document has been processed. */
	signing_url?: string | null;
	verification_code?: string | null;
	verification_url?: string | null;
	artifacts: IDocumentArtifacts;
	pages: IDocumentPage[];
	/** Tags attached to the document (inline `{ id, name, color }` shape). */
	tags?: IInlineTag[];
	created_at: string;
	updated_at: string;
	is_closed: boolean;
	decline_reason: string | null;
	declined_by: ISigner | null;
}

/** Detailed document response. */
export interface IDocumentDetailsResponse {
	team_id?: string | null;
	resource?: string;
	envelope_id?: string | null;
	envelope?: { id: string; name: string } | null;
	/** Owner detail only; absence means unknown, not false. */
	has_contract?: boolean;
	id: string;
	account_id: string;
	template_id?: string | null;
	name: string;
	status: DocumentStatus;
	assignment: IAssignment | null;
	download_url?: string;
	download_final_url?: string;
	signing_url?: string;
	verification_code?: string | null;
	verification_url?: string | null;
	artifacts?: IDocumentArtifacts;
	/** Omitted by the signer-side `GET /signers/{id}/document` endpoint. */
	pages?: IDocumentPage[];
	/** Tags attached to the document (inline `{ id, name, color }` shape). */
	tags?: IInlineTag[];
	created_at: string;
	updated_at: string;
	is_closed: boolean;
	decline_reason?: string | null;
	declined_by?: ISigner | null;
	activities?: Array<IDocumentActivity>;
}

export interface IDocumentActivity {
	id: number;
	event: string;
	message: string;
	/** Event-specific payload snapshot. Object for most events, occasionally `[]`. */
	payload?: Record<string, unknown> | unknown[] | null;
	/** Request origin (`ip` / `user-agent`) when available; `null` for system events. */
	origin: { ip?: string | null; 'user-agent'?: string } | string | null;
	created_at: string;
}

/** Progress summary returned by `documents.getSigningProgress`. */
export interface ISigningProgress {
	signed: number;
	total: number;
	percentage: number;
	pending: number;
}

/** Pagination keys shared by current list endpoints. */
export interface IPaginationParams {
	page?: number;
	per_page?: number;
	'per-page'?: number;
}

/** Document activity log pagination; newest first by default. */
export interface IDocumentActivityListParams extends IPaginationParams {
	sort?: 'id' | '-id' | 'event' | '-event';
}

/**
 * @deprecated Use the endpoint-specific list parameter type. Retained for
 * source compatibility with existing integrations.
 */
export interface IListParams extends IPaginationParams {
	search?: string;
	sort?: string;
	[key: string]: string | number | boolean | undefined;
}

/** Assignment list sorting defaults to creation time, oldest first. */
export interface IAssignmentListParams extends IPaginationParams {
	sort?: 'created_at' | '-created_at' | 'expires_at' | '-expires_at' | 'id' | '-id';
}

/** Template filters accept comma-separated statuses and tag IDs. */
export interface ITemplateListParams extends IPaginationParams {
	/** Include each template's `default_document_tags`. */
	expand?: 'default_document_tags';
	status?: string;
	tags?: string;
	search?: string;
	sort?: 'name' | '-name' | 'updated_at' | '-updated_at';
}

/** Signer filters; ordered by full name by default. */
export interface ISignerListParams extends IPaginationParams {
	search?: string;
	sort?: 'full_name' | '-full_name' | 'updated_at' | '-updated_at';
}

/** Signer document filters; `tags` applies only with owner credentials. */
export interface ISignerDocumentListParams extends Omit<IDocumentListParams, 'sort'> {
	/** Published keys are `name` and `updated_at`, with `-` for descending. */
	sort?: string;
}

/** Workspace creation payload. */
export interface ICreateWorkspacePayload {
	name: string;
	notification_sender_type?: NotificationSenderType;
	/** Six-digit hex color without `#`. */
	primary_color?: string | null;
	/** Six-digit hex color without `#`. */
	secondary_color?: string | null;
}

/** Stored logo returned after an upload. */
export interface IAccountLogo {
	mime_type: string;
	version: number;
	updated_at: string;
}

export interface IUpdateWorkspacePayload {
	require_mfa?: boolean;
	name?: string;
	notification_sender_type?: NotificationSenderType;
	/** Six-digit hex color without `#`; null clears it. */
	primary_color?: string | null;
	/** Six-digit hex color without `#`; null clears it. */
	secondary_color?: string | null;
}

export interface IWorkspaceResponse {
	require_mfa?: boolean;
	resource?: string;
	id: string;
	name: string;
	primary_color?: string | null;
	secondary_color?: string | null;
	notification_sender_type?: NotificationSenderType;
	roles?: string[];
	is_delete_allowed?: boolean;
	/** Present on workspace details; additional plan limits may be added. */
	limits?: { webhook_endpoints: number; [key: string]: unknown };
	signing_features?: {
		DigitalCertificate: boolean;
		VerificationIdDocumentFaceMatchBasic: boolean;
		WhatsappNotification: boolean;
		/** @deprecated Retained for older responses; current responses omit this feature. */
		VerificationBypass?: boolean;
		Embed: boolean;
		Teams?: boolean;
	};
	created_at: string;
}

export interface IWorkspaceListItem extends IWorkspaceResponse {
	is_delete_allowed: boolean;
	roles: string[];
}

export type IWorkspaceListResponse = PaginatedResult<IWorkspaceListItem>;

export type NotificationSenderType = 'User' | 'Account';

/** Branding details returned by `GET /accounts/{accountId}/theme`. */
export interface IAccountTheme {
	account_name: string;
	primary_color: string;
	secondary_color: string | null;
	logo: string | null;
}

export interface IAccountUsage {
	type?: 'plan' | 'custom_contract';
	features?: Array<{ id: string; code: string; name: string }>;
	plan: string | null;
	documents_renewal_date: string | null;
	balances: {
		documents: IAccountBalance;
		credits: IAccountBalance;
	};
}

export interface IAccountBalance {
	balance: number | null;
	limit: number | null;
	spent: number;
}

export interface ICreateTeamPayload {
	name: string;
	/** Null means `team`. */
	visibility?: 'team' | 'sender' | null;
}
export interface ITeam {
	id: string;
	name: string;
	visibility: 'team' | 'sender';
	member_ids: string[];
	created_at: string;
	updated_at: string;
}
export interface ITeamCredentialReach {
	user_id?: string;
	api_key: boolean;
	oauth_grants: Array<{ id: string; client: string | null; workspace_wide: boolean }>;
}
export interface IUpdateTeamCredentialsPayload {
	api_key?: boolean;
	oauth_grants?: Record<string, boolean>;
}

export interface IAccountIdentity {
	id: string | null;
	name: string | null;
	taxpayer_id: string | null;
	phone_number: string | null;
	email: string | null;
	municipal_inscription: string | null;
	state_inscription: string | null;
	company: string | null;
	address: Record<
		'line1' | 'line2' | 'house_number' | 'neighborhood' | 'city' | 'state' | 'postal_code',
		string | null
	>;
	created_at: string | null;
	updated_at: string | null;
}
export type IUpdateAccountIdentityPayload = Partial<
	Record<Exclude<keyof IAccountIdentity, 'id' | 'address' | 'created_at' | 'updated_at'>, string>
> & {
	address?: Partial<Record<keyof IAccountIdentity['address'], string>>;
};

export interface IEmbedOrigin {
	id: string;
	origin: string;
	created_at: string;
}

/** Private, single-use iframe URL, valid for five minutes. */
export interface IEmbedSession {
	url: string;
	expires_at: string;
}

/** Returned to the embed page only, never to the integration's frontend. */
export interface IEmbedSessionExchange {
	signer_access_code: string;
	signer_id: string;
	document_id: string;
	verification_method: AssignmentVerificationMethod;
	embed_origins: string[];
}

export const PUSH_PREFERENCE_CODES = [
	'SignerViewed',
	'SignerSigned',
	'DocumentCompleted',
	'SignerDeclined',
	'DocumentAboutToExpire',
	'DocumentExpired',
	'SignerIdentityReviewRequired',
	'SignerWhatsappFailed',
] as const;
export type IPushPreferences = Record<(typeof PUSH_PREFERENCE_CODES)[number], boolean>;

export type INotificationPolicyEvents = Record<(typeof WORKSPACE_EMAIL_CODES)[number], boolean> &
	IPushPreferences;
export interface INotificationPolicy {
	editable: boolean;
	owners_receive_all: boolean;
	events: INotificationPolicyEvents;
}
export interface IUpdateNotificationPolicyPayload {
	owners_receive_all?: boolean;
	events?: Partial<INotificationPolicyEvents>;
}

export interface ICertifiedCopyState {
	available: boolean;
	notification_method: 'Email' | 'Whatsapp' | null;
	resends_left: number | null;
}
export interface ICertifiedCopyResponse extends ICertifiedCopyState {
	notification_method: 'Email' | 'Whatsapp';
	sent_to: string;
}

/** Signer-authenticated document reads omit owner-only assignment fields. */
export interface ISignerDocumentDetailsResponse
	extends Omit<IDocumentDetailsResponse, 'assignment'> {
	assignment?: Omit<IAssignment, 'signers' | 'signing_urls' | 'copy_receivers' | 'summary'> | null;
}

/** Closed signer codes expose only the document identity and signer/copy state. */
export interface ISigningDocument extends Partial<ISignerDocumentDetailsResponse> {
	require_scroll_to_end?: boolean;
	id: string;
	name: string;
	status: DocumentStatus;
	current_signer: Partial<ISigner> & {
		id: string;
		verification_method: AssignmentVerificationMethod;
		notification_methods: AssignmentNotificationMethod[] | null;
		completed: boolean;
	};
	is_signer_access_closed: boolean;
	certified_copy: ICertifiedCopyState;
}

/** Query parameters shared by account and user document statistics. */
export interface IDocumentStatsParams {
	granularity?: 'monthly' | 'daily';
	/** Required in `YYYY-MM` form when `granularity` is `daily`. */
	month?: string;
}

/** One period in an account/user document-funnel statistics response. */
export interface IDocumentStatsRow {
	period: string;
	documents_uploaded: number;
	documents_sent: number;
	signature_requests: number;
	/** Requests notified by email; multi-channel requests count in each notification channel. */
	signature_requests_notification_email: number;
	/** Requests notified by WhatsApp; multi-channel requests count in each notification channel. */
	signature_requests_notification_whatsapp: number;
	/** @deprecated Retained for older responses; current statistics omit this counter. */
	signature_requests_notification_bypass?: number;
	/** Requests verified with an email token. */
	signature_requests_verification_email: number;
	/** Requests verified with a WhatsApp token. */
	signature_requests_verification_whatsapp: number;
	/** @deprecated Retained for older responses; current statistics omit this counter. */
	signature_requests_verification_bypass?: number;
	/** Requests signed with the signer's ICP-Brasil digital certificate. */
	signature_requests_verification_digital_certificate: number;
	signature_requests_viewed: number;
	signature_requests_completed: number;
	documents_certified: number;
}

/** Options for uploading a workspace logo. */
export interface IUploadAccountLogoOptions {
	fileName?: string;
	contentType?: string;
}

/** Webhook subscription payload. */
export interface IWebhookRegisterPayload {
	url: string;
	email: string;
	events?: WebhookEventType[] | string[];
	is_active?: boolean;
}

export interface IWebhookSubscription {
	id?: string;
	/** Documented as `string|null` — `null` when no endpoint URL is configured. */
	url: string | null;
	/** Documented as `string|null` — `null` when no contact email is configured. */
	email: string | null;
	events: string[];
	is_active: boolean;
	/** Delivery pause after consecutive failures, separate from is_active. */
	is_held?: boolean;
	/** Unix seconds, or null while deliveries run. */
	held_since?: number | null;
	created_at?: string | null;
	updated_at?: string | null;
}

/** A webhook endpoint (`/accounts/{accountId}/webhooks/endpoints`). */
export interface IWebhookEndpoint {
	resource?: string;
	id: string;
	name: string | null;
	url: string;
	email: string;
	events: string[];
	is_active: boolean;
	is_held?: boolean;
	/** Unix seconds, or null while deliveries run. */
	held_since?: number | null;
	/** `true` when deliveries carry a Standard Webhooks `webhook-signature` header. */
	signing_enabled: boolean;
	created_at: string;
	updated_at: string;
}

/** Endpoint creation or signing enablement includes its generated signing secret once. */
export interface IWebhookEndpointCreateResponse extends IWebhookEndpoint {
	/** Save securely; OAuth applications can rotate but cannot read an existing secret. */
	secret?: string;
}

/** Updating an endpoint includes secret only when this request turns signing on. */
export type IWebhookEndpointUpdateResponse = IWebhookEndpointCreateResponse;

/** `POST /accounts/{accountId}/webhooks/endpoints` body. */
export interface IWebhookEndpointCreatePayload {
	url: string;
	email: string;
	/** Defaults to the SDK's standard event set when omitted. */
	events?: WebhookEventType[] | string[];
	name?: string;
	/** Server default: `true`. */
	is_active?: boolean;
	/** Server default: `false`. */
	signing_enabled?: boolean;
}

/** `PUT /accounts/{accountId}/webhooks/endpoints/{endpointId}` body; only sent fields change. */
export type IWebhookEndpointUpdatePayload = Partial<IWebhookEndpointCreatePayload>;

/** Endpoint signing secret, prefixed `whsec_`. */
export interface IWebhookEndpointSecret {
	secret: string;
	previous_secret_expires_at?: string | null;
}

export interface IWebhookEventTypeInfo {
	id: WebhookEventType | string;
	description: string;
}

export interface IWebhookDispatch {
	resource?: string;
	id: string;
	event: WebhookEventType | string;
	activity_id: number;
	/** Endpoint that received this delivery. */
	endpoint_id?: string | null;
	endpoint: string | null;
	payload: IWebhookPayload | Record<string, unknown> | null;
	delivered: boolean;
	/** Stable across attempts of the same event to this endpoint. */
	webhook_id?: string | null;
	attempt?: number | null;
	kind?: 'scheduled' | 'probe' | 'manual';
	will_retry?: boolean;
	duration_ms?: number | null;
	http_status: number | null;
	response_body: string | null;
	error: string | null;
	/** ISO 8601 timestamp, not a Unix epoch number. */
	created_at: string;
	/** ISO 8601 timestamp, not a Unix epoch number. */
	updated_at?: string;
}

export interface IWebhookDispatchListParams extends IPaginationParams {
	/** Only deliveries to this webhook endpoint. */
	endpoint_id?: string;
	event?: WebhookEventType | string;
	delivered?: boolean | 'true' | 'false';
	from?: number;
	to?: number;
	sort?: 'created_at' | '-created_at' | 'delivered' | '-delivered';
}

/** Shape of the high-level `uploadAndRequestSignatures` helper result. */
export interface IUploadAndRequestSignaturesResult {
	document: IDocumentUploadResponse;
	assignment: IAssignment;
	signer_ids: string[];
}

/** Input for a signer in `uploadAndRequestSignatures`. */
export interface IUploadAndRequestSignaturesSigner {
	sign_as?: SignerCapacity | null;
	embedded?: boolean;
	name: string;
	email?: string;
	whatsapp_phone_number?: string;
	/** PHP SDK compatibility alias for `whatsapp_phone_number`. */
	phone?: string;
	/** CPF or numeric/alphanumeric CNPJ; existing email matches are reused without updating it. */
	government_id?: string;
	/** Compatibility extension for a Brazilian CPF; non-digits are stripped. */
	cpf?: string;
	/** Compatibility extension for integration-defined signer metadata. */
	metadata?: Record<string, unknown>;
	verification_method?: AssignmentVerificationMethod;
	notification_methods?: AssignmentNotificationMethod[];
	/** Integer signing-order value forwarded to the assignment signer reference. */
	step?: number;
}

/** Template role definition. */
export interface ITemplateRole {
	id: string;
	name: string;
	assignment_type?: string;
	created_at?: string;
	updated_at?: string;
	[key: string]: unknown;
}

/** One template field placement returned inside a template page. */
export interface ITemplateField {
	id: string;
	field_id: string;
	role_id: string;
	label: string;
	display_settings: IDisplaySettings | unknown[] | null;
	created_at: string;
	updated_at: string;
}

/** One rendered page and its editor/signer field placements. */
export interface ITemplatePage extends IDocumentPage {
	fields: ITemplateField[];
}

/** Template list item (paginated). */
export interface ITemplateListItem {
	team_id?: string | null;
	resource?: string;
	id: string;
	name: string;
	document_name?: string | null;
	message?: string | null;
	status: string;
	account_id?: string;
	pages?: ITemplatePage[];
	roles?: ITemplateRole[];
	/** Tags attached to the template itself (inline `{ id, name }` shape). */
	tags?: IInlineTag[];
	/** Tags auto-applied to documents created from this template. */
	default_document_tags?: IInlineTag[];
	created_at: string;
	updated_at?: string;
}

export type ITemplateListResponse = PaginatedResult<ITemplateListItem>;

/** Full template details, including any platform-specific extension fields. */
export interface ITemplateDetailsResponse extends ITemplateListItem {
	[key: string]: unknown;
}

/**
 * Signer or copy-receiver entry for creating a document from a template.
 * Supply an existing `id` or an `email`; `id` takes precedence when both are set.
 */
export interface ITemplateSigner {
	sign_as?: SignerCapacity | null;
	embedded?: boolean;
	role_id: string;
	id?: string;
	/** Reuse this workspace's email match, or create a signer with name and optional WhatsApp. */
	email?: string;
	name?: string;
	whatsapp_phone_number?: string;
	verification_method?: AssignmentVerificationMethod;
	notification_methods?: AssignmentNotificationMethod[];
	/**
	 * Positive signing order. Signer roles use a contiguous sequence from 1;
	 * copy receivers ignore it. The API validates these role-dependent rules.
	 */
	step?: number;
}

/** Signer entry accepted by the template cost-estimation endpoint. */
export interface ITemplateCostSigner {
	sign_as?: SignerCapacity | null;
	role_id: string;
	verification_method?: AssignmentVerificationMethod;
	notification_methods?: AssignmentNotificationMethod[];
	/** Compatibility extension retained for integrations that already send a signer ID. */
	id?: string;
	/** Compatibility extension retained for integrations that already send a signing step. */
	step?: number;
}

/** One editor field value baked into a generated document. */
export interface ITemplateEditorField {
	field_id: string;
	value: string;
}

/** Options for creating a document from a template. */
export interface ICreateDocumentFromTemplateOptions extends IHiddenSignerOptions, ICreationOptions {
	team_id?: string | null;
	max_total_credits?: number | null;
	/** Refuse signatures without a stored signature image; certificate signers are exempt. */
	require_signature_image?: boolean | null;
	name?: string | null;
	message?: string | null;
	expires_at?: string | number | null;
	editor_fields?: ITemplateEditorField[];
	/**
	 * Tag names to attach to the new document. Names that don't exist yet are
	 * auto-created; the template's default-document-tags are always merged in.
	 */
	tags?: string[];
}

/**
 * Item returned by `GET /documents/statuses`.
 *
 * The API uses `code` (the status name); we mirror that field. `description`
 * is documented in the table but is not currently present in the JSON payload.
 */
export interface IDocumentStatusInfo {
	code: DocumentStatus | string;
	deletable: boolean;
	description?: string;
}

/**
 * Response from `GET /documents/{signatureHash}/verify` . Always a `200`: an unknown/unsigned hash comes back with
 * `is_valid: false`, every other field `null` (except `hash`/`verified_at`),
 * and `message` explaining why.
 */
export interface IDocumentVerifyResponse {
	hash: string;
	id: string | null;
	/** Agreement code printed on the document certificate. */
	agreement_code?: string | null;
	status: DocumentStatus | string | null;
	page_count: string | null;
	signer_count: string | null;
	completed_count: number | null;
	completed_at: string | null;
	/** First document_ready timestamp, if recorded. */
	certificated_at?: string | null;
	/** A retained hash can still verify after file erasure. */
	erased_at?: string | null;
	verified_at: string;
	is_valid: boolean;
	/** Explains invalid hashes or a verified document erased under retention. */
	message: string;
}

/** Item returned by `GET /public/documents/{id}`. */
export interface IPublicDocumentInfo {
	resource?: string;
	id: string;
	account_id: string;
	template_id: string | null;
	name: string;
	status: DocumentStatus | string;
	artifacts: IDocumentArtifacts;
	is_closed: boolean;
	signing_url: string | null;
	verification_code?: string | null;
	verification_url?: string | null;
	decline_reason: string | null;
	declined_by: ISigner | null;
	tags: IInlineTag[];
	assignment: IAssignment | null;
	pages: IDocumentPage[];
	created_at: string;
	updated_at: string;
	/** Compatibility fields returned by older deployments. */
	page_count?: string | number;
	created_by?: string;
}

/** Channel accepted by the `send-token` endpoint. Only `email` is supported. */
export type SendTokenChannel = 'email';

/** `data` of `PUT /public/documents/{id}/send-token`. */
export interface ISendTokenResponse {
	/** Compact document; `page_count` can arrive as a numeric string. */
	document: {
		resource: 'document';
		id: string;
		name: string;
		page_count: number | string;
		created_by: string;
	};
	channel: SendTokenChannel;
	/** The signer email the token was sent to. */
	recipient: string;
}

/** Authentication: login response (also returned by social login). */
export interface IAuthUser {
	is_password_set?: boolean;
	is_mfa_enabled?: boolean;
	language?: 'pt-BR' | 'en' | null;
	id: string;
	name: string;
	email: string;
	telephone?: string | null;
	government_id?: string | null;
	is_email_verified?: boolean;
	has_accepted_terms?: boolean;
	created_at?: string;
	to_be_deleted_at?: string | null;
}

export interface IAuthAccount extends IWorkspaceResponse {
	roles: string[];
	is_delete_allowed: boolean;
	created_at: string;
}

export interface ILoginResponse {
	access_token: string;
	user: IAuthUser;
	accounts: IAuthAccount[];
	/**
	 * Two-factor challenge returned by `POST /login` when the user has a
	 * confirmed method. Complete it with `auth.verifyMfa` within 5 minutes.
	 */
	mfa_token?: string;
}

/** Login requires a second factor instead of returning an authenticated session. */
export interface IMfaChallengeResponse {
	mfa_required?: true;
	mfa_token: string;
	access_token?: never;
	user?: never;
	accounts?: never;
}

/** `POST /authentication/mfa/verify` body. */
export interface IMfaVerifyPayload {
	mfa_token: string;
	/** 6-digit authenticator code or a recovery code such as `ABCD-EFGH-JKMN`. */
	code: string;
}

/** An enrolled two-factor method. */
export interface IMfaMethod {
	id: string;
	type: 'Totp' | (string & {});
	label: string | null;
	created_at?: string;
	confirmed_at: string | null;
	last_used_at: string | null;
}

/** `GET /users/self/mfa` response. */
export interface IMfaStatus {
	methods: IMfaMethod[];
	recovery_codes_remaining: number;
}

/** `POST /users/self/mfa/totp` response; `secret` is returned only once. */
export interface ITotpEnrollment {
	id: string;
	secret: string;
	provisioning_uri: string;
}

/** `PUT /users/self/mfa/totp/confirm` body. */
export interface ITotpConfirmPayload {
	id: string;
	/** Live code from the device being enrolled. */
	code: string;
	/** Re-authentication, required only when replacing a confirmed method. */
	password?: string;
	/** Alternative re-authentication: a code from the current device or a recovery code. */
	reauth_code?: string;
}

/** Re-authentication proof: the current password, or a live/recovery `code`. */
export interface IMfaReauthPayload {
	password?: string;
	code?: string;
}

/** One-time recovery codes. */
export interface IMfaRecoveryCodes {
	recovery_codes: string[];
}

/**
 * `GET /users/self` is documented as a direct user, while some responses use
 * the login-style `{ user, accounts }` object. Preserve either shape.
 */
export type IUserSelfResponse = IAuthUser | { user: IAuthUser; accounts: IAuthAccount[] };

export const WORKSPACE_EMAIL_CODES = [
	'DocumentCompleted',
	'SignerDeclined',
	'DocumentCancelled',
	'DocumentAboutToExpire',
	'DocumentExpired',
	'DocumentExpirationReset',
	'DocumentProcessingFailed',
	'TemplateProcessingFailed',
	'SignerWhatsappFailed',
	'SignerEmailFailed',
	'ContractRenewalNotice',
	'ContractExpiring',
	'ContractExpired',
	'ContractRenewed',
] as const;

export const NOTIFICATION_PREFERENCE_CODES = [
	...WORKSPACE_EMAIL_CODES,
	'PlanLimitNear',
	'PlanLimitReached',
] as const;
export type NotificationPreferenceCode = (typeof NOTIFICATION_PREFERENCE_CODES)[number];
export type INotificationPreferences = Record<NotificationPreferenceCode, boolean>;
export type IUpdateNotificationPreferencesPayload = Partial<INotificationPreferences>;

/** Authentication: API key payload. */
export interface IApiKeyResponse {
	api_key: string | null;
}

/** Authentication: masked API key returned by `GET /users/api-keys` (or null when never generated). */
export type IMaskedApiKeyResponse = IApiKeyResponse | null;

/** Field definition object. */
export interface IFieldDefinition {
	choices?: string[];
	display?: 'menu' | 'radio';
	resource?: string;
	id: string;
	name: string;
	type: string;
	regex?: string | null;
	is_pre_defined?: boolean;
	is_active: boolean;
	is_required?: boolean;
	is_standard?: boolean;
	is_read_only?: boolean;
	is_visible?: boolean;
}

/** Payload for creating a field definition. */
export interface ICreateFieldPayload {
	choices?: string[];
	display?: 'menu' | 'radio' | null;
	type: string;
	name: string;
	/** Validation regex; `null` or omitted for none. */
	regex?: string | null;
	is_required?: boolean;
	is_active?: boolean;
}

/** Payload for updating a field definition. */
export type IUpdateFieldPayload = Partial<ICreateFieldPayload>;

/** Field type description returned by `GET /field-types`. */
export interface IFieldType {
	type: string;
	name: string;
}

/** Single result returned by `POST /accounts/{id}/fields/{id}/validate`. */
export interface IFieldValidationResult {
	type?: string;
	field_id?: string;
	success: boolean;
	error_message: string;
}

/** Payload entry for `POST /accounts/{id}/fields/validate-multiple`. */
export interface IFieldValidateMultipleEntry {
	field_id: string;
	value: unknown;
}

/** Item returned by `GET /documents/{id}/assignments/{id}/whatsapp-notifications`. */
export interface IWhatsAppNotification {
	/** ISO 8601 timestamp; numeric values are retained for older deployments. */
	sent_at: string | number;
	header: string;
	body: string;
	buttons: Array<{ text: string; url?: string }>;
	phone_number: string;
	signer_id: string;
}

/** Body entry for the signer-side `POST /documents/{id}/assignments/{id}` sign endpoint. */
export interface ISignFieldEntry {
	itemId: string;
	fieldId: string;
	pageId: string;
	value: string;
}

/**
 * Workspace tag object. Tag names are unique per workspace (case-insensitive)
 * and `color` is an optional 6-char hex string (without the leading `#`).
 */
export interface ITag {
	in_use?: boolean;
	documents_count?: number;
	templates_count?: number;
	default_for_templates_count?: number;
	resource?: string;
	id: string;
	name: string;
	color: string | null;
	created_at: string;
	updated_at: string;
}

/** Inline tag shape embedded inside documents/templates (`{ id, name, color? }`). */
export interface IInlineTag {
	id: string;
	name: string;
	color?: string | null;
}

/** Workspace tag filters; request further pages until one is empty. */
export interface ITagListParams extends IPaginationParams {
	search?: string;
	sort?: 'name' | '-name' | 'created_at' | '-created_at' | 'updated_at' | '-updated_at';
	/** Comma-separated counts: in_use, documents_count, templates_count, default_for_templates_count. */
	expand?: string;
}

/** Payload for `POST /accounts/{id}/tags`. */
export interface ICreateTagPayload {
	name: string;
	/** 6-char hex color, with or without a leading `#`. Omit/`null` for none. */
	color?: string | null;
}

/** Payload for `PUT /accounts/{id}/tags/{id}`. Omit a field to leave it unchanged. */
export interface IUpdateTagPayload {
	name?: string;
	/** Pass `null` to clear the color; omit to leave unchanged. */
	color?: string | null;
}

/** Confirmation returned after detaching a tag from a document. */
export interface IDetachTagResponse {
	detached: boolean;
}

/** Confirmation returned after deleting a tag. */
export interface IDeleteTagResponse {
	deleted: boolean;
}

/** RFC 9728 metadata served at the API origin (outside `/v1`). */
export interface IOAuthProtectedResource {
	resource: string;
	authorization_servers: string[];
	scopes_supported: string[];
	bearer_methods_supported: string[];
}

/** RFC 8414 metadata served by the authorization server. */
export interface IOAuthAuthorizationServer {
	issuer: string;
	authorization_endpoint: string;
	token_endpoint: string;
	revocation_endpoint?: string;
	userinfo_endpoint?: string;
	jwks_uri?: string;
	response_types_supported: string[];
	scopes_supported?: string[];
	grant_types_supported?: string[];
	code_challenge_methods_supported?: string[];
	token_endpoint_auth_methods_supported?: string[];
	authorization_response_iss_parameter_supported?: boolean;
	client_id_metadata_document_supported?: boolean;
	[key: string]: unknown;
}

/** Input to `oauth.authorize`; redirectUri must exactly match an HTTPS registered URI. */
export interface IOAuthAuthorizationOptions {
	clientId: string;
	redirectUri: string;
	scopes: string[];
}

/** Store server-side per user connection attempt; consume once when handling the callback. */
export interface IOAuthAuthorizationRequest {
	authorization_url: string;
	code_verifier: string;
	state: string;
	issuer: string;
	client_id: string;
	redirect_uri: string;
	resource: string;
	/** Generated when requesting openid. Validate it when verifying the ID token. */
	nonce?: string;
}

/** Form fields for `POST /oauth/token`. PKCE is mandatory for all code exchanges. */
export type IOAuthTokenPayload = {
	client_id: string;
	/** Confidential applications only; public applications omit this field. */
	client_secret?: string;
	resource?: string;
} & (
	| { grant_type: 'authorization_code'; code: string; redirect_uri: string; code_verifier: string }
	| { grant_type: 'refresh_token'; refresh_token: string }
	| {
			/** RFC 8693; Assinafy internal-service confidential clients only (others get `invalid_client`). */
			grant_type: 'urn:ietf:params:oauth:grant-type:token-exchange';
			client_secret: string;
			/** Required for this grant: this API's own resource identifier. */
			resource: string;
			subject_token: string;
			subject_token_type: 'urn:ietf:params:oauth:token-type:access_token';
			requested_token_type?: 'urn:ietf:params:oauth:token-type:access_token';
	  }
);

/** Flat OAuth response. Persist rotated tokens atomically before making further requests. */
export interface IOAuthTokenResponse {
	access_token: string;
	token_type: string;
	expires_in: number;
	/** Granted access-token scopes. Never lists `offline_access`; check `refresh_token` instead. */
	scope: string;
	/**
	 * Present only with offline_access consent; always a new value after a refresh-grant `token()`.
	 * Reusing the old token revokes the connection.
	 */
	refresh_token?: string | null;
	/** Present only with openid. Must be verified by an OIDC library before use as identity. */
	id_token?: string | null;
	/** Present only for the token-exchange grant. */
	issued_token_type?: string;
}

/** Form fields for `POST /oauth/revoke`; failed client authentication still returns 401. */
export interface IOAuthRevokePayload {
	token: string;
	client_id: string;
	client_secret?: string;
	token_type_hint?: 'access_token' | 'refresh_token';
}

/** Flat `GET /oauth/userinfo` claims. Additional claims depend on consented scopes. */
export interface IOAuthUserInfo {
	sub: string;
	name?: string | null;
	email?: string | null;
	email_verified?: boolean | null;
}

/** A queued assignment or envelope. */
export interface IScheduledSend {
	resource?: string;
	id: string;
	type: 'assignment' | 'envelope';
	document_ids: string[];
	status: 'pending' | 'processing' | 'sent' | 'cancelled' | 'failed';
	send_at: string;
	/** Next attempt for a pending send postponed by the daily email limit. */
	next_attempt_at?: string | null;
	assignment_id: string | null;
	envelope_id: string | null;
	failure_reason: string | null;
	created_at: string;
	processed_at: string | null;
}

export interface IScheduledSendListParams extends IPaginationParams {
	document_id?: string;
}

export interface ISignerCapacity {
	signer_id: string;
	sign_as: SignerCapacity;
}

/** Delivery/open timestamps are hints, not proof that a person read the message. */
export interface ISignerNotificationHistory {
	signer_id: string;
	notification_history: Array<
		IAssignmentSignerNotification & {
			delivered_at: string | null;
			opened_at: string | null;
		}
	>;
}
