import axios, { type AxiosInstance } from 'axios';
import { PartialWorkflowError, ValidationError } from './errors.js';
import { AssignmentResource } from './resources/assignments.js';
import { AuthenticationResource } from './resources/authentication.js';
import { ContractResource } from './resources/contracts.js';
import {
	DocumentResource,
	type DocumentUploadSource,
	type IDocumentUploadOptions,
} from './resources/documents.js';
import { EmbedResource } from './resources/embed.js';
import { EnvelopeResource } from './resources/envelopes.js';
import { FieldsResource } from './resources/fields.js';
import { OAuthResource } from './resources/oauth.js';
import { ScheduledSendResource } from './resources/scheduled-sends.js';
import { SignerDocumentsResource } from './resources/signer-documents.js';
import { SignerResource, validateCreateSignerPayload } from './resources/signers.js';
import { TagResource } from './resources/tags.js';
import { TeamResource } from './resources/teams.js';
import { TemplateResource } from './resources/templates.js';
import { UsersResource } from './resources/users.js';
import { WebhookResource } from './resources/webhooks.js';
import { WorkspaceResource } from './resources/workspaces.js';
import { WebhookVerifier } from './support/webhook-verifier.js';
import type {
	AssinafyClientOptions,
	AutomaticReminder,
	ICreateAssignmentPayload,
	ICreateSignerPayload,
	IUploadAndRequestSignaturesResult,
	IUploadAndRequestSignaturesSigner,
	Logger,
	SignerReference,
} from './types.js';
import {
	createNoopLogger,
	normalizeBaseUrl,
	validateAutomaticReminder,
	validateCreditCeiling,
	validateExpiration,
	validateHiddenSigners,
	validateMessage,
	validateNullableBoolean,
	validateSignerOptions,
	validateSigningSteps,
	validateWorkflow,
} from './utils.js';

/** Flexible input accepted by {@link AssinafyClient.fromConfig} (snake_case or camelCase). */
export interface ClientConfigInput {
	api_key?: string;
	apiKey?: string;
	token?: string;
	access_token?: string;
	accessToken?: string;
	account_id?: string;
	accountId?: string;
	base_url?: string;
	baseUrl?: string;
	webhook_secret?: string;
	webhookSecret?: string;
	timeout?: number;
	logger?: Logger;
	allow_unauthenticated?: boolean;
	allowUnauthenticated?: boolean;
	allow_insecure_http?: boolean;
	allowInsecureHttp?: boolean;
}

const DEFAULT_BASE_URL = 'https://api.assinafy.com.br/v1';

/** Hosts that never leave the machine, so plaintext HTTP cannot expose a key. */
function isLoopbackHost(hostname: string): boolean {
	return (
		hostname === 'localhost' ||
		hostname === '[::1]' ||
		/^127(?:\.(?:25[0-5]|2[0-4]\d|1?\d?\d)){3}$/.test(hostname)
	);
}

/**
 * Primary entry point for the Assinafy API.
 *
 * @example
 * ```ts
 * const client = new AssinafyClient({
 *   apiKey: process.env.ASSINAFY_API_KEY!,
 *   accountId: process.env.ASSINAFY_ACCOUNT_ID!,
 *   webhookSecret: process.env.ASSINAFY_WEBHOOK_SECRET,
 * });
 *
 * const document = await client.documents.upload({ filePath: './contract.pdf' });
 * ```
 */
export class AssinafyClient {
	private readonly axiosInstance: AxiosInstance;
	private readonly defaultAccountId: string | undefined;
	private readonly logger: Logger;
	private readonly webhookSecret: string | undefined;

	public readonly documents: DocumentResource;
	public readonly contracts: ContractResource;
	public readonly signers: SignerResource;
	public readonly workspaces: WorkspaceResource;
	public readonly scheduledSends: ScheduledSendResource;
	public readonly assignments: AssignmentResource;
	public readonly webhooks: WebhookResource;
	public readonly templates: TemplateResource;
	public readonly teams: TeamResource;
	public readonly tags: TagResource;
	public readonly auth: AuthenticationResource;
	public readonly oauth: OAuthResource;
	public readonly fields: FieldsResource;
	public readonly envelopes: EnvelopeResource;
	public readonly embed: EmbedResource;
	public readonly users: UsersResource;
	public readonly signerDocuments: SignerDocumentsResource;
	public readonly webhookVerifier: WebhookVerifier;

	constructor(options: AssinafyClientOptions) {
		if (!options.apiKey && !options.token && !options.allowUnauthenticated) {
			throw new ValidationError(
				'An API key (options.apiKey) or access token (options.token) is required.',
			);
		}
		if (
			options.timeout !== undefined &&
			(!Number.isFinite(options.timeout) || options.timeout <= 0)
		) {
			throw new ValidationError('timeout must be a finite positive number');
		}

		this.defaultAccountId = options.accountId;
		this.logger = options.logger ?? createNoopLogger();
		this.webhookSecret = options.webhookSecret;

		const baseURL = normalizeBaseUrl(options.baseUrl ?? DEFAULT_BASE_URL);
		let parsedBaseUrl: URL;
		try {
			parsedBaseUrl = new URL(baseURL);
		} catch {
			throw new ValidationError('baseUrl must be an absolute HTTP(S) URL');
		}
		if (parsedBaseUrl.protocol !== 'https:') {
			if (parsedBaseUrl.protocol !== 'http:' || !options.allowInsecureHttp) {
				throw new ValidationError(
					'baseUrl must use HTTPS; set allowInsecureHttp only for a loopback development server',
				);
			}
			// The escape hatch exists for a dev server on this machine. Allowing an
			// arbitrary host would put the API key on the wire in cleartext, so the
			// flag alone is not enough — the host has to be loopback.
			if (!isLoopbackHost(parsedBaseUrl.hostname)) {
				throw new ValidationError(
					'allowInsecureHttp only permits a loopback baseUrl (localhost, 127.0.0.0/8, or ::1)',
				);
			}
		}
		if (parsedBaseUrl.username || parsedBaseUrl.password) {
			throw new ValidationError('baseUrl must not contain embedded credentials');
		}
		if (parsedBaseUrl.search || parsedBaseUrl.hash) {
			throw new ValidationError('baseUrl must not contain a query string or fragment');
		}
		const headers: Record<string, string> = {
			'Content-Type': 'application/json',
			Accept: 'application/json',
			'User-Agent': 'assinafy-cli',
		};
		if (options.apiKey) {
			headers['X-Api-Key'] = options.apiKey;
		} else if (options.token) {
			headers.Authorization = `Bearer ${options.token}`;
		}

		this.axiosInstance = axios.create({
			baseURL,
			timeout: options.timeout ?? 30_000,
			headers,
			maxRedirects: 0,
		});

		this.documents = new DocumentResource(this.axiosInstance, this.defaultAccountId, this.logger);
		this.contracts = new ContractResource(this.axiosInstance, this.defaultAccountId, this.logger);
		this.signers = new SignerResource(this.axiosInstance, this.defaultAccountId, this.logger);
		this.workspaces = new WorkspaceResource(this.axiosInstance, undefined, this.logger);
		this.assignments = new AssignmentResource(
			this.axiosInstance,
			this.defaultAccountId,
			this.logger,
		);
		this.scheduledSends = new ScheduledSendResource(
			this.axiosInstance,
			this.defaultAccountId,
			this.logger,
		);
		this.webhooks = new WebhookResource(this.axiosInstance, this.defaultAccountId, this.logger);
		this.templates = new TemplateResource(this.axiosInstance, this.defaultAccountId, this.logger);
		this.teams = new TeamResource(this.axiosInstance, this.defaultAccountId, this.logger);
		this.tags = new TagResource(this.axiosInstance, this.defaultAccountId, this.logger);
		this.auth = new AuthenticationResource(this.axiosInstance, undefined, this.logger);
		this.oauth = new OAuthResource(this.axiosInstance, undefined, this.logger);
		this.fields = new FieldsResource(this.axiosInstance, this.defaultAccountId, this.logger);
		this.envelopes = new EnvelopeResource(this.axiosInstance, this.defaultAccountId, this.logger);
		this.embed = new EmbedResource(this.axiosInstance, this.defaultAccountId, this.logger);
		this.users = new UsersResource(this.axiosInstance, undefined, this.logger);
		this.signerDocuments = new SignerDocumentsResource(
			this.axiosInstance,
			this.defaultAccountId,
			this.logger,
		);
		this.webhookVerifier = new WebhookVerifier(this.webhookSecret);
	}

	/** Convenience factory for the common apiKey + accountId setup. */
	static create(
		apiKey: string,
		accountId: string,
		options: Omit<AssinafyClientOptions, 'apiKey' | 'accountId'> = {},
	): AssinafyClient {
		return new AssinafyClient({ ...options, apiKey, accountId });
	}

	/** Build a client from a plain object (supports snake_case and camelCase keys). */
	static fromConfig(config: ClientConfigInput): AssinafyClient {
		const opts: AssinafyClientOptions = {};
		const apiKey = config.api_key ?? config.apiKey;
		const token = config.token ?? config.access_token ?? config.accessToken;
		const accountId = config.account_id ?? config.accountId;
		const baseUrl = config.base_url ?? config.baseUrl;
		const webhookSecret = config.webhook_secret ?? config.webhookSecret;
		if (apiKey !== undefined) opts.apiKey = apiKey;
		if (token !== undefined) opts.token = token;
		if (accountId !== undefined) opts.accountId = accountId;
		if (baseUrl !== undefined) opts.baseUrl = baseUrl;
		if (webhookSecret !== undefined) opts.webhookSecret = webhookSecret;
		if (config.timeout !== undefined) opts.timeout = config.timeout;
		if (config.logger !== undefined) opts.logger = config.logger;
		opts.allowInsecureHttp = config.allow_insecure_http ?? config.allowInsecureHttp ?? false;
		opts.allowUnauthenticated =
			config.allow_unauthenticated ?? config.allowUnauthenticated ?? false;
		return new AssinafyClient(opts);
	}

	/**
	 * High-level helper that uploads a PDF, ensures it's processed, creates any
	 * missing signers, and kicks off a virtual signature assignment.
	 *
	 * Once the upload succeeds the workflow owns real workspace resources, so any
	 * later failure is rethrown as a {@link PartialWorkflowError} carrying the
	 * document and signer IDs that already exist. Catch it to resume or clean up;
	 * nothing is deleted automatically.
	 */
	async uploadAndRequestSignatures(options: {
		source: DocumentUploadSource;
		teamId?: string | null;
		signers: IUploadAndRequestSignaturesSigner[];
		message?: string;
		metadata?: Record<string, unknown>;
		waitForReady?: boolean;
		expiresAt?: string | number | null;
		requireScrollToEnd?: boolean | null;
		requireSignatureImage?: boolean | null;
		allowHandoff?: boolean | null;
		/** Hide the signers from each other; paid plans, without DigitalCertificate signers. */
		hideSigners?: boolean | null;
		/** Also hide how many signers there are. Requires `hideSigners`. */
		hideSignerCount?: boolean | null;
		approvers?: ICreateAssignmentPayload['approvers'];
		maxTotalCredits?: number | null;
		copyReceivers?: string[];
		reminder?: AutomaticReminder | null;
		accountId?: string;
	}): Promise<IUploadAndRequestSignaturesResult> {
		if (!Array.isArray(options.signers) || options.signers.length === 0) {
			throw new ValidationError('At least one signer is required');
		}
		validateExpiration(options.expiresAt, 'expiresAt');
		validateNullableBoolean(options.requireScrollToEnd, 'requireScrollToEnd');
		validateNullableBoolean(options.requireSignatureImage, 'requireSignatureImage');
		validateWorkflow(options.allowHandoff, options.approvers);
		validateMessage(options.message);
		validateCreditCeiling(options.maxTotalCredits);
		validateAutomaticReminder(options.reminder);
		if (
			options.copyReceivers !== undefined &&
			(!Array.isArray(options.copyReceivers) ||
				options.copyReceivers.some((id) => typeof id !== 'string' || !id.trim()))
		) {
			throw new ValidationError('copyReceivers must contain nonblank signer IDs');
		}
		const preparedSigners = options.signers.map((signer) => {
			if (!signer || typeof signer !== 'object') {
				throw new ValidationError('Each signer must be an object');
			}
			const payload: ICreateSignerPayload = { full_name: signer.name };
			if (signer.email !== undefined) payload.email = signer.email;
			const phone = signer.whatsapp_phone_number ?? signer.phone;
			if (phone !== undefined) payload.whatsapp_phone_number = phone;
			if (signer.cpf !== undefined) payload.cpf = signer.cpf;
			if (signer.government_id !== undefined) payload.government_id = signer.government_id;
			if (signer.metadata !== undefined) payload.metadata = signer.metadata;
			validateCreateSignerPayload(payload);
			const useWhatsapp = phone !== undefined && signer.email === undefined;
			const reference = {
				verification_method: signer.verification_method ?? (useWhatsapp ? 'Whatsapp' : undefined),
				notification_methods:
					signer.notification_methods ?? (useWhatsapp ? ['Whatsapp'] : undefined),
				step: signer.step,
				embedded: signer.embedded,
				sign_as: signer.sign_as,
			};
			validateSignerOptions(reference);
			return { reference, payload };
		});
		validateSigningSteps(options.signers);
		const hidden = {
			hide_signers: options.hideSigners,
			hide_signer_count: options.hideSignerCount,
		};
		validateHiddenSigners(hidden, options.signers);

		this.logger.info('Starting upload + signature workflow', {
			signerCount: options.signers.length,
		});

		const uploadOpts: IDocumentUploadOptions = {};
		if (options.teamId !== undefined) uploadOpts.teamId = options.teamId;
		if (options.metadata !== undefined) uploadOpts.metadata = options.metadata;
		if (options.accountId !== undefined) uploadOpts.accountId = options.accountId;

		const document = await this.documents.upload(options.source, uploadOpts);

		// Past this point every step can fail with a document (and possibly
		// signers) already created. Track them so the failure can name them
		// instead of leaving the caller to hunt for orphans by name.
		const signerIds: string[] = [];
		try {
			if (options.waitForReady !== false) {
				await this.documents.waitUntilReady(document.id);
			}

			const assignmentSigners: SignerReference[] = [];
			for (const { reference, payload } of preparedSigners) {
				const created = await this.signers.create(payload, options.accountId);
				signerIds.push(created.id);
				assignmentSigners.push({
					id: created.id,
					...reference,
				});
			}

			const assignmentPayload: ICreateAssignmentPayload = {
				method: 'virtual',
				signers: assignmentSigners,
				max_total_credits: options.maxTotalCredits,
				require_scroll_to_end: options.requireScrollToEnd,
				require_signature_image: options.requireSignatureImage,
				allow_handoff: options.allowHandoff,
				...hidden,
				approvers: options.approvers,
			};
			if (options.message !== undefined) assignmentPayload.message = options.message;
			if (options.expiresAt !== undefined) assignmentPayload.expires_at = options.expiresAt;
			if (options.copyReceivers !== undefined)
				assignmentPayload.copy_receiver_ids = options.copyReceivers;
			if (options.reminder !== undefined) assignmentPayload.reminder = options.reminder;

			const assignment = await this.assignments.create(document.id, assignmentPayload);

			this.logger.info('Upload + signature workflow completed', { documentId: document.id });

			return { document, assignment, signer_ids: signerIds };
		} catch (err) {
			this.logger.error('Upload + signature workflow failed after creating resources', {
				documentId: document.id,
				signerIds,
			});
			const reason = err instanceof Error ? err.message : String(err);
			throw new PartialWorkflowError(
				`${reason} (document ${document.id} exists; ${signerIds.length} signer(s) created or reused)`,
				{ documentId: document.id, signerIds },
				{ cause: err },
			);
		}
	}

	/** Expose the underlying axios instance for advanced use cases (interceptors, custom endpoints). */
	getAxiosInstance(): AxiosInstance {
		return this.axiosInstance;
	}
}
