# TypeScript SDK reference

The Node.js SDK is published with the CLI and requires Node.js `>=22.12.0` (Node.js 26 LTS is recommended). Responses containing Assinafy's `{ status, message, data }` envelope resolve to `data`; operations with empty result data resolve to `IEmptyResult` (`unknown[]`). Responses without `data` remain unchanged, including direct `IStatusResponse` (`{ status, message }`) bodies. `sendToken` resolves to `{ document, channel, recipient }`.

The [API request/response reference](./api-reference.md) is the canonical source for every published HTTP payload and example. Complete TypeScript declarations are exported and packaged with `@assinafy/cli/api`.

## Install and import

```bash
npm install @assinafy/cli
```

ES modules:

```ts
import { AssinafyClient, ApiError } from '@assinafy/cli/api';

const client = new AssinafyClient({
  apiKey: process.env.ASSINAFY_API_KEY!,
  accountId: process.env.ASSINAFY_ACCOUNT_ID!,
});
```

CommonJS:

```js
const { AssinafyClient, ApiError } = require('@assinafy/cli/api');

const client = AssinafyClient.create(
  process.env.ASSINAFY_API_KEY,
  process.env.ASSINAFY_ACCOUNT_ID,
);
```

For the sandbox, add `baseUrl: 'https://sandbox.assinafy.com.br/v1'`. Create an unauthenticated client for public, OAuth bootstrap, or signer-access-code endpoints:

```ts
const publicClient = new AssinafyClient({ allowUnauthenticated: true });
```

## Client

`AssinafyClientOptions`:

| Field | Type | Behavior |
| --- | --- | --- |
| `apiKey` | `string` | Direct owner credential; sent as `X-Api-Key`. |
| `token` | `string` | OAuth access token or user JWT; sent as `Authorization: Bearer`. `apiKey` wins when both are set. |
| `accountId` | `string` | Default for account-scoped methods; most methods also accept an override. |
| `baseUrl` | `string` | HTTPS URL; defaults to `https://api.assinafy.com.br/v1`. Redirects are rejected. |
| `allowInsecureHttp` | `boolean` | Opt-in for a plaintext `http://` base URL. Restricted to loopback hosts (`localhost`, `127.0.0.0/8`, `[::1]`); any other host is rejected even with this enabled, so the API key can never travel in cleartext. |
| `timeout` | `number` | Request timeout in milliseconds; default `30_000`. |
| `logger` | `Logger` | Optional `debug`/`info`/`warn`/`error` functions; otherwise no-op. |
| `allowUnauthenticated` | `boolean` | Permit construction without `apiKey`/`token`; use only for public, OAuth bootstrap, and signer-code flows. |
| `webhookSecret` | `string` | Endpoint `whsec_` signing secret used by `client.webhookVerifier`; see [Webhook verification](#webhook-verification). |

| API | Result |
| --- | --- |
| `new AssinafyClient(options: AssinafyClientOptions)` | Client with `documents`, `signers`, `workspaces`, `assignments`, `webhooks`, `templates`, `tags`, `teams`, `auth`, `oauth`, `fields`, `users`, `signerDocuments`, `contracts`, `envelopes`, `embed`, and `webhookVerifier`. |
| `AssinafyClient.create(apiKey, accountId, options?)` | Convenience constructor. |
| `AssinafyClient.fromConfig(config: ClientConfigInput)` | Accepts snake-case or camel-case configuration keys. |
| `client.uploadAndRequestSignatures(options)` | Uploads a PDF, optionally waits for processing, creates/reuses signers, and creates a virtual assignment; returns `IUploadAndRequestSignaturesResult`. |
| `client.getAxiosInstance()` | Underlying `AxiosInstance` for interceptors or endpoints not represented by the SDK. |

`uploadAndRequestSignatures` accepts:

```ts
{
  source: DocumentUploadSource;
  teamId?: string | null;
  signers: Array<{
    name: string;
    email?: string;
    whatsapp_phone_number?: string;
    phone?: string;
    cpf?: string;
    government_id?: string;
    metadata?: Record<string, unknown>;
    sign_as?: SignerCapacity | null;
    verification_method?: 'Email' | 'Whatsapp' | 'DigitalCertificate' | 'IdDocumentFaceMatchBasic';
    notification_methods?: Array<'Email' | 'Whatsapp'>;
    step?: number;
    embedded?: boolean;
  }>;
  message?: string;
  metadata?: Record<string, unknown>;
  waitForReady?: boolean;
  expiresAt?: string | number | null;
  requireScrollToEnd?: boolean | null;
  requireSignatureImage?: boolean | null;
  allowHandoff?: boolean | null;
  hideSigners?: boolean | null;
  hideSignerCount?: boolean | null;
  approvers?: IAssignmentApprover[];
  copyReceivers?: string[];
  reminder?: 'daily' | 'weekly' | null;
  maxTotalCredits?: number | null;
  accountId?: string;
}
```

It resolves to `{ document: IDocumentUploadResponse; assignment: IAssignment; signer_ids: string[] }`. A phone-only signer defaults to WhatsApp verification and notification unless those controls are supplied explicitly.

The workflow is not transactional. Once the upload succeeds, any later failure rejects with a `PartialWorkflowError` naming everything that already exists, so cleanup or a resume never needs to search the workspace for orphans. Nothing is deleted automatically. Signer IDs include reused records; never delete them as an automatic rollback. Validate local signer options before uploading, then inspect the document state before resuming a partially completed workflow.

```ts
import { PartialWorkflowError } from '@assinafy/cli/api';

try {
  await client.uploadAndRequestSignatures({ source, signers });
} catch (error) {
  if (error instanceof PartialWorkflowError) {
    console.error(error.message, error.cause); // original API/validation failure
    console.error({ documentId: error.documentId, signerIds: error.signerIds });
    // Inspect before resuming: these signers may be shared with existing documents.
  }
  throw error;
}
```

## Documents (`client.documents`)

| SDK method | HTTP operation | Resolves to |
| --- | --- | --- |
| `getRetention(documentId)` | [`GET /documents/{documentId}/retention`](./api-reference.md#get-a-documents-retention) | `IDocumentRetention` |
| `keep(documentId)` | [`PUT /documents/{documentId}/retention/keep`](./api-reference.md#keep-a-document) with no body | `IDocumentRetention` |
| `listWatchers(documentId)` | `GET /documents/{documentId}/watchers` | `ISigner[]` |
| `setWatchers(documentId, watcherIds)` | `PUT /documents/{documentId}/watchers`; `{ watcher_ids: string[] }` | `ISigner[]` |
| `setTeam(documentId, teamId)` | [`PUT /documents/{documentId}/team`](./api-reference.md#move-a-document-to-a-team) with `{ team_id }` | `IDocumentListItem` |
| `upload(source, options?)` | [`POST /accounts/{accountId}/documents`](./api-reference.md#upload-and-create-document) | `IDocumentUploadResponse` |
| `list(params?, accountId?)` | [`GET /accounts/{accountId}/documents`](./api-reference.md#list-documents) | `IDocumentListResponse` |
| `search(params?, accountId?)` | [`GET /accounts/{accountId}/documents/search`](./api-reference.md#search-documents-lightweight) | `IDocumentListResponse` |
| `details(documentId, params?)` | [`GET /documents/{documentId}`](./api-reference.md#get-document) | `IDocumentDetailsResponse` |
| `get(documentId, params?)` | Same as `details` | `IDocumentDetailsResponse` |
| `getAsSigner(documentId, accessCode)` | `GET /documents/{documentId}`, stripped owner headers | `ISignerDocumentDetailsResponse` |
| `rename(documentId, name)` | [`PATCH /documents/{documentId}`](./api-reference.md#rename-document) | `IDocumentDetailsResponse` |
| `waitUntilReady(documentId, { maxWaitMs?, pollIntervalMs? }?)` | Polls [Get document](./api-reference.md#get-document) | `IDocumentDetailsResponse`; rejects on terminal failure, permanent 4xx, or timeout |
| `download(documentId, artifactName?, options?)` | [`GET /documents/{documentId}/download/{artifact}`](./api-reference.md#download-document-artifact) | `Buffer` |
| `thumbnail(documentId, options?)` | [`GET /documents/{documentId}/thumbnail`](./api-reference.md#download-document-thumbnail) | JPEG `Buffer` |
| `downloadPage(documentId, pageId, options?)` | [`GET /documents/{documentId}/pages/{pageId}/download`](./api-reference.md#download-document-page) | JPEG `Buffer` |
| `activities(documentId, params?)` | [`GET /documents/{documentId}/activities`](./api-reference.md#list-document-activities) | `IDocumentActivity[]` |
| `cancel(documentId)` | [`PUT /documents/{documentId}/cancel`](./api-reference.md#cancel-document) | `IDocumentDetailsResponse` |
| `delete(documentId, options?)` | [`DELETE /documents/{documentId}`](./api-reference.md#delete-document); `{ unassignedOnly?: boolean }` maps to the atomic `unassigned_only` guard | `IEmptyResult` (`unknown[]`) |
| `listTags(documentId, accountId?, { expand? }?)` | [`GET /accounts/{accountId}/documents/{documentId}/tags`](./api-reference.md#list-document-tags) | `ITag[]` |
| `replaceTags(documentId, tags, accountId?)` | [`PUT /accounts/{accountId}/documents/{documentId}/tags`](./api-reference.md#replace-document-tags) | `ITag[]` |
| `addTags(documentId, tags, accountId?)` | [`POST /accounts/{accountId}/documents/{documentId}/tags`](./api-reference.md#attach-document-tags) | `ITag[]` |
| `detachTag(documentId, tagId, accountId?)` | [`DELETE /accounts/{accountId}/documents/{documentId}/tags/{tagId}`](./api-reference.md#detach-document-tag) | `IDetachTagResponse` (`{ detached: boolean }`) |
| `createFromTemplate(templateId, signers, options?, accountId?)` | [`POST /accounts/{accountId}/templates/{templateId}/documents`](./api-reference.md#create-document-from-template) | `IDocumentDetailsResponse` |
| `estimateCostFromTemplate(templateId, signers, accountId?, { hide_signers?, hide_signer_count? }?)` | [`POST /accounts/{accountId}/templates/{templateId}/documents/estimate-cost`](./api-reference.md#estimate-document-from-template-cost) | `IEstimateCostResponse` |
| `verify(hash)` | [`GET /documents/{signatureHash}/verify`](./api-reference.md#verify-a-signed-document) | `IDocumentVerifyResponse` including `certificated_at`, the first recorded certification time or null |
| `statuses()` | [`GET /documents/statuses`](./api-reference.md#list-document-statuses) | `IDocumentStatusInfo[]` |
| `getPublic(documentId)` | [`GET /public/documents/{documentId}`](./api-reference.md#view-public-document) | `IPublicDocumentInfo` |
| `sendToken(documentId, email, channel?)` or `sendToken(documentId, { email })` | [`PUT /public/documents/{documentId}/send-token`](./api-reference.md#send-access-token-for-public-document) | `ISendTokenResponse` (`{ document; channel; recipient }`) |
| `isFullySigned(documentId)` | SDK helper over `details` | `boolean` |
| `getSigningProgress(documentId)` | SDK helper over `details` | `{ signed; total; pending; percentage }` |

Watchers require owner credentials; OAuth application tokens cannot manage them. Up to ten workspace contacts with email addresses receive an email when the document is signed by all, declined or expired. The email has no document link or attachment. Setting watchers replaces the whole list, duplicates count once, and `[]` clears it. Changes stop once the document ends. See the complete [request and response contracts](./api-reference.md#documents). CLI: `documents watchers` and `documents set-watchers --watcher-ids '["example_signer"]'`.

Upload input and options:

```ts
type DocumentUploadSource =
  | { filePath: string; fileName?: string }
  | { buffer: Buffer; fileName: string };

interface IDocumentUploadOptions {
  teamId?: string | null;
  name?: string; // defaults to the source file name
  metadata?: Record<string, unknown>;
  accountId?: string;
  idempotencyKey?: string;
}
```

The API names the document after the uploaded file part, so the SDK sends `name` there and replaces slashes with hyphens. Uploads and `rename` store names as plain ASCII text: `Locação 1/2026` becomes `Locacao 1-2026`. Read `name` from the response.

`getSigningProgress` and `isFullySigned` prefer the assignment summary. When it is absent they count signer records with `completed: true`. No signers gives zero progress. A document with status `certificated` is fully signed even if signer details are absent.

Use `teamId` for uploads and `uploadAndRequestSignatures`, or `team_id` for template creation. The CLI accepts `--team-id` on `documents upload`, `documents create-from-template` and `send`. A filed template determines the new document’s team. Omit `team_id` or supply that same team. Otherwise an unfiled document is visible workspace-wide. To change visibility, use `documents set-team <id> --team-id <team>` or explicitly choose `--unfile` (SDK `null`, owners only). An envelope's documents move together.

Uploads must be non-empty PDF, DOC, DOCX or ODT files up to 25 MiB. The API converts Word and OpenDocument files to PDF. `DocumentArtifactName` is `original | certificated | certificate-page | pades | bundle`; `bundle` is ZIP and the other document artifacts are PDF. `download` defaults to `certificated`, or to `original` with `signerAccessCode`; the API refuses other artifacts to signers. `sendToken(documentId, 'signer@example.com')` emails a one-time access token to a signer who has not signed a pending document yet and sends `{ "channel": "email", "recipient": "signer@example.com" }`. Only the `email` channel is accepted; any other channel is rejected locally. The `{ email }` overload sends the same body.

Template document creation sends `{ signers, name?, message?, expires_at?, editor_fields?, tags?, team_id?, max_total_credits?, require_signature_image?, hide_signers?, hide_signer_count? }`. Options also accept `idempotencyKey`, sent only in the `Idempotency-Key` header. Each signer is `{ role_id, id?, email?, name?, whatsapp_phone_number?, verification_method?, notification_methods?, step?, embedded?, sign_as? }`; supply an existing ID or an email for creation/reuse (an ID takes precedence); each editor field is `{ field_id, value: string }`. Template cost estimation publishes `{ signers: Array<{ role_id, verification_method?, notification_methods?, sign_as? }> }`. The optional cost-signer `id` and `step` properties remain compatibility extensions for existing integrations. A template with placed signer fields creates a `collect` assignment, so it cannot use a `DigitalCertificate` signer. For certificate-bearing template create and estimate calls, the SDK reads the template details first and rejects placed Signer-role fields with `ValidationError.errors.code` set to `digital_certificate_requires_virtual`.

Document list params are `{ page?, per_page?, status?, method?, tags?, search?, sort?, envelope_id? }`; search params accept the same filters plus `expand: "awaiting_certification"`. `status` accepts several values separated by commas and matches any of them. `tags` takes comma-separated tag IDs and matches documents holding all of them. Supported sort values are `name`, `-name`, `updated_at`, and `-updated_at`.

Only `documents.search({ expand: 'awaiting_certification' })` requests the boolean `awaiting_certification`. CLI equivalent is `documents search --expand awaiting_certification`. A true value means everyone has signed and certification has yet to start. Status progresses from `pending_signature` to `certificating` and then `certificated`. Treat an omitted flag as unknown.

In production, `replaceTags` and `addTags` accept tag names, reuse matching tags, and create missing names. Use `replaceTags(documentId, ['Contracts'])` or `addTags(documentId, ['Contracts'])`; an empty replacement removes all associations. Values are sent unchanged. Pass the tag ID from `listTags` to `detachTag`. Document-list tag filters also use IDs.

Activity queries use `IDocumentActivityListParams`: `{ page?, per_page?, 'per-page'?, sort?: 'id' | '-id' | 'event' | '-event' }`; the default is 20 records per page, newest first. Page until an empty array to read the complete history. Expirations accept `YYYY-MM-DD` (23:59 UTC), an offsetless datetime (UTC), or an RFC 3339 timestamp; values are forwarded unchanged. Template signing steps apply to Signer roles; CopyReceiver steps are ignored. Editor fields do not force a certificate template into collect signing. Template creation/estimation forwards role-specific verification, notification and step settings to the API, which ignores them for CopyReceiver roles. The SDK validates descriptor identity locally without fetching roles solely for validation.

Owner `get`/`details` params accept `{ expand: "envelope" | "envelope_id" | "envelope,envelope_id" }`; the expanded relation is null for a standalone document. `getAsSigner` returns only the signer-visible assignment fields. Download options accept `{ signerAccessCode? }`; thumbnail/page options also accept `{ artifact: "certificated" }` to render the signed PDF. Omit the code to use owner authentication; a supplied code strips owner credentials, and a blank code is rejected. CLI `documents get|download|thumbnail|download-page --access-code` selects the same behavior.

Document responses expose typed `IDocumentArtifacts`, `IDocumentPage`, inline tags, assignment/signing state, decline state, and creation/update timestamps. `IPublicDocumentInfo` models the complete published public-document payload while retaining the older optional `page_count` and `created_by` fields.

## Envelopes (`client.envelopes`)

An envelope groups up to 20 processed documents and 20 existing workspace signers. Each document keeps its own assignment, status, certificate, artifacts and webhooks. Creation consumes one document allowance; notifications and biometric verification are charged once per signer for the envelope, while certificate signatures are charged per document. The Envelopes feature is required for creation, adding documents and estimates. OAuth uses `documents:read`/`documents:write`.

| SDK method | HTTP operation | SDK result |
| --- | --- | --- |
| `list(params?, accountId?)` | `GET /accounts/{accountId}/envelopes`; `{ page?, per_page?, search?, status?: "open" | "closed" }` | `PaginatedResult<IDocumentEnvelope>` |
| `create(payload, options?)` | `POST /accounts/{accountId}/envelopes`; `ICreateEnvelopePayload` | `IDocumentEnvelope` |
| `schedule(payload, accountId?)` | `POST /accounts/{accountId}/scheduled-sends`; creation body plus `send_at` | `IScheduledSend` |
| `estimateResendCost(envelopeId, signerId, accountId?)` | `POST …/{envelopeId}/signers/{signerId}/estimate-resend-cost`; no body | `IResendCostEstimate` |
| `estimateCost(payload, accountId?)` | `POST /accounts/{accountId}/envelopes/estimate-cost`; same creation body, no changes or charges | `IEstimateCostResponse` |
| `get(envelopeId, accountId?)` | `GET /accounts/{accountId}/envelopes/{envelopeId}` | `IDocumentEnvelope` |
| `update(envelopeId, payload, accountId?)` | `PATCH /accounts/{accountId}/envelopes/{envelopeId}`; `{ name?, message?: string | null, document_ids?: string[] }` | `IDocumentEnvelope` |
| `delete(envelopeId, accountId?)` | `DELETE /accounts/{accountId}/envelopes/{envelopeId}`; no body, requires all documents closed | `[]`; documents remain |
| `setTeam(envelopeId, teamId, accountId?)` | [`PUT …/{envelopeId}/team`](./api-reference.md#move-an-envelope-to-a-team) with `{ team_id }` | `IDocumentEnvelope` |
| `activities(envelopeId, params?, accountId?)` | `GET …/{envelopeId}/activities`; pagination and `sort` by `id`, `-id`, `event` or `-event` | `PaginatedResult<IEnvelopeActivity>` |
| `download(envelopeId, artifactName?, accountId?)` | `GET …/{envelopeId}/download/{artifactName}`; defaults to certificated | ZIP `Buffer` |
| `cancel(envelopeId, accountId?)` | `PUT …/{envelopeId}/cancel`, no body | `Array<{ id, status, cancelled: boolean }>` |
| `resendNotification(envelopeId, signerId, accountId?)` | `PUT …/{envelopeId}/signers/{signerId}/resend`, no body | `{ is_sent: boolean, envelope_id: string, signer_id: string }` |
| `addDocument(envelopeId, payload, accountId?)` | `POST …/{envelopeId}/documents`; `IEnvelopeDocumentPayload & { max_total_credits?: number }` | `IDocumentEnvelope` |
| `removeDocument(envelopeId, documentId, accountId?)` | `DELETE …/{envelopeId}/documents/{documentId}`, no body | `IDocumentEnvelope` |

Complete creation body (optional controls shown):

```ts
interface ICreateEnvelopePayload {
  name: string; // 1–255 characters, no <
  allow_handoff?: boolean | null;
  hide_signers?: boolean | null;
  hide_signer_count?: boolean | null;
  message?: string | null;
  max_total_credits?: number | null;
  reminder?: 'daily' | 'weekly' | null;
  signers: Array<{
    id: string;
    sign_as?: SignerCapacity | null;
    verification_method?: 'Email' | 'Whatsapp' | 'DigitalCertificate' | 'IdDocumentFaceMatchBasic';
    notification_methods?: Array<'Email' | 'Whatsapp'>;
    embedded?: boolean;
  }>;
  documents: Array<{
    id: string;
    signer_ids: string[];
    method?: 'virtual' | 'collect';
    entries?: ICollectAssignmentEntry[];
    expires_at?: string | number | null;
    copy_receiver_ids?: string[];
  }>;
}
```

On paid plans, `allow_handoff: true` permits one transfer of all eligible pending documents together. Create, estimate and schedule take the same flag. Envelopes do not accept approvers. Signers act in parallel without `step`. Every signer must appear on at least one document, and every document signer must be in the envelope's signer list. A certificate signer must be alone on each virtual document they sign. Collect entries use the assignment field format and exactly that document's signers. The server enforces workspace ownership, document readiness, at most 2,000 fields and 100 copy receivers across the envelope. Expiration accepts ISO dates/timestamps or Unix seconds; null, zero or empty text means no expiration. `reminder` schedules `daily` or `weekly` automatic email reminders for the envelope and is checked by estimates without adding reminder cost. Reorder updates must name every current document exactly once; null clears only the message.

A complete SDK flow:

```ts
import { randomUUID } from 'node:crypto';
import { AssinafyClient } from '@assinafy/cli/api';

const client = new AssinafyClient({
  apiKey: process.env.ASSINAFY_API_KEY!,
  accountId: process.env.ASSINAFY_ACCOUNT_ID!,
});
const signer = await client.signers.create({ full_name: 'Example Signer', email: 'signer@example.com' });
const documents = [];
for (const filePath of ['./contract.pdf', './annex.pdf']) {
  const uploaded = await client.documents.upload({ filePath });
  // Persist uploaded.id before waiting so a failure can be resumed.
  await client.documents.waitUntilReady(uploaded.id);
  documents.push({ id: uploaded.id, signer_ids: [signer.id] });
}
const payload = {
  name: 'Service agreement',
  message: 'Please review both documents.',
  signers: [{ id: signer.id }],
  documents,
  max_total_credits: 0,
};
const estimate = await client.envelopes.estimateCost(payload);
if (!estimate.has_sufficient_resources) throw new Error('Insufficient resources');
const idempotencyKey = randomUUID(); // Persist with this business operation before sending.
const envelope = await client.envelopes.create(payload, { idempotencyKey });
// Persist envelope.id, then inspect document status and notification history.
const current = await client.envelopes.get(envelope.id);
```

The SDK result has this complete shape (the wire body wraps it in `{ status, message, data }`):

```ts
interface IDocumentEnvelope {
  resource?: string;
  id: string;
  name: string;
  message: string | null;
  documents: Array<{
    id: string;
    position: number;
    name: string;
    status: string;
    artifacts: Record<string, string>;
    signers: Array<{
      id: string;
      full_name: string;
      email: string | null;
      whatsapp_phone_number: string | null;
      completed: boolean;
      signed_at: string | null;
    }>;
  }>;
  counts: Record<string, number> | null;
  signing_urls: Array<{ signer_id: string; url: string | null; embedded?: boolean }>;
  created_at: string;
}
```

A successful creation means the envelope exists, not that every invitation arrived. Inspect assignment `notification_history` and WhatsApp delivery history. One invitation covers a signer's documents; the email/WhatsApp code carries across the envelope. `getAssignment(code, undefined, { document_id })` selects a document, and `sign`/`decline` perform that selection automatically. Biometric verification and review are shared across the signer's envelope documents; certificate signing remains one operation per document. Pass `documentId` to `startCertificate(code, documentId)` and `completeCertificate(code, token, documentId)` to select each one.

Creation options are `{ accountId?, idempotencyKey? }`. The case-sensitive key belongs to the workspace and does not expire; reusing it returns the original envelope regardless of the replacement body. Persist and deliberately reuse it after an ambiguous failure; never generate a new key for the same intended operation. `IdempotencyKeyInUse` is 409 while the first request runs. A credit ceiling refusal creates and charges nothing. There are no SDK write retries. Deleting an envelope also removes its idempotency replay result.

Adding a document uses existing envelope signers, sends updated invitations, and can charge certificate credits. Removing an open document cancels it and notifies recipients; links from it continue to open the rest. Cancel affects only cancellable documents; completed certificates stay valid. Deleting requires every document closed and leaves the documents intact. Document deletion is refused while its envelope remains open, including documents removed from it. `documents.delete(id, { unassignedOnly: true })` performs the assignment check and deletion atomically, returning `DocumentAssigned` without cancelling an assigned document. CLI cancel/delete/remove-document confirm unless `--yes`; document delete exposes the guard as `--unassigned-only`.

Envelope reminder estimates send and charge nothing. They price one reminder for the whole envelope, independent of document count, and do not check current reminder eligibility. Scheduled envelopes accept the same creation payload plus `send_at`, but do not accept an idempotency key. See [scheduled sends](#scheduled-sends-clientscheduledsends).

## Embedded signing (`client.embed`)

The Embed feature and an owner API key or first-party user token are required to mint sessions; OAuth application tokens cannot mint them. Keep that credential on your backend. The Node SDK is not shipped in the browser or a native mobile app; the frontend displays the hosted iframe. See the [official Embedded Signing Guide](https://api.assinafy.com.br/v1/docs) for the frontend message protocol and event payloads.

| SDK method | HTTP operation and request | SDK result |
| --- | --- | --- |
| `listOrigins(accountId?)` | `GET /accounts/{accountId}/embed-origins`, no body | `IEmbedOrigin[]` |
| `createOrigin(origin, accountId?)` | `POST /accounts/{accountId}/embed-origins`; `{ origin }` | `IEmbedOrigin` |
| `updateOrigin(originId, origin, accountId?)` | `PUT …/embed-origins/{originId}`; `{ origin }` | `IEmbedOrigin` |
| `deleteOrigin(originId, accountId?)` | `DELETE …/embed-origins/{originId}`, no body | `[]` |
| `createSession(documentId, assignmentId, signerId)` | `POST /documents/{documentId}/assignments/{assignmentId}/signers/{signerId}/embed-sessions`, no body | `IEmbedSession` |
| `exchangeSession(token, parentOrigin?)` | `POST /embed/sessions/{token}/exchange`; no body or `{ parent_origin }`, no owner headers | `IEmbedSessionExchange` |

Complete SDK response types:

```ts
interface IEmbedOrigin { id: string; origin: string; created_at: string }
interface IEmbedSession { url: string; expires_at: string }
interface IEmbedSessionExchange {
  signer_access_code: string;
  signer_id: string;
  document_id: string;
  verification_method: string;
  embed_origins: string[];
}
```

1. Register an exact HTTPS origin with `createOrigin('https://app.example.com')`. HTTP is allowed only on localhost or 127.0.0.1. Paths, credentials, wildcards, query strings and fragments are rejected; at most 10 origins are allowed. No origins means embedding is disabled.
2. Create the assignment/template/envelope signer with `embedded: true`, Email or Whatsapp verification, and the matching notification method. Invitations still deliver the OTP; `signing_urls` contains `{ signer_id, url: null, embedded: true }`.
3. Your authenticated backend verifies that the logged-in application user may act for that signer, then calls `createSession(documentId, assignmentId, signerId)`. Pass only its URL to that user's frontend. Sessions expire after five minutes and are single-use; mint a new one each time the frame is opened. Limit: 30 per signer per hour.
4. Load the URL in the iframe. On load, send `{ v: 1, type: 'assinafy:hello' }` every 500 ms for at most 10 seconds, targeting the exact Assinafy origin, until `ready` or `error`. Repeat the handshake on frame reload. Accept messages only when both `event.origin` and `event.source === iframe.contentWindow` match. Production iframe origin: `https://app.assinafy.com.br`; sandbox: `https://app-sandbox.assinafy.com.br`.
5. The hosted page exchanges the token and handles verification, terms and signing. Integrations must not call `exchangeSession` before loading the frame: it consumes the token, including on a 409. That method/CLI operation is exposed for implementing the hosted-page protocol. Unknown, expired or consumed tokens return 410/`embed_session_invalid`.
6. Treat frame events as UI hints. Confirm completion using verified webhooks or document reads before releasing goods or changing permissions. An external invitation can also complete signing; the frame reports that with `via: 'external'`.

A 409/`document_not_ready` from session creation permits a later deliberate mint after processing. Other refusal codes distinguish `already_signed`, `document_unavailable`, and `embed_origins_missing`; inspect `ApiError.responseData`. Editing the signer's contact before verification rotates the access code and expires open frames. Re-send an invitation only as an intentional notification operation. Never store/log embed URLs or exchange results in browser storage.

## Contracts (`client.contracts`)

Contract tracking (CLM / Gestão de Contratos) records terms on an existing document. It does not upload a document or request signatures. Contract tracking is included in all standard plans, including Free; writes require the feature to be active; reads remain available when the plan lapses. OAuth uses `documents:read` for reads and `documents:write` for writes.

| SDK method | HTTP operation | Resolves to |
| --- | --- | --- |
| `list(params?, accountId?)` | [`GET /accounts/{accountId}/contracts`](./api-reference.md#list-contracts) | `PaginatedResult<IContract>` |
| `get(documentId, accountId?)` | [`GET /accounts/{accountId}/documents/{documentId}/contract`](./api-reference.md#get-a-documents-contract-terms) | `IContract \| IContractAmendment` |
| `set(documentId, payload, accountId?)` | [`PUT /accounts/{accountId}/documents/{documentId}/contract`](./api-reference.md#set-a-documents-contract-terms) | `IContract \| IContractAmendment` |
| `related(documentId, accountId?, params?)` | [`GET …/contract/related`](./api-reference.md#list-the-contracts-related-to-a-document) | `IContract`, including `amendments` |
| `renew(documentId, payload, accountId?)` | [`POST …/contract/renew`](./api-reference.md#renew-a-contract) | `IContract` |
| `terminate(documentId, payload?, accountId?)` | [`POST …/contract/terminate`](./api-reference.md#terminate-a-contract) | `IContract` |

`IContractListParams` accepts `{ page?, per_page?, 'per-page'?, status?, counterparty?, search?, end_date_from?, end_date_to?, ending_within_days?, external_system?, external_id?, sort?, expand? }`. Status is `draft`, `active`, `expired` or `terminated`, supplied singly, as a comma-separated string, or an array. `sort` is `end_date`, `-end_date`, `updated_at` or `-updated_at` (the default). `expand: 'document'` embeds the document. Date filters use `YYYY-MM-DD`; `ending_within_days` is an integer from 0 to 3650 and includes today in Brasília when zero. External reference IDs are forwarded unchanged. Results use the shared `{ data, meta? }` pagination contract.

The complete `ISetContractPayload` is:

```ts
{
  status?: 'draft' | 'active' | 'expired' | 'terminated';
  counterparty_name?: string | null;
  counterparty_taxpayer_id?: string | null;
  value?: number | null;
  currency?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  auto_renew?: boolean | null;
  renewal_term_months?: number | null;
  notice_period_days?: number | null;
  owner_id?: string | null;
  metadata?: Record<string, string> | null;
  external_references?: Array<{ system: string; id: string }> | null;
  parent_document_id?: string | null;
  relation_type?: 'amendment' | 'renewal' | 'termination';
  updated_at?: string | null;
}
```

Send at least one attribute. Omitted fields stay unchanged. `null` clears a root term, except `auto_renew` resets to false and `currency` returns to BRL while a value exists; status cannot be null. Sending `external_references` replaces the entire list; `[]` or `null` clears it. An amount is from 0 to 9999999999999.99 with at most two decimal places; currency is three letters. Stored dates start at year 1000 and the end cannot precede the start. Renewal terms are 1–600 months (12 when unset), notice periods 0–3650 days. Metadata accepts up to 50 keys of 1–40 letters, digits, `_`, `-` or `.`, each with plain text up to 500 characters. External references allow up to 20 `{ system, id }` entries, with a 1–64-character system using those same characters and a nonempty ID up to 255 characters without four-byte characters. CPF/CNPJ and workspace membership are validated by the API; the SDK forwards their values unchanged.

Create a draft, then activate it when its terms should enter the hourly lifecycle:

```ts
const uploaded = await client.documents.upload({ filePath: './contract.pdf' });
// Persist uploaded.id before setting terms; it remains valid if the next call fails.
const terms = await client.contracts.set(uploaded.id, {
  status: 'draft',
  counterparty_name: 'Example Company',
  value: 1200.50,
  currency: 'BRL',
  start_date: '2027-01-01',
  end_date: '2027-12-31',
  auto_renew: false,
  renewal_term_months: 12,
  notice_period_days: 30,
  metadata: { crm_stage: 'won' },
  external_references: [{ system: 'erp', id: 'example-contract' }],
});
await client.contracts.set(uploaded.id, { status: 'active', updated_at: terms.updated_at });
```

The unwrapped root response (`IContract`) is:

```json
{
  "resource": "document_contract",
  "document_id": "example-document",
  "status": "active",
  "counterparty_name": "Example Company",
  "counterparty_taxpayer_id": null,
  "value": 1200.5,
  "currency": "BRL",
  "start_date": "2027-01-01",
  "end_date": "2027-12-31",
  "auto_renew": false,
  "renewal_term_months": 12,
  "notice_period_days": 30,
  "term": 1,
  "owner_id": null,
  "metadata": { "crm_stage": "won" },
  "external_references": [{ "system": "erp", "id": "example-contract" }],
  "amendments": [],
  "created_at": "2026-10-23T12:00:00Z",
  "updated_at": "2026-10-23T12:00:00Z"
}
```

`document` is optional and uses `IDocumentListItem`; `amendments` is returned on root/family reads. `resource` may be omitted in lists or embedded objects. Owner document details expose `has_contract?: boolean`; absence means unknown, not false. Missing terms produce `ApiError` 404; `responseData.code: 'NoContractTerms'` distinguishes them from a missing document.

For a signed instrument, upload a separate document and set its link:

```ts
await client.contracts.set('example-amendment', {
  parent_document_id: 'example-document',
  relation_type: 'amendment',
  value: 1500,
  end_date: '2028-12-31',
});
const family = await client.contracts.related('example-amendment');
```

`get` and `set` on an instrument return `IContractAmendment`:

```json
{
  "resource": "document_contract_amendment",
  "document_id": "example-amendment",
  "document_name": "Example amendment.pdf",
  "parent_document_id": "example-document",
  "relation_type": "amendment",
  "number": null,
  "status": "pending",
  "document_status": "metadata_ready",
  "apply_error": null,
  "currency": "BRL",
  "terms": { "value": 1500, "end_date": "2028-12-31" },
  "changes": {
    "value": { "from": 1200.5, "to": 1500 },
    "end_date": { "from": "2027-12-31", "to": "2028-12-31" },
    "term": { "from": 1, "to": 2 }
  },
  "applied_at": null,
  "created_at": "2026-10-23T12:00:00Z",
  "updated_at": "2026-10-23T12:00:00Z"
}
```

Use `'parent_document_id' in result` to distinguish an instrument from root terms. A link may target any document in the family; the API resolves the root. `amendment` changes value, currency, start/end dates, renewal settings, counterparty and metadata; `renewal` changes only end date/value, and `termination` only end date. Pending updates merge into `terms`, where null removes a proposed change. `parent_document_id: null` unlinks a pending instrument. Once certificated, instruments apply in signing order; `status` becomes `applied`, `number` is assigned, `applied_at` is set, and the recorded changes become read-only. Inspect `apply_error` when an instrument remains pending. `terms` and `changes` can be null.

Renewal input (`IRenewContractPayload`) is `{ term?: number; end_date?: string | null; value?: number | null; updated_at?: string | null }`. Supply the current `term` or an explicit later end date. An omitted/empty/null end date uses the configured renewal period and requires `term`. A null value clears the amount. Renewal advances `term`, can reopen expired terms, and rejects terminated contracts. A repeat cannot silently renew twice: a stale term/date yields 400, or a stale timestamp yields 409. The SDK never retries writes automatically.

Termination input (`ITerminateContractPayload`) is `{ reason?: string | null; updated_at?: string | null }`; the default is `{}`. The reason allows up to 500 Unicode characters and is stored in the event. The response is the complete root contract with status `terminated`. For either write, send the `updated_at` from the latest read; on `409 ContractChanged`, re-read and decide whether the change still applies. On an ambiguous network error, inspect current terms before repeating anything.

The hourly lifecycle uses Brasília calendar days: notice-period alerts, warnings 45/30 days before expiry, then renewal or expiry the day after the end date. Owner notification preferences include `ContractRenewalNotice`, `ContractExpiring`, `ContractExpired` and `ContractRenewed`. Contract activities include `document_contract_updated`, `document_contract_amendment_updated`, `document_contract_amended`, `document_contract_renewal_notice`, `document_contract_expiring`, `document_contract_expired`, `document_contract_renewed` and `document_contract_terminated`. Subscribe explicitly to the event types needed; webhook defaults do not add these events. Reconcile missed events by paging `list({ sort: '-updated_at' })` until older than the last sync, and page `documents.activities(documentId, { page, sort: 'id' })` for history. A lapsed plan pauses lifecycle changes and pending amendments; restoration catches up without sending alerts whose windows have passed.

`related` accepts `{ expand: "document" }` to include document details, also available as `contracts related --expand document`.

## Assignments (`client.assignments`)

| SDK method | HTTP operation | Resolves to |
| --- | --- | --- |
| `list(params?, accountId?)` | [`GET /assignments?accountId=…`](./api-reference.md#list-assignments) | `PaginatedResult<IAssignment>` |
| `schedule(documentId, payload)` | `POST /documents/{documentId}/scheduled-sends`; assignment body plus `send_at` | `IScheduledSend` |
| `signerCapacities(documentId)` | `GET /documents/{documentId}/signer-capacities` | `ISignerCapacity[]` (`{ signer_id, sign_as }`) |
| `previewReplacement(documentId, signerId)` | [`GET /documents/{documentId}/signers/{signerId}/replacement`](./api-reference.md#preview-a-sender-replacement-and-invitation-credits) | `IReplacementPreview` |
| `replaceSigner(documentId, signerId, payload)` | [`POST /documents/{documentId}/signers/{signerId}/replacement`](./api-reference.md#replace-a-pending-signer-with-a-selected-workspace-contact) with `IReplaceSignerPayload` | `IEmptyResult` |
| `notificationHistory(documentId)` | `GET /documents/{documentId}/notification-history` | `ISignerNotificationHistory[]` |
| `create(documentId, payload, options?)` | [`POST /documents/{documentId}/assignments`](./api-reference.md#create-assignment-request-signatures) | `IAssignment` |
| `estimateCost(documentId, payload)` | [`POST /documents/{documentId}/assignments/estimate-cost`](./api-reference.md#estimate-assignment-cost) | `IEstimateCostResponse` |
| `resetExpiration(documentId, assignmentId, expiresAt)` | [`PUT …/reset-expiration`](./api-reference.md#reset-assignment-expiration) | `IAssignment`; accepts a date, datetime or `null` to clear the deadline |
| `resendNotification(documentId, assignmentId, signerId)` | [`PUT …/signers/{signerId}/resend`](./api-reference.md#resend-signature-request) | `IResendEmailResponse` |
| `estimateResendCost(documentId, assignmentId, signerId)` | [`POST …/estimate-resend-cost`](./api-reference.md#estimate-resend-cost) | `IResendCostEstimate` |
| `listWhatsAppNotifications(documentId, assignmentId)` | [`GET …/whatsapp-notifications`](./api-reference.md#list-whatsapp-notifications) | `IWhatsAppNotification[]` |
| `getIdentityVerification(documentId, assignmentId, signerId)` | [`GET …/signers/{signerId}/identity-verification`](./api-reference.md#signer-identity-review) | `ISignerIdentityReview` |
| `downloadIdentityVerificationImage(documentId, assignmentId, signerId, name)` | [`GET …/identity-verification/images/{name}`](./api-reference.md#signer-identity-review-image) | `Buffer` (JPEG, PNG or PDF) |
| `reviewIdentityVerification(documentId, assignmentId, signerId, payload)` | [`POST …/identity-verification/review`](./api-reference.md#decide-signer-identity-review) | `ISignerIdentityReview`; payload is `IIdentityReviewPayload` |

Assignment payload:

```ts
{
  allow_handoff?: boolean | null;
  hide_signers?: boolean | null;
  hide_signer_count?: boolean | null;
  approvers?: Array<{ id: string; verification_method?: 'Email' | 'Whatsapp' }>;
  method?: 'virtual' | 'collect';
  signers?: Array<string | {
    id?: string;
    signer_id?: string;
    sign_as?: SignerCapacity | null;
    verification_method?: 'Email' | 'Whatsapp' | 'DigitalCertificate' | 'IdDocumentFaceMatchBasic';
    notification_methods?: Array<'Email' | 'Whatsapp'>;
    step?: number;
    embedded?: boolean;
  }>;
  signer_ids?: string[]; // compatibility alias
  signerIds?: string[];  // compatibility alias
  message?: string;
  expires_at?: string | number | null;
  copy_receiver_ids?: string[];
  copy_receivers?: string[]; // deprecated input alias; sent as copy_receiver_ids
  reminder?: 'daily' | 'weekly' | null;
  max_total_credits?: number | null;
  require_scroll_to_end?: boolean | null;
  require_signature_image?: boolean | null;
  entries?: ICollectAssignmentEntry[];
}
```

For assignments, template sends and expiration updates, `expires_at` accepts an ISO date, timestamp or Unix seconds (integer or decimal digits in a string). Omission, null, zero and an empty string mean no deadline. The deadline must be at least one hour ahead and no later than `2106-02-07T06:28:15Z`. A null assignment credit ceiling removes the cap. A zero ceiling allows only free operations.

`copy_receiver_ids` is the current request field. The deprecated `copy_receivers` SDK alias remains accepted and is normalized to that wire key; supplying both is rejected locally. `reminder` accepts `daily`, `weekly`, or null and is set only when creating or scheduling the request. Automatic reminders go only by email, can cost credits, and stop after signing, closure, deadline, delivery failure, the server limit, or the signer's `stopReminders` call. `max_total_credits` is a finite non-negative ceiling; `0` allows only a free request. A higher live price returns `409`/`CreditCeilingExceeded` before creation or charging. The high-level helper calls these options `copyReceivers`, `reminder`, and `maxTotalCredits`; CLI `send` and `assignments create` expose `--copy-receivers`, `--reminder`, and `--max-total-credits`. A null balance means unlimited, not zero. `embedded: true` requires Email or Whatsapp verification and the workspace Embed feature; signing links return `url: null`.

Set `hide_signers: true` so signers cannot see one another. Add `hide_signer_count: true` to hide how many there are; it requires `hide_signers`. Both work on assignments, scheduled sends, template documents and envelopes, and on their estimates. `uploadAndRequestSignatures` takes `hideSigners` and `hideSignerCount`. The CLI flags are `--hide-signers` and `--hide-signer-count` on `send`, `assignments create|estimate-cost` and `documents create-from-template|estimate-template-cost`; envelopes and schedules take the fields in `--data`. A paid plan is required (403 `PlanRestricted`), and `DigitalCertificate` signers are not supported. An assignment response includes each field only when it is true.

In `collect` entries, a field may carry `field_name` and `field_required` to replace the definition's name and requirement for that placement. Assignment items return both values.

Creation options are `{ idempotencyKey? }`, sent only in the `Idempotency-Key` header (CLI `assignments create --idempotency-key`). The case-sensitive key belongs to the document and does not expire. After a lost response, repeat the call with the same key: the API returns the original assignment as it stands now, and sends and charges nothing. While the first request is still running, the API returns 409 `IdempotencyKeyInUse`. An OAuth token needs `documents:read` for the key to take effect. Scheduling does not accept a key. The SDK never retries on its own.

An omitted or empty `notification_methods` array sends an invitation through the verification method’s default channel. With both options omitted, the default is Email. Choose the intended supported channel explicitly before creating an assignment.

`buildAssignmentPayload(payload, options?)` is exported for callers that need the same normalization. It resolves synchronously to the JSON assignment body above; no HTTP call occurs. Options are `{ allowSignersWithoutId?: boolean; skipDigitalCertificateStepValidation?: boolean }`, both false by default. Both support cost estimation: the first accepts signer descriptors without an `id` and `collect` without entries, and the second bypasses signing-order and certificate-step checks for estimates. Virtual requests require signers. To create or schedule a `collect` assignment, supply at least one field. Estimates need `entries` only when signers are omitted or one contact signs in two capacities. If signers are omitted, creation, scheduling and estimation use one signer per distinct `entries[].fields[].signer_id`. Include explicit signer descriptors to select verification, notifications, capacity or steps. Each listed signer must own a field. A placement looks like `{"page_id":"example_page","fields":[{"signer_id":"example_signer","field_id":"example_field","display_settings":{"top":10,"left":10,"width":250,"height":90,"fontSize":12}}]}`. `DigitalCertificate` signers require `method: 'virtual'`: `create` and `estimateCost` reject `collect` before sending a request with `ValidationError.errors.code` set to `digital_certificate_requires_virtual`. `create` also enforces complete contiguous signing steps from 1 when supplied and requires each digital-certificate signer to be alone in its step. The estimate schema has no `step` and accepts `method`, `signers`, `entries`, `approvers` and `allow_handoff`; `estimateCost` skips the create-only step rule and does not send message, expiration, copy receivers, reminders, or a credit ceiling. Assignment lists accept pagination and sort by `created_at` (default), `expires_at` or `id`. Prefix with `-` for descending order. An API key requires the camelCase `accountId` query. An OAuth token identifies the workspace when no ID is configured. Assignment `search` is unsupported and rejected locally.

`estimateResendCost(documentId, assignmentId, signerId)` sends a POST without a body. Its production result is:

```json
{
  "total": 0,
  "breakdown": [{ "code": "NotificationEmailResend", "name": "Email Notification Resend", "cost": 0 }],
  "credit_balance": 0,
  "has_sufficient_credits": true
}
```

`credit_balance` can be null for unlimited plans. `IResendCostEstimate` also accepts the published `IEstimateCostResponse` shape. Check `'total' in estimate` to select the production shape; use its `has_sufficient_credits` before resending. The published shape uses `total_credits` and `has_sufficient_resources`.

`sign_as` records the capacity the sender assigns, printed on the certificate page. Omission or null means `Sign`. Values are exported as `SIGNER_CAPACITIES` and `SignerCapacity`: `Sign`, `Approve`, `Acknowledge`, `Party`, `Witness`, `Intervening`, `Receipt`, `IssuerEndorserGuarantor`, `IssuerEndorserGuarantorSurety`, `Surety`, `PartySurety`, `JointDebtor`, `PartyJointDebtor`, `ContractingParty`, `ContractedParty`, `Landlord`, `Tenant`, `Buyer`, `Seller`, `AttorneyInFact`, `LegalRepresentative`, `Employer`, `Employee`. The SDK preserves it through creation, estimates, scheduling and `uploadAndRequestSignatures`; CLI `assignments create --signers` and `send --signers` accept it in signer JSON. It is fixed on creation and read through `signerCapacities`; invitations, the signing page and webhooks do not carry it. An unsent document returns `[]`.

For two capacities on the same assignment, use the same exact ID twice with distinct `sign_as` codes and identical verification, delivery, step and embedding settings. The contact receives one invitation and signs once. Both capacities appear on the certificate. With `collect`, every field for that contact needs its own `sign_as` and each capacity needs a field. See both [request examples and the assignment response](./api-reference.md#create-assignment-request-signatures). Template Signer roles accept `sign_as` and CopyReceiver roles ignore it. Envelope signers remain unique and keep their capacity across all documents.

`notificationHistory(documentId)` returns an array of `{ signer_id, notification_history }`, in assignment signer order. Each history entry extends `IAssignmentSignerNotification` with required nullable `delivered_at` and `opened_at`. It retains `event` and `status`, plus optional `error_code`, `error_message`, `sent_at` and `failed_at`. Status is `sent | delivered | opened | failed`; timestamps and error fields are nullable. `error_code` is `MailboxFull | AddressNotFound | AddressSuppressed | ContentRejected | MarkedAsSpam | NotOnWhatsapp | RecipientRestricted | NotSent | Unknown | null`. Delivery and open times are hints: scanners may open email, and blocked images or disabled read receipts may hide opens. An unsent document returns `[]`. Both history and capacities accept OAuth `documents:read`. CLI: `assignments signer-capacities` and `assignments notification-history`.

## Scheduled sends (`client.scheduledSends`)

Full HTTP parameters, payloads, responses and errors are in the [production API reference](./api-reference.md).

| SDK method | HTTP operation | Resolves to |
| --- | --- | --- |
| `list(params?, accountId?)` | `GET /accounts/{accountId}/scheduled-sends`; `{ page?, per_page?, document_id? }` | `PaginatedResult<IScheduledSend>` |
| `cancel(scheduledSendId, accountId?)` | `PUT /accounts/{accountId}/scheduled-sends/{scheduledSendId}/cancel`; no body | `IScheduledSend` |
| `send(scheduledSendId, accountId?)` | `PUT /accounts/{accountId}/scheduled-sends/{scheduledSendId}/send`; no body | `IScheduledSend` |

Create with `assignments.schedule(documentId, { ...assignment, send_at })` or `envelopes.schedule({ ...envelope, send_at }, accountId?)`. `send_at` accepts an ISO 8601 timestamp (offsetless means UTC) or integer Unix seconds, from one hour to 90 days ahead according to the server clock. Each non-null expiration must be at least two hours after `send_at`. Scheduling validates methods, plan features and workspace signer membership, but charges and sends nothing. A document can have one pending/processing scheduled send. Sending it separately causes the queued request to fail later.

```ts
const pending = await client.assignments.schedule('example_document', {
  method: 'virtual',
  signers: [{ id: 'example_signer', sign_as: 'Witness' }],
  send_at: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(),
  expires_at: null,
  max_total_credits: 0,
});
await client.scheduledSends.list({ document_id: 'example_document' });
await client.scheduledSends.cancel(pending.id);
```

Every mutation returns this unwrapped shape (IDs and timestamps shown are synthetic):

```json
{
  "resource": "scheduled_send",
  "id": "example_schedule",
  "type": "assignment",
  "document_ids": ["example_document"],
  "status": "pending",
  "send_at": "2027-01-01T12:00:00Z",
  "next_attempt_at": null,
  "assignment_id": null,
  "envelope_id": null,
  "failure_reason": null,
  "created_at": "2027-01-01T09:00:00Z",
  "processed_at": null
}
```

`next_attempt_at` gives the next attempt time for a pending send postponed by the daily signer email limit. It is null for sends that were never postponed. `type` is `assignment | envelope`; `status` is `pending | processing | sent | cancelled | failed`. `assignment_id`/`envelope_id` identify the successful result. Deleted documents leave `document_ids`; deleting an envelope clears `envelope_id`. `failure_reason` contains the Portuguese refusal when failed; `processed_at` marks sending, failure or cancellation. The worker checks due sends every five minutes, using the original member's permissions and current balance; failures notify that member, or active owners if the member left. No retry is performed by the SDK.

`cancel` and `send` require pending status, otherwise 409. Sending now rechecks the create operation's rules and credit ceiling, sends invitations and can charge credits. A refusal leaves the request pending without a failure email; inspect it before retrying. OAuth requires `documents:write` even to list, because failure details can reveal billing or membership state. CLI: `assignments schedule <documentId> --data <json>`, `envelopes schedule --data <json>`, and `scheduled-sends list|cancel|send`; cancel/send confirm unless `--yes`.

## Signers (`client.signers`)

| SDK method | HTTP operation | Resolves to |
| --- | --- | --- |
| `create(payload, accountId?, { idempotencyKey? }?)` | [`POST /accounts/{accountId}/signers`](./api-reference.md#create-signer) | `ISigner` |
| `get(signerId, accountId?)` | [`GET /accounts/{accountId}/signers/{signerId}`](./api-reference.md#get-signer) | `ISigner` |
| `list(params?, accountId?)` | [`GET /accounts/{accountId}/signers`](./api-reference.md#list-signers) | `ISignerListResponse` |
| `update(signerId, payload, accountId?)` | [`PUT /accounts/{accountId}/signers/{signerId}`](./api-reference.md#update-signer) | `ISigner` |
| `delete(signerId, accountId?)` | [`DELETE /accounts/{accountId}/signers/{signerId}`](./api-reference.md#delete-signer) | `IEmptyResult` (`unknown[]`) |
| `findByEmail(email, accountId?)` | SDK helper over `list({ search: email })` | `ISigner | null` |

Create payload: `{ full_name: string; email?; whatsapp_phone_number?; government_id?; phone?; cpf?; metadata? }`. Update payload: `{ full_name?; email?; whatsapp_phone_number?; phone?; government_id?; cpf?; cancel_previous_links? }`. `cancel_previous_links: true` invalidates the links already sent to the signer (CLI `signers update --cancel-previous-links`). `government_id` accepts CPF or numeric/alphanumeric CNPJ and is forwarded unchanged for server normalization. `phone`, create-time `cpf`/`metadata`, and update-time `cpf` are compatibility extensions; the `cpf` alias retains its digit-only normalization. New integrations should use the published fields. Creation is idempotent by exact case-insensitive email when email is supplied; full-name-only signers are valid. Existing email matches are reused without updating their government ID; call `update` explicitly when needed. Update `email`, `whatsapp_phone_number` and `government_id` with `null` or `""` to clear them; omitted values stay unchanged. `findByEmail` requests the server maximum of 50 records per page so a capped page cannot end its search early. List params support published `search` and `sort?: 'full_name' | '-full_name' | 'updated_at' | '-updated_at'`; other sort fields are rejected locally.

For signer creation, handoff and nonempty updates, send WhatsApp numbers as strings containing digits. The API normalizes the number. The upload helper checks the contact before uploading the PDF.

## Signer-side flows (`client.signerDocuments`)

These methods use the private `signer-access-code` and strip the workspace API key or bearer header. Token-based certified-copy downloads use the private download token instead. `listAsOwner` and `searchAsOwner` call the same routes with the client's API key or bearer token instead; the signer must belong to that workspace. For email or WhatsApp verification, obtain the access code from the verification link and the OTP from the same message. An invitation containing only a document ID and recipient is not an access code. Call `self` and `getAssignment` to confirm the signer and document before submitting a decision; keep each document's verification credentials together.

| SDK method | HTTP operation | Resolves to |
| --- | --- | --- |
| `getCurrent(signerId, accessCode, params?)` | [`GET /signers/{signerId}/document`](./api-reference.md#get-signers-document) | `ISigningDocument` |
| `list(signerId, accessCode, params?)` | [`GET /signers/{signerId}/documents`](./api-reference.md#list-signers-documents) | `IDocumentListResponse` |
| `listAsOwner(signerId, params?)` | [`GET /signers/{signerId}/documents`](./api-reference.md#list-signers-documents) with owner credentials | `IDocumentListResponse` |
| `search(signerId, search, accessCode, params?)` | [`GET /signers/{signerId}/documents/search`](./api-reference.md#search-signers-documents) | `IDocumentListResponse` |
| `searchAsOwner(signerId, search, params?)` | [`GET /signers/{signerId}/documents/search`](./api-reference.md#search-signers-documents) with owner credentials | `IDocumentListResponse` |
| `download(signerId, documentId, artifact, accessCode?)` | [`GET /signers/{signerId}/documents/{documentId}/download/{artifact}`](./api-reference.md#download-the-document-to-sign) | `Buffer` |
| `signMultiple(documentIds, accessCode, options?)` | [`PUT /signers/documents/sign-multiple`](./api-reference.md#sign-multiple-documents) | `unknown[]` |
| `declineMultiple(documentIds, reason, accessCode)` | [`PUT /signers/documents/decline-multiple`](./api-reference.md#decline-multiple-documents) | `unknown[]` |
| `getWorkflow(accessCode)` | [`GET /signers/workflow`](./api-reference.md#read-the-verified-participants-role-and-hand-off-scope) | `ISignerWorkflow` |
| `approve(accessCode, options?)` | [`POST /signers/approve`](./api-reference.md#approve-the-current-document-without-signing) with optional `{ scrolled_to_end: boolean }` | `IEmptyResult` |
| `handoff(accessCode, payload)` | [`POST /signers/handoff`](./api-reference.md#transfer-the-pending-documents-to-a-new-recipient-once) with `IHandoffPayload` | `IEmptyResult` |
| `self(accessCode)` | [`GET /signers/self`](./api-reference.md#get-current-signer) | `ISignerSelf` |
| `acceptTerms(accessCode)` | [`PUT /signers/accept-terms`](./api-reference.md#accept-terms-signer) | `ISignerTermsAcceptance \| IStatusResponse` |
| `setLanguage(accessCode, language)` | [`PUT /signers/language`](./api-reference.md#choose-the-signers-language) with `{ language }` and signer access code | `{ language: 'pt-BR' \| 'en' }` |
| `stopReminders(accessCode)` | [`PUT /signers/stop-reminders`](./api-reference.md#stop-automatic-reminders-signer); no body, idempotent | `IEmptyResult` (`unknown[]`) |
| `verifyCode(payload: IVerifySignerCodePayload)` | [`POST /verify`](./api-reference.md#verify-signer-code-otp); email or WhatsApp OTP | `IEmptyResult \| IStatusResponse` |
| `verifyEmail(payload: IVerifySignerCodePayload)` | Compatibility alias for `verifyCode` | `IEmptyResult \| IStatusResponse` |
| `getIdentityVerification(accessCode)` | [`GET /signers/identity-verification`](./api-reference.md#identity-document-verification-status) | `IIdentityVerificationState` |
| `startIdentityVerification(accessCode, payload)` | [`POST /signers/identity-verification`](./api-reference.md#start-identity-document-verification) | `IIdentityVerificationSession`; payload is `{ consent: true }` |
| `startCertificate(accessCode, documentId?, options?)` | [`POST /signers/certificate/start`](#icp-brasil-a1a3-certificates) | `ICertificateStartResponse` (`{ token: string }`) |
| `completeCertificate(accessCode, token, documentId?, options?)` | [`POST /signers/certificate/complete`](#icp-brasil-a1a3-certificates) | `ICertificateCompleteResponse` (`{ signerName: string }`) |
| `confirmData(documentId, accessCode, payload)` | [`PUT /documents/{documentId}/signers/confirm-data`](./api-reference.md#confirm-signer-data) | `ISigner \| IEmptyResult` |
| `uploadSignature(accessCode, image, options?)` | [`POST /signature`](./api-reference.md#upload-signature-image) | `IEmptyResult \| IStatusResponse` |
| `downloadSignature(accessCode, imageType?)` | [`GET /signature/{type}`](./api-reference.md#download-signature-image) | `Buffer` |
| `getAssignment(accessCode, hasAcceptedTerms?, params?)` | [`GET /sign`](./api-reference.md#view-document-to-sign) | `ISigningDocument` |
| `sign(documentId, assignmentId, accessCode, entries, options?)` | [`POST /documents/{documentId}/assignments/{assignmentId}`](./api-reference.md#sign-assignment-items) | `Record<string, unknown>` |
| `decline(documentId, assignmentId, accessCode, reason)` | [`PUT …/reject`](./api-reference.md#reject-decline-assignment) | `unknown[]` |

`confirmData` accepts `{ email?, whatsapp_phone_number?, has_accepted_terms? }`. The API ignores the compatibility fields `full_name` and `government_id`; the sender sets those with `signers.update`. `uploadSignature` accepts a non-empty image `Buffer` plus `{ imageType?: 'signature' | 'initial'; contentType?: string; reuse?: boolean }`. A completed signature keeps the signature/initial images stored when it was completed; replacing an image affects later signatures, not already completed ones. Each signing entry is `{ itemId, fieldId, pageId, value }`.

`confirmData` preflights `GET /documents/{documentId}` with the signer code: `/sign` is blocked until certificate data and terms are confirmed. `sign` and `decline` preflight `getAssignment(accessCode, undefined, { document_id: documentId })`, enabling selection of another document of the same envelope and checking the returned document/assignment IDs before writing. These methods make one additional GET request. For virtual assignments, confirm the signer's data and then call `sign(documentId, assignmentId, accessCode, [])`. Collect assignments require a non-empty array with the actual assignment item, field, and page IDs. Signing resolves to the server's assignment result; poll document details until `certificated` before downloading final artifacts.

Each request below includes `?signer-access-code=<private-access-code>`. These are complete example bodies and SDK results for production:

| Operation | Request body | SDK result |
| --- | --- | --- |
| `PUT /signers/accept-terms` | No body; submit only after the signer accepts the terms. | `{ "full_name": "Ana Lima", "email": "ana@example.com", "has_accepted_terms": true }` (`email` may be `null`) |
| `POST /verify` | `{ "verification-code": "123456" }` | `[]` |
| `PUT /documents/{documentId}/signers/confirm-data` | `{ "email": "ana@example.com", "has_accepted_terms": true }` | `[]` |
| `POST /signature` | Raw PNG bytes with `Content-Type: image/png`; also pass `type=signature&reuse=false` in the query. | `[]` |

An empty result is successful acknowledgement, not a signer profile. Use `self(accessCode)` afterward when you need the updated profile, terms acceptance, or signature flags. The response types retain the published status/profile alternatives without converting or fabricating response fields.

To require scrolling, set `require_scroll_to_end: true` at assignment creation or scheduling, `requireScrollToEnd: true` on `uploadAndRequestSignatures`, or `--require-scroll-to-end` on `send` or `assignments create`. False, null and omission leave signing unchanged. Read the requirement on an open code with `getAssignment(code, undefined, { expand: 'require_scroll_to_end' })` or `signer assignment --expand require_scroll_to_end`. Use `envelope,require_scroll_to_end` for both expansions.

To require a drawn signature on virtual documents, set `require_signature_image: true` when creating or scheduling an assignment, creating a document from a template, or creating or scheduling an envelope. `uploadAndRequestSignatures` takes `requireSignatureImage: true`. The CLI flag is `--require-signature-image` on `send`, `assignments create` and `documents create-from-template`. The signer uploads the image with `uploadSignature` before signing; an image saved for an earlier document counts. Without one, `sign` and `signMultiple` return HTTP 400 `SignatureMissing`. Digital certificate signers are exempt, and `collect` always needs an image. An envelope applies the setting to every document, including those added later.

After the signer has scrolled through every selected document, pass `{ scrolledToEnd: true }` as the final options argument to `sign`, `signMultiple` or the two certificate operations. Pass `undefined` for an omitted certificate document ID. The CLI flag is `--scrolled-to-end`. This sends `scrolled_to_end=true` in the query. The certificate records the declaration. Without it, a required document returns HTTP 400 `ScrollToEndRequired` before any selected document is signed.

`getCurrent` accepts `{ expand: "envelope" }`; `getAssignment` additionally accepts `document_id` for another document of the same envelope. List/search params are `{ page?, per_page?, status?, method?, tags?, search?, sort?, envelope_id? }`, and search takes its text as an argument. The API ignores `tags` with a signer code. CLI `signer documents` and `signer search` accept `--status`, `--method`, `--tags`, `--envelope`, `--sort`, `--page` and `--per-page`. The API carries email/WhatsApp verification across documents of that envelope. `ISigningDocument` exposes `current_signer`, `is_signer_access_closed`, and `certified_copy`; closed links return only identity and copy state, and other signer operations return 410. Code closure occurs 30 minutes after this signer's work is done across the envelope. Assignment details contain only this signer's items, without other signers or their private links.

The legacy `download` signature is retained, but the current API permits only `original` with an access code; without one it redirects to an expired-link page, which the SDK rejects rather than following. Supplied codes get a `/signers/self` identity preflight. Use `downloadCertifiedCopy` for completed PDFs.

| SDK method | HTTP operation and request | SDK response |
| --- | --- | --- |
| `getTheme(accessCode)` | `GET /sign/theme`, no body | `IAccountTheme` |
| `downloadLogo(accessCode)` | `GET /sign/logo`, no body | Image `Buffer`; 404 if absent |
| `resendCertifiedCopy(accessCode, documentId?)` | `POST /sign/certified-copy`; no body or `{ document_id }` for an envelope document | `ICertifiedCopyResponse` |
| `downloadCertifiedCopy(token, artifact?)` | `GET /signers/downloads/{token}`; `artifact: "pades"` selects `/pades`; default `"certificated"` | PDF `Buffer` |
| `resendDownloadLink(token)` | `POST /signers/downloads/{token}/resend`, no body | `ICertifiedCopyResponse` |

Certified-copy requests deliver to the original signing contact, never an arbitrary recipient. The result is `{ available: boolean, notification_method: "Email" | "Whatsapp", sent_to: string, resends_left: number | null }`. Completion links last seven days and re-sent links last 30 minutes. Use `signer download-copy --artifact pades` for the [PAdES PDF](./api-reference.md#download-the-pades-version-from-a-sent-link) when available. A missing PAdES version returns 404. Email allows one resend every two minutes and ten per 24 hours; WhatsApp allows one resend per signature request. `sent_to` is masked. See the [HTTP reference](./api-reference.md) for refusal payloads. Expired download URLs return 302, surfaced as `ApiError`; the SDK never follows the redirect. CLI `signer certified-copy`, `download-copy`, and `resend-download-link` use `ASSINAFY_SIGNER_ACCESS_CODE` or `ASSINAFY_DOWNLOAD_TOKEN`. Theme and logo need no owner credential. Protect download URLs and the resulting files as private documents.

Before verification, `signer language en-US` saves `en` for the signing page and subsequent messages in this workspace. The signer can also select `pt-BR`. A signer with no saved choice has `language: null` and receives Brazilian Portuguese emails.

### Approvals and recipient changes

On a paid plan, use the same participant list for the estimate and the assignment. Each approver must be a distinct workspace contact, separate from the signers. Supply at least one signer ID even for an estimate with reviewers. Verification defaults to Email and also supports Whatsapp. The sender can allow a one-time handoff independently of approvals.

```ts
const request = {
  signers: [{ id: 'example_signer' }],
  approvers: [{ id: 'example_reviewer', verification_method: 'Email' as const }],
  allow_handoff: true,
};
const estimate = await client.assignments.estimateCost('example_document', request);
if (!estimate.has_sufficient_resources) throw new Error('Insufficient resources');
const assignment = await client.assignments.create('example_document', {
  ...request, max_total_credits: estimate.total_credits,
});
```

These calls return the [cost estimate](./api-reference.md#estimate-assignment-cost) and [assignment](./api-reference.md#create-assignment-request-signatures). Scheduling adds `send_at`. The upload helper accepts `approvers` and `allowHandoff`. CLI commands `assignments create`, `assignments estimate-cost` and `send` accept `--approvers` with a JSON array and `--allow-handoff`. A review has no signature field. The separate `sign_as: "Approve"` capacity still requires a signature.

After OTP verification, read `signer workflow` with the participant’s private code. The three participant operations send only the `signer-access-code` query parameter for authentication. Each row shows the full JSON request and the SDK result after unwrapping `data`.

| Action | Request body | Result |
| --- | --- | --- |
| `getWorkflow(code)` for a reviewer | None | `{"role":"approver","handoff":null}` |
| `approve(code, { scrolledToEnd: true })` | `{"scrolled_to_end":true}` | `[]` |
| `getWorkflow(code)` for an eligible signer | None | `{"role":"signer","handoff":{"documents":[{"id":"example_document","name":"Agreement.pdf"}],"channels":["Email"],"credits":0}}` |
| `handoff(code, payload)` | `{"document_ids":["example_document"],"full_name":"Example Recipient","reason":"Authorized representative","email":"recipient@example.com"}` | `[]` |
| `previewReplacement("example_document", "example_signer")` | None | `{"documents":[{"id":"example_document","name":"Agreement.pdf"}],"channels":["Email"],"credits":0}` |
| `replaceSigner("example_document", "example_signer", payload)` | `{"document_ids":["example_document"],"signer_id":"example_replacement","reason":"New director","max_total_credits":0}` | `[]` |

**Reviewer.** Read the document before deciding. Use `signer approve` to approve without signing. The default body is `{}`. Pass `--scrolled-to-end` only after reaching the end. Approval carries this declaration in JSON. Every reviewer must approve before the first signing step. A rejection with `decline(documentId, assignmentId, code, reason)` stops the request.

**Signer.** A null `handoff` means transfer is unavailable. Only eligible verified Email or Whatsapp signers can transfer. Embedded, certificate and biometric requests are excluded. Supply a new recipient with the contact details required by `channels`. For Whatsapp use `"whatsapp_phone_number":"+5500000000000"`. The original invitation price applies. A zero in the participant view does not guarantee a free invitation. The recipient must verify independently and cannot hand off again.

**Sender.** Use the original sender’s workspace credentials to preview and replace a pending signer. Choose a different existing contact. Review the cost and pass the preview’s `credits` as `max_total_credits` to cap the invitation charge. A future step retains its place and sends no invitation until it opens.

```bash
# Sender
assinafy assignments preview-replacement example_document example_signer --json
assinafy assignments replace-signer example_document example_signer \
  --new-signer-id example_replacement --document-ids example_document \
  --reason 'New director' --max-total-credits 0 --json

# Separate participant session with ASSINAFY_SIGNER_ACCESS_CODE
assinafy signer workflow --json
assinafy signer handoff --document-ids example_document --full-name 'Example Recipient' \
  --email recipient@example.com --reason 'Authorized representative' --json
```

Both transfers require a plain-text reason of 1–255 characters and every pending document ID in the exact order returned. An envelope transfers only outstanding documents. The transfer preserves existing signatures and fields and expires the old pending links. The CLI asks for confirmation before approval or transfer unless given `--yes`. On 409 read the current state and review the new scope before acting. A 403 can indicate plan or role restrictions. A missing pending participant returns 404. A revoked code returns 401 and a closed signing link returns 410.

### Email and WhatsApp verification

Assignment and template signer descriptors use the same combinations:

| `verification_method` | `notification_methods` | Signer requirement |
| --- | --- | --- |
| `Email` | `["Email"]` | Email address |
| `Whatsapp` | `["Whatsapp"]` | `whatsapp_phone_number` and an eligible paid workspace |
| `DigitalCertificate` (A1 or A3) | `["Email"]` or `["Whatsapp"]` | CPF/CNPJ in `government_id`, matching certificate, delivery contact, and the Digital Certificate workspace feature |
| `IdDocumentFaceMatchBasic` | `["Email"]` or `["Whatsapp"]` | Valid CPF in `government_id`, delivery contact, the ID Document + Face Match feature, and explicit biometric consent |

Choose one notification channel. With neither field specified, the API defaults to Email; with only one specified, it infers the other. Estimate cost before creating assignments, including those created from templates: WhatsApp notifications and certificate signatures consume credits. Each certificate signer must be alone in its signing step.

`IVerifySignerCodePayload` is `{ signerAccessCode: string; verificationCode: string }`. Keep the OTP as a string to preserve leading zeroes. Email and WhatsApp use the same verification endpoint and response; the access code identifies the channel and document.

```ts
// Optional: email a new one-time access token (email channel only; sends a message).
await client.documents.sendToken('example_document', 'signer@example.com');

// Use the private link and OTP from the selected channel's same message.
await client.signerDocuments.verifyCode({
  signerAccessCode: 'example_access_code',
  verificationCode: '012345',
}); // [] on production success
```

The token request body is `{ "channel": "email", "recipient": "signer@example.com" }` and the response data is `{ "document": { "resource": "document", "id": "example_document", "name": "Contract.pdf", "page_count": 3, "created_by": "Example User" }, "channel": "email", "recipient": "signer@example.com" }`. WhatsApp-verified signers receive their code in the WhatsApp invitation itself. Verification sends `{ "verification-code": "012345" }` with `?signer-access-code=example_access_code`; a successful envelope `{ "status": 200, "message": "", "data": [] }` resolves to `[]`. Invalid codes surface as `ApiError` with the server's status and message. `verifyEmail` remains a compatible alias. Continue with data confirmation and virtual/collect signing as described above.

### Biometric identity verification

Use `IdDocumentFaceMatchBasic` for government-ID photos, a photo of the signer holding the ID, and liveness. Create or explicitly update the signer with a valid CPF in `government_id`, estimate cost, and create the assignment with either notification channel. Assignment, template, estimate, and `uploadAndRequestSignatures` signer descriptors accept this method. The provider collects biometric data on its hosted page; these SDK endpoints do not upload biometric images.

1. Read `signerDocuments.self(accessCode)` and its `verification_method`. Present the document, terms and biometric consent to the signer.
2. Read `getIdentityVerification(accessCode)`. Start only when `can_start` is true and the signer consents, using `startIdentityVerification(accessCode, { consent: true })`.
3. Open the returned `url` exactly as received, including any `#t=` fragment. It is a private bearer link: never log it or persist it in browser storage. Read status again after capture.
4. `Pending` retains the existing capture link. Only `Expired` permits another session; `Declined` and `Abandoned` require a new document and assignment. Resending an invitation does not replace a live session; restarts do not charge a second per-signer fee.
5. `Approved` and `InReview` let the signer continue to data confirmation and virtual/collect signing. `InReview` holds certification, not signing; when everyone has signed, the document remains `pending_identity_review` until the account decides.
6. The account reads `assignments.getIdentityVerification(documentId, assignmentId, signerId)`. While `InReview`, `downloadIdentityVerificationImage(..., name)` accepts `document_front`, `document_back`, `document_pdf` or `face` from the review's `images`. It returns JPEG/PNG/PDF bytes; images return 404 after the review closes. Protect downloaded evidence under your retention policy.
7. Submit `reviewIdentityVerification(..., { decision: 'Approved' | 'Rejected', note?: string | null })`. Notes allow at most 2,000 Unicode characters, are recorded and sent to the provider, and stay hidden from the signer. Approval allows certification after all signatures and reviews complete. Rejection cancels the document as `rejected_by_user` and notifies signers and copy receivers. Writes are never retried automatically.

Signer requests and complete unwrapped responses:

```http
GET /v1/signers/identity-verification?signer-access-code=example_access_code
```

```json
{ "can_start": true, "status": null, "url": null, "expires_at": null, "completed_at": null }
```

```http
POST /v1/signers/identity-verification?signer-access-code=example_access_code
Content-Type: application/json

{ "consent": true }
```

```json
{ "id": "example_verification", "url": "https://example.com/capture#t=example_secret", "expires_at": null }
```

`status` is `Pending`, `InReview`, `Approved`, `Declined`, `Expired`, `Abandoned` or `null`. `url` is the existing capture URL only while Pending, otherwise null; `expires_at` and `completed_at` are nullable timestamps. Missing consent, a live session, invalid access codes, or unavailable features surface through the shared `ValidationError`/`ApiError` contract. Both signer methods strip owner headers.

Account GET/review responses resolve to this complete `ISignerIdentityReview` shape (all sensitive values below are synthetic):

```json
{
  "id": "example_verification",
  "status": "InReview",
  "verification_method": "IdDocumentFaceMatchBasic",
  "reason_codes": [{ "code": "NAME_MISMATCH", "description": "Name differs" }],
  "evidence_available": true,
  "expected": { "name": "Example Signer", "cpf": "00000000000" },
  "document": { "type": "CNH", "name": "Example Name", "cpf": "00000000000" },
  "matches": { "cpf": true, "name": 0.52, "birth_date": null },
  "checks": [{ "name": "name", "result": "review", "score": 0.52, "reasons": ["NAME_MISMATCH"] }],
  "images": ["document_front", "document_back", "face"],
  "ruleset_version": "example-rules",
  "evidence_sha256": null,
  "reviewed_by": null,
  "reviewed_at": null,
  "review_note": null,
  "completed_at": null
}
```

`expected`, `document`, `matches`, `reviewed_by`, timestamps, ruleset and evidence hash can be null. `reviewed_by` becomes `{ id, name }` after a review. Unknown provider reason codes retain their descriptions. `evidence_available: false` means the provider has no summary or it has not been fetched; direct approvals expose evidence on the `signer_identity_verified` activity instead. The [published review operation](./api-reference.md#decide-signer-identity-review) gives full HTTP envelopes and error responses.

CLI: `signer identity-status`, `signer identity-start --consent`, `assignments identity-verification <documentId> <assignmentId> <signerId>`, `assignments identity-image … --name face --output evidence.bin`, and `assignments review-identity … --decision Approved|Rejected [--note ...]`. Review decisions require confirmation or `--yes`; evidence downloads require an explicit output path and `--force` to overwrite.

### ICP-Brasil A1/A3 certificates

Both A1 and A3 use `verification_method: "DigitalCertificate"`; they are not separate API method names. Assinafy's [signing documentation](https://api.assinafy.com.br/v1/docs) directs these signers to the certificate handshake. The two routes below follow the deployed [Assinafy signing application](https://app.assinafy.com.br), which supplies their request and response shapes; they are not yet OpenAPI paths and availability on other deployments may differ.

1. Create or select the signer and set their CPF/CNPJ with `signers.update(signerId, { government_id })`. An existing signer returned by `create` is reused without updating their data. Configure an eligible workspace, estimate cost, then create a `virtual` assignment with `DigitalCertificate` and one delivery channel. Use contiguous steps beginning at `1`, with each certificate signer alone in their step. The same descriptor works for template roles only when the template has no placed signer fields.
2. Obtain the private signer access code through the delivered link. Load `self` and `getAssignment` to confirm the identity and document. Present the document and terms; call `acceptTerms` only after the signer agrees.
3. Call `startCertificate(accessCode, documentId?, options?)` and retain its operation token with that signer session.
4. On the signer's device, use an initialized Web PKI browser client to select their A1 certificate or A3 device and execute `pki.signWithRestPki({ thumbprint, token })`. Wait for its success callback. The private key, PFX password, and device PIN stay with the local certificate provider.
5. Call `completeCertificate(accessCode, token, documentId?, options?)` with the **same operation token**, only after Web PKI succeeds. This returns the certificate signer's name. The API validates the certificate against the required CPF/CNPJ; normal `sign` and `signMultiple` do not perform certificate signing.
6. Track document status until `certificated`, then download `pades` or `bundle`. The PAdES artifact exists only for documents with certificate signatures.

The SDK exposes the server handshake. Browser certificate selection, the Web PKI extension/native component, and signer approval belong to the signing application. For the hosted experience, use the Assinafy signing page reached through the invitation; no separate CLI certificate driver is required.

`startCertificate` sends this complete request, with no owner API key or bearer token:

```http
POST /v1/signers/certificate/start?signer-access-code=example_access_code
Content-Type: application/json

{ "signer-access-code": "example_access_code" }
```

Example HTTP 200 response:

```json
{ "status": 200, "message": "", "data": { "token": "example_operation_token" } }
```

The SDK unwraps it to `ICertificateStartResponse`: `{ token: "example_operation_token" }`.

After the browser signs the operation, `completeCertificate` sends:

```http
POST /v1/signers/certificate/complete?signer-access-code=example_access_code
Content-Type: application/json

{ "signer-access-code": "example_access_code", "token": "example_operation_token" }
```

Example HTTP 200 response:

```json
{ "status": 200, "message": "", "data": { "signerName": "Example Signer" } }
```

The SDK unwraps it to `ICertificateCompleteResponse`: `{ signerName: "Example Signer" }`. Both methods reject empty credentials locally and propagate server errors through the shared `ApiError` contract. They do not retry the operation automatically. An expired access code, unsigned token, certificate mismatch, unavailable feature, or failed signing step must be resolved before continuing; inspect the document after an ambiguous network failure.

CLI equivalents use `ASSINAFY_SIGNER_ACCESS_CODE` and `ASSINAFY_CERTIFICATE_TOKEN` to keep credentials out of command arguments:

```bash
assinafy signer certificate-start --json
# Let Web PKI sign the returned token, then supply that same token securely.
assinafy signer certificate-complete --json
assinafy documents download example_document --artifact pades -o signed-pades.pdf
```

## Workspaces (`client.workspaces`)

| SDK method | HTTP operation | Resolves to |
| --- | --- | --- |
| `create(payload, { idempotencyKey? }?)` | [`POST /accounts`](./api-reference.md#create-account) | `IWorkspaceResponse` |
| `list()` | [`GET /accounts`](./api-reference.md#list-my-accounts) | `IWorkspaceListResponse` |
| `get(accountId, params?)` | [`GET /accounts/{accountId}`](./api-reference.md#get-account) | `IWorkspaceResponse` |
| `getCustomer(accountId)` | [`GET /accounts/{accountId}/customer`](./api-reference.md#get-account-identity), no body | `IAccountIdentity` |
| `updateCustomer(accountId, payload)` | [`PUT /accounts/{accountId}/customer`](./api-reference.md#update-account-identity) with `IUpdateAccountIdentityPayload` | `IAccountIdentity` |
| `usage(accountId)` | `GET /accounts/{accountId}/usage`, no body | `IAccountUsage` |
| `getDocumentRetention(accountId)` | [`GET /accounts/{accountId}/document-retention`](./api-reference.md#get-the-document-retention-period) | `IDocumentRetentionSetting` |
| `setDocumentRetention(accountId, period)` | [`PUT /accounts/{accountId}/document-retention`](./api-reference.md#set-the-document-retention-period) with `{ period }` | `IDocumentRetentionSetting` |
| `listHiddenDocuments(accountId, params?)` | [`GET /accounts/{accountId}/document-retention/hidden`](./api-reference.md#list-documents-hidden-by-retention) with `page` and `per-page` | `PaginatedResult<IHiddenDocument>` |
| `restoreDocument(accountId, documentId)` | [`PUT /accounts/{accountId}/document-retention/hidden/{documentId}/restore`](./api-reference.md#restore-a-document-hidden-by-retention) with no body | `IDocumentRetention` |
| `getNotificationPolicy(accountId)` | `GET /accounts/{accountId}/notification-policy`, no body | `INotificationPolicy` |
| `updateNotificationPolicy(accountId, payload)` | `PUT /accounts/{accountId}/notification-policy` | `INotificationPolicy` |
| `getTheme(accountId)` | [`GET /accounts/{accountId}/theme`](./api-reference.md#get-account-theme) | `IAccountTheme` |
| `downloadLogo(accountId)` | [`GET /accounts/{accountId}/logo`](./api-reference.md#download-account-logo) | image `Buffer` |
| `uploadLogo(accountId, logo, options?)` | [`POST /accounts/{accountId}/logo`](./api-reference.md#upload-account-logo) | `IAccountLogo` (`{ mime_type, version, updated_at }`) |
| `deleteLogo(accountId)` | [`DELETE /accounts/{accountId}/logo`](./api-reference.md#delete-account-logo) | `IEmptyResult` |
| `stats(accountId, params?)` | [`GET /accounts/{accountId}/stats`](./api-reference.md#account-document-kpis) | `IDocumentStatsRow[]` |
| `update(accountId, payload)` | [`PUT /accounts/{accountId}`](./api-reference.md#update-account) | `IWorkspaceResponse` |
| `delete(accountId, { force? }?)` | [`DELETE /accounts/{accountId}`](./api-reference.md#delete-account) | `IEmptyResult` (`unknown[]`) |

Owners can send `{ require_mfa: true }` to `update` or run `workspaces update <id> --require-mfa true`. Turning it on requires the owner to have two-factor authentication enabled (409 `OwnerMfaRequired` otherwise). Set it to `false` to disable the policy. Workspace responses include `require_mfa`. It affects member login in Assinafy apps and leaves API keys and third-party OAuth tokens unaffected.

Create/update payloads use `name` and `notification_sender_type?: 'User' | 'Account'`; legacy color fields remain accepted for compatibility. List/detail responses include `resource`, `id`, `name`, nullable colors, `notification_sender_type`, roles, delete permission, and `created_at`. `IAccountTheme` is `{ account_name; primary_color; secondary_color: string | null; logo: string | null }`. Logo options are `{ fileName?, contentType? }`. Statistics params are `{ granularity?: 'monthly' | 'daily'; month?: 'YYYY-MM' }`; `month` is required for daily data.

`get(accountId, { expand: "signing_features" })` adds the available verification, notification, Embed and Teams features. `usage` returns `{ type: "plan" | "custom_contract", features: Array<{ id, code, name }>, plan: string | null, documents_renewal_date: string | null, balances: { documents: { balance: number | null, limit: number | null, spent: number }, credits: { balance: number | null, limit: number | null, spent: number } } }`. Treat null balances as unlimited. These reads are also CLI `workspaces get <id> --expand signing_features` and `workspaces usage <id>`. Usage is unavailable to third-party OAuth application tokens.

Only an owner using an API key or first-party token can read or update workspace identity. Before the first save, all values including each address field are null. The first write requires `name`, `taxpayer_id` (CPF or CNPJ), `phone_number`, `email` and an `address` with `line1`, `house_number`, `neighborhood` and `postal_code`. Later writes may be partial. Optional fields include `company`, `municipal_inscription`, `state_inscription` and address fields `line2`, `city`, `state`. The response also includes `id`, `created_at` and `updated_at`. See [complete examples](./api-reference.md#update-account-identity).

Notification policy GET returns `{ editable: boolean, owners_receive_all: boolean, events: INotificationPolicyEvents }`. PUT accepts a non-empty partial `{ owners_receive_all?: boolean, events?: Partial<INotificationPolicyEvents> }`; omitted settings stay unchanged and explicit false disables that setting. The 16 event keys combine `WORKSPACE_EMAIL_CODES` and `PUSH_PREFERENCE_CODES`. Plan usage notices are personal only. Only owners may edit. Workspace false overrides a user's preference, while `owners_receive_all` still respects each owner's preferences. Identity review email is always sent; the corresponding policy key affects only push. CLI `workspaces notification-policy update example_account --data '{"owners_receive_all":false,"events":{"SignerViewed":false}}'` sends that exact body.

OAuth `account:read` permits workspace statistics; user statistics still require an endpoint-supported owner or first-party credential.

Both account and user statistics resolve to the complete published row:

```ts
interface IDocumentStatsRow {
  period: string; // YYYY-MM or YYYY-MM-DD
  documents_uploaded: number;
  documents_sent: number;
  signature_requests: number;
  signature_requests_notification_email: number;
  signature_requests_notification_whatsapp: number;
  signature_requests_verification_email: number;
  signature_requests_verification_whatsapp: number;
  signature_requests_verification_digital_certificate: number;
  signature_requests_viewed: number;
  signature_requests_completed: number;
  documents_certified: number;
}
```

Notification counters can overlap when a request uses multiple delivery channels. The three verification counters are mutually exclusive and add up to `signature_requests`.

### Document retention

Only workspace owners using an API key or first-party token can manage retention. Reading or changing the period, checking a document and keeping it require an eligible paid plan or Enterprise contract. A restricted plan returns HTTP 403 with `PlanRestricted`. Owners can list and restore hidden documents on any plan.

| CLI command after `assinafy` | Example SDK call | Example SDK result |
| --- | --- | --- |
| `workspaces retention get example_account` | `client.workspaces.getDocumentRetention('example_account')` | `{"period":null}` |
| `workspaces retention set example_account --period P12M` | `client.workspaces.setDocumentRetention('example_account', 'P12M')` | `{"period":"P12M"}` |
| `documents retention example_document` | `client.documents.getRetention('example_document')` | `{"deletes_on":"2027-01-08","kept":false}` |
| `documents keep example_document` | `client.documents.keep('example_document')` | `{"deletes_on":null,"kept":true}` |
| `workspaces retention hidden example_account --page 1 --per-page 20` | `client.workspaces.listHiddenDocuments('example_account', {page:1, per_page:20})` | `{"data":[{"id":"example_hidden","name":null,"hidden_on":"2027-01-08","erases_on":"2027-02-07"}],"meta":{"current_page":1,"per_page":20,"last_page":1,"total":1}}` |
| `workspaces retention restore example_account example_hidden` | `client.workspaces.restoreDocument('example_account', 'example_hidden')` | `{"deletes_on":null,"kept":true}` |

The period is required. Choose `P3M`, `P6M`, `P12M`, `P24M` or `P60M`. To disable future hiding, use `--period off` or pass `null` to send `{"period":null}`. The CLI asks for confirmation on set, keep and restore unless given `--yes`.

The period applies to existing finished documents too. Owners receive seven days' notice before the hiding date (`deletes_on`). Keeping a document cancels its announced hiding and exempts it from retention. **Disabling retention does not restore hidden documents.** Erasure is scheduled 30 days after hiding. It pauses on an ineligible plan and can resume immediately when eligibility returns.

Restore before erasure starts. Restoration keeps the document in its original team and exempts it from future retention. An already visible document stays unchanged. A member-deleted document returns 404 and erasure in progress returns 410. After erasure, `documents.verify(hash)` can still return `is_valid: true` with `erased_at` and a message, even though the files are gone.

## Users (`client.users`)

| SDK method | HTTP operation | Resolves to |
| --- | --- | --- |
| `self()` | [`GET /users/self`](./api-reference.md#get-the-authenticated-user) | `IUserSelfResponse` |
| `stats(params?)` | [`GET /users/self/stats`](./api-reference.md#my-cross-account-document-kpis) | `IDocumentStatsRow[]` |
| `getPushPreferences()` | `GET /users/self/push-preferences`, no body | `IPushPreferences` |
| `updatePushPreferences(payload)` | `PUT /users/self/push-preferences` | `IPushPreferences` |
| `getNotificationPreferences()` | [`GET /users/self/notification-preferences`](./api-reference.md#get-my-notification-preferences) | `INotificationPreferences` |
| `updateNotificationPreferences(payload)` | [`PUT /users/self/notification-preferences`](./api-reference.md#update-my-notification-preferences) | `INotificationPreferences` |

`IUserSelfResponse` accepts the published user object and the compatible `{ user, accounts }` envelope. Preference payloads are a non-empty partial mapping of the exported `NOTIFICATION_PREFERENCE_CODES` to booleans. The production OpenAPI publishes these routes; a lagging sandbox deployment may return route-level 404s for statistics/preferences.

Email keys: `DocumentCompleted`, `SignerDeclined`, `DocumentCancelled`, `DocumentAboutToExpire`, `DocumentExpired`, `DocumentExpirationReset`, `DocumentProcessingFailed`, `TemplateProcessingFailed`, `SignerWhatsappFailed`, `SignerEmailFailed`, `ContractRenewalNotice`, `ContractExpiring`, `ContractExpired`, `ContractRenewed`, `PlanLimitNear`, `PlanLimitReached`. The last two control monthly Free plan usage emails. For example, `client.users.updateNotificationPreferences({ PlanLimitNear: false })` sends `{"PlanLimitNear":false}` and returns all 16 booleans. Push keys (`PUSH_PREFERENCE_CODES`): `SignerViewed`, `SignerSigned`, `DocumentCompleted`, `SignerDeclined`, `DocumentAboutToExpire`, `DocumentExpired`, `SignerIdentityReviewRequired`, `SignerWhatsappFailed`.

Push reads/writes return all eight booleans. Update accepts a non-empty partial map, for example `{ "SignerViewed": false }`; CLI `users push-preferences update --set '{"SignerViewed":false}'` sends that body. These are user phone preferences, separate from email. Delivery also requires the mobile app's device registration; this Node SDK does not manage devices or implement a mobile client. OAuth application tokens cannot access user preferences; use endpoint-supported owner/first-party authentication.

## Authentication (`client.auth`)

| SDK method | HTTP operation | Request / result |
| --- | --- | --- |
| `login(email, password)` | [`POST /login`](./api-reference.md#login) | `{ email, password }` → `ILoginResponse \| IMfaChallengeResponse` |
| `socialLogin({ provider, token, has_accepted_terms })` | `POST /authentication/social-login` | Google token → `ILoginResponse` |
| `linkSocialLogin({ provider, token })` | `POST /auth/link-social-login` | Google token → `IStatusResponse` |
| `changePassword({ email, password, new_password })` | [`PUT /authentication/change-password`](./api-reference.md#change-password) | `{ email, access_token }`; existing login sessions end |
| `requestPasswordReset(email)` | [`PUT /authentication/request-password-reset`](./api-reference.md#request-password-reset) | `{ email }` |
| `resetPassword({ email, token?, new_password })` | [`PUT /authentication/reset-password`](./api-reference.md#reset-password) | `{ email }` |
| `getApiKey()` | `GET /users/api-keys` | `IMaskedApiKeyResponse`; 404 means no key |
| `deleteApiKey()` | `DELETE /users/api-keys` | `IEmptyResult` (`unknown[]`) |
| `verifyMfa({ mfa_token, code })` | `POST /authentication/mfa/verify` | `IMfaVerifyPayload` → `ILoginResponse` |
| `listMfaMethods()` | `GET /users/self/mfa` | `IMfaStatus` (`{ methods, recovery_codes_remaining }`) |
| `startTotpEnrollment(label?)` | `POST /users/self/mfa/totp` | `{ label? }` → `ITotpEnrollment` (`{ id, secret, provisioning_uri }`) |
| `confirmTotpEnrollment({ id, code, password?, reauth_code? })` | `PUT /users/self/mfa/totp/confirm` | `ITotpConfirmPayload` → `IMfaRecoveryCodes` |
| `regenerateRecoveryCodes({ password?, code? })` | `POST /users/self/mfa/recovery-codes` | `IMfaReauthPayload` → `IMfaRecoveryCodes` |
| `removeMfaMethod(methodId, { password?, code? })` | `DELETE /users/self/mfa/{methodId}` | JSON body `IMfaReauthPayload` → `{ is_mfa_enabled }` |

### Two-factor authentication

When the user has a confirmed authenticator, `login` returns `IMfaChallengeResponse` (`{ mfa_required: true, mfa_token: string }`) instead of `ILoginResponse` (`{ access_token, user, accounts }`). The challenge has no session fields; narrow the result before reading them. Exchange it within 5 minutes, once, with a 6-digit authenticator code or a recovery code:

```ts
let session = await client.auth.login('user@example.com', password);
if (!session.access_token && session.mfa_token) {
  session = await client.auth.verifyMfa({ mfa_token: session.mfa_token, code: '123456' });
}
```

Enrollment is `startTotpEnrollment` (show `provisioning_uri` as a QR code; the secret is returned only once) followed by `confirmTotpEnrollment({ id, code })`, which returns ten one-time recovery codes. Replacing a confirmed method also needs `password` or `reauth_code`. `regenerateRecoveryCodes` and `removeMfaMethod` require the current password or a live/recovery `code`; the SDK rejects a payload with neither before sending. `verifyMfa` strips owner credentials.

Login/social/reset/two-factor-verify bootstrap calls can use an unauthenticated client. The published authenticated user endpoints permit either a bearer JWT or `X-Api-Key`; use the credential type appropriate to the account and endpoint policy.

## OAuth (`client.oauth`)

| SDK method | HTTP operation / behavior | Resolves to |
| --- | --- | --- |
| `metadata()` | [`GET /.well-known/oauth-protected-resource`](./api-reference.md#oauth-20-protected-resource-metadata), at the API origin outside `/v1` | `IOAuthProtectedResource` |
| `discovery(issuer)` | `GET {issuer}/.well-known/oauth-authorization-server`; requires HTTPS and matching issuer | `IOAuthAuthorizationServer` |
| `authorize({ clientId, redirectUri, scopes })` | Discover resource/server and generate a fresh S256 verifier, state, and optional OIDC nonce | `IOAuthAuthorizationRequest` |
| `exchangeCode(callbackUrl, request, clientSecret?)` | Validate callback URI/state/issuer and submit the authorization code | `IOAuthTokenResponse` |
| `token(payload)` | [`POST /oauth/token`](./api-reference.md#exchange-a-code-refresh-token-or-subject-token-for-an-access-token), with code, refresh, or `urn:ietf:params:oauth:grant-type:token-exchange` grant (internal-service confidential clients only; requires `client_secret`, `resource`, `subject_token`, and `subject_token_type: urn:ietf:params:oauth:token-type:access_token`; issues no refresh token) | `IOAuthTokenResponse` |
| `revoke(payload)` | [`POST /oauth/revoke`](./api-reference.md#revoke-a-token) | `void` |
| `userinfo()` | `GET /oauth/userinfo`, using the current OAuth bearer token with `openid` | `IOAuthUserInfo` |

All request types, full payload examples and response shapes are in the [OAuth guide](./oauth-guide.md). `IOAuthTokenPayload` is a discriminated union: code exchange requires `code`, `redirect_uri`, and `code_verifier`; refresh requires `refresh_token`; both require `client_id` and optionally accept `client_secret` and `resource`. `IOAuthRevokePayload` requires `token` and `client_id`, with optional `client_secret` and `token_type_hint`.

Metadata, discovery, token, and revoke calls remove owner headers. UserInfo uses the configured credential; construct the client with `token` for OAuth. OAuth bodies have no Assinafy envelope. The SDK returns credentials to the caller and does not persist, retry, or automatically refresh them. A refresh response without a new `refresh_token`, or with the submitted one, throws `ValidationError` with `errors.field` set to `'refresh_token'`; do not reuse the submitted token, reconnect instead. Store authorization requests in a single-use session; serialize refreshes across workers and atomically save the rotated result. Use an OIDC library to validate ID tokens before relying on identity claims.

## Fields (`client.fields`)

| SDK method | HTTP operation | Resolves to |
| --- | --- | --- |
| `create(payload, accountId?, { idempotencyKey? }?)` | [`POST /accounts/{accountId}/fields`](./api-reference.md#create-field) | `IFieldDefinition` |
| `list(params?, accountId?)` | [`GET /accounts/{accountId}/fields`](./api-reference.md#list-fields) | `IFieldDefinition[]` |
| `get(fieldId, accountId?)` | [`GET /accounts/{accountId}/fields/{fieldId}`](./api-reference.md#get-field) | `IFieldDefinition` |
| `update(fieldId, payload, accountId?)` | [`PUT /accounts/{accountId}/fields/{fieldId}`](./api-reference.md#update-field) | `IFieldDefinition` |
| `delete(fieldId, accountId?)` | [`DELETE /accounts/{accountId}/fields/{fieldId}`](./api-reference.md#delete-field) | `IEmptyResult` (`unknown[]`) |
| `validate(fieldId, value, options?)` | [`POST …/fields/{fieldId}/validate`](./api-reference.md#validate-field-value) | `IFieldValidationResult` |
| `validateMultiple(entries, options?)` | [`POST …/fields/validate-multiple`](./api-reference.md#validate-multiple-field-values) | `IFieldValidationResult[]` |
| `listTypes()` | [`GET /field-types`](./api-reference.md#list-field-types) | `IFieldType[]` |

Create accepts `{ type, name, choices?, display?, regex?, is_required?, is_active? }`. Updates accept a subset. For `choice`, supply 2–20 distinct Windows-1252 labels of 1–100 characters without surrounding spaces, control characters, angle brackets or HTML entities. Use `display: "radio"` for buttons or `"menu"` for a dropdown (default, also selected by null). Both `is_required` and `is_active` default to true. A required checkbox must be checked. Editing choices affects future assignments. Existing assignments keep their original choices and use the current display style.

`fields create --type choice --name Plan --choices '["Monthly","Annual"]' --display radio --optional` sends `{"type":"choice","name":"Plan","choices":["Monthly","Annual"],"display":"radio","is_required":false}`. The returned `IFieldDefinition` includes the ID, choices, display and flags.

List params are `{ include_inactive?, include_standard? }`. Validation options are `{ signerAccessCode?, accountId? }`; multiple entries are `{ field_id, value }[]`. When a signer code is supplied, the SDK removes any configured owner API-key/bearer headers from that request. An explicitly empty or blank code raises `ValidationError` before any request; omit the option for owner-authenticated validation.

## Teams (`client.teams`)

All paths below start with `/accounts/{accountId}`. Use the default workspace or pass the optional account ID. See [full requests, responses and errors](./api-reference.md#teams) and [CLI options](./teams.md).

| SDK method | HTTP operation and input | Result |
| --- | --- | --- |
| `list(accountId?)` | `GET /teams` | `ITeam[]` ordered by name |
| `create(payload, accountId?, { idempotencyKey? }?)` | `POST /teams` with `{ name, visibility? }` | `ITeam` |
| `update(teamId, payload, accountId?)` | `PUT /teams/{teamId}` with `{ name?, visibility? }` | `ITeam` |
| `delete(teamId, options?)` | `DELETE /teams/{teamId}`, options `{ accountId?, teamId? }` | `{ deleted: boolean }` |
| `move(teamId, destination, accountId?)` | `PUT /teams/{teamId}/move` with `{ team_id: destination }` | `{ documents: number, envelopes: number, templates: number }` |
| `addMembers(teamId, userIds, accountId?)` | `POST /teams/{teamId}/members` with `{ user_ids: string[] }` | `{ team: ITeam, credentials: ITeamCredentialReach[] }` |
| `removeMember(teamId, userId, accountId?)` | `DELETE /teams/{teamId}/members/{userId}` | `ITeam` |
| `getMemberCredentials(userId, accountId?)` | `GET /members/{userId}/credentials` | `ITeamCredentialReach` |
| `updateMemberCredentials(userId, payload, accountId?)` | `PUT /members/{userId}/credentials` with `{ api_key?: boolean, oauth_grants?: Record<string, boolean> }` | `ITeamCredentialReach` |

`ITeam` contains `id`, `name` (1–64 characters), `visibility`, `member_ids`, `created_at` and `updated_at`. Visibility defaults to `team` for all team members. With `sender`, each sender sees their own documents. Owners see all teams. OAuth listing requires `teams:read`. Changes require an owner and, for OAuth, `teams:write`.

`ITeamCredentialReach` contains `api_key: boolean`, `oauth_grants: Array<{ id, client: string | null, workspace_wide: boolean }>` and `user_id` when adding members. True grants access to every team, false follows the member's visibility. The owner-only credentials endpoints exclude OAuth applications. Adding members with OAuth returns an empty credentials array.

Deleting a nonempty team without a destination returns 409. Pass `{ teamId: 'example_team' }` to transfer its contents or `{ teamId: null }` to make them workspace-wide (`?team_id=`). The separate move operation sends JSON null for workspace-wide visibility and leaves the team intact. CLI `teams move`, `teams delete`, `documents set-team`, `templates set-team` and `envelopes set-team` accept `--team-id` or `--unfile`. Scheduled sends retain their time. Creating or changing teams, adding members, filing into a team and widening access require the Teams feature.

## Tags (`client.tags`)

Tag names must contain 1–64 characters after trimming and collapsing whitespace. The SDK checks the normalized length and forwards the original text. This also applies to document and template tag names. Forced tag and workspace deletion require the boolean `force: true`. Strings are rejected before any request.

| SDK method | HTTP operation | Resolves to |
| --- | --- | --- |
| `list({ search?, sort?, expand?, page?, per_page? }?, accountId?)` | [`GET /accounts/{accountId}/tags`](./api-reference.md#list-tags) | `ITag[]` |
| `create({ name, color? }, accountId?, { idempotencyKey? }?)` | [`POST /accounts/{accountId}/tags`](./api-reference.md#create-tag) | `ITag` |
| `update(tagId, { name?, color? }, accountId?)` | [`PUT /accounts/{accountId}/tags/{tagId}`](./api-reference.md#update-tag) | `ITag`; `color: null` clears it |
| `delete(tagId, { force?, accountId? }?)` | [`DELETE /accounts/{accountId}/tags/{tagId}`](./api-reference.md#delete-tag) | `IDeleteTagResponse` (`{ deleted: boolean }`) |

`tags.list` returns one page: 20 tags by default, at most 50. Sort by `name`, `created_at` or `updated_at`, with a leading `-` for descending order. `expand` takes a comma-separated list of `in_use`, `documents_count`, `templates_count` and `default_for_templates_count`, and adds those values to each tag. `documents.listTags` accepts the same `expand`. The CLI exposes these as `tags list --sort --expand --page --per-page` and `documents tags --expand`.

## Templates (`client.templates`)

| SDK method | HTTP operation | Resolves to |
| --- | --- | --- |
| `list(params?, accountId?)` | [`GET /accounts/{accountId}/templates`](./api-reference.md#list-templates) | `ITemplateListResponse` |
| `setTeam(templateId, teamId, accountId?)` | [`PUT /accounts/{accountId}/templates/{templateId}/team`](./api-reference.md#move-a-template-to-a-team) with `{ team_id: teamId }` | `ITemplateListItem` |
| `get(templateId, accountId?)` | `GET /accounts/{accountId}/templates/{templateId}` | `ITemplateDetailsResponse` |
| `downloadPage(templateId, pageId, accountId?)` | `GET /accounts/{accountId}/templates/{templateId}/pages/{pageId}/download` | JPEG `Buffer` |

The last two routes are retained for platform compatibility although they are not in the published OpenAPI. Neither sends a request body. `get` unwraps the normal Assinafy envelope and returns:

```ts
interface ITemplateDetailsResponse {
  team_id?: string | null;
  resource?: string;
  id: string;
  name: string;
  document_name?: string | null;
  message?: string | null;
  status: string;
  account_id?: string;
  pages?: Array<{
    id: string;
    number: number;
    height: number;
    width: number;
    download_url: string;
    fields: Array<{
      id: string;
      field_id: string;
      role_id: string;
      label: string;
      display_settings: IDisplaySettings | unknown[] | null;
      created_at: string;
      updated_at: string;
    }>;
  }>;
  roles?: ITemplateRole[];
  tags?: IInlineTag[];
  default_document_tags?: IInlineTag[];
  created_at: string;
  updated_at?: string;
}
```

`downloadPage` returns the raw JPEG response as a Node.js `Buffer`; it does not unwrap JSON.

`templates.list` accepts pagination, `expand: "default_document_tags"`, `search`, comma-separated `status` values, `tags` (all listed tag IDs) and `sort` by `name` or `updated_at`, optionally prefixed with `-`. The default is `-updated_at`. Use `templates list --status Ready --sort=-updated_at`.

`templates set-team <id> --team-id <team>` moves a template. The creator can file it in a team they belong to. Owners can move any template or use `--unfile` (SDK `null`). OAuth requires `templates:write`. All team members can see the template even under sender visibility. Future documents inherit its team. Previously sent documents keep their visibility.

`ITemplatePage` contains document page dimensions/URL plus typed `ITemplateField[]` entries (`id`, `field_id`, `role_id`, `label`, `display_settings`, and timestamps). Template document creation accepts `editor_fields?: Array<{ field_id: string; value: string }>`.

## Webhooks (`client.webhooks`)

An account can register 1 webhook endpoint, or up to 3 on paid plans. Each endpoint has its own URL, events, active flag, and signing setting; every active endpoint subscribed to an event receives it independently. The `subscriptions` operations remain and act on the account's oldest endpoint.

| SDK method | HTTP operation | Resolves to |
| --- | --- | --- |
| `listEndpoints(accountId?, params?)` | [`GET /accounts/{accountId}/webhooks/endpoints`](./api-reference.md#list-webhook-endpoints), with optional `{ url: string }` exact-match filter | `IWebhookEndpoint[]`, oldest first |
| `createEndpoint(payload, accountId?)` | [`POST /accounts/{accountId}/webhooks/endpoints`](./api-reference.md#create-webhook-endpoint) | `IWebhookEndpointCreatePayload` → `IWebhookEndpointCreateResponse` (endpoint plus optional `secret`) |
| `getEndpoint(endpointId, accountId?)` | [`GET /accounts/{accountId}/webhooks/endpoints/{endpointId}`](./api-reference.md#get-webhook-endpoint) | `IWebhookEndpoint` |
| `updateEndpoint(endpointId, payload, accountId?)` | [`PUT /accounts/{accountId}/webhooks/endpoints/{endpointId}`](./api-reference.md#update-webhook-endpoint) | `IWebhookEndpointUpdatePayload` → `IWebhookEndpointUpdateResponse` |
| `deleteEndpoint(endpointId, accountId?)` | [`DELETE /accounts/{accountId}/webhooks/endpoints/{endpointId}`](./api-reference.md#delete-webhook-endpoint) | `IEmptyResult` (`[]`) |
| `deleteEndpointByUrl(url, accountId?)` | [`DELETE /accounts/{accountId}/webhooks/endpoints?url=…`](./api-reference.md#delete-webhook-endpoint-by-url) | `IEmptyResult` (`[]`); exact registered URL required |
| `getEndpointSecret(endpointId, accountId?)` | [`GET /accounts/{accountId}/webhooks/endpoints/{endpointId}/secret`](./api-reference.md#get-webhook-endpoint-signing-secret) | `IWebhookEndpointSecret` (`{ secret }`) |
| `rotateEndpointSecret(endpointId, accountId?, options?)` | [`POST /accounts/{accountId}/webhooks/endpoints/{endpointId}/secret/rotate`](./api-reference.md#rotate-webhook-endpoint-signing-secret) | `IWebhookEndpointSecret` |
| `register(payload, accountId?)` | [`PUT /accounts/{accountId}/webhooks/subscriptions`](./api-reference.md#update-webhook-subscription) | `IWebhookSubscription` (oldest endpoint) |
| `get(accountId?)` | [`GET /accounts/{accountId}/webhooks/subscriptions`](./api-reference.md#get-webhook-subscription) | `IWebhookSubscription | null` |
| `inactivate(accountId?)` | [`PUT /accounts/{accountId}/webhooks/inactivate`](./api-reference.md#inactivate-webhook-subscription) | `IWebhookSubscription` |
| `listEventTypes()` | [`GET /webhooks/event-types`](./api-reference.md#list-webhook-event-types) | `IWebhookEventTypeInfo[]` |
| `listDispatches(params?, accountId?)` | [`GET /accounts/{accountId}/webhooks`](./api-reference.md#list-webhook-deliveries) | `PaginatedResult<IWebhookDispatch>` |
| `testEndpoint(endpointId, accountId?)` | `POST /accounts/{accountId}/webhooks/endpoints/{endpointId}/test`, no body | `IWebhookDispatch` |
| `retryDispatch(dispatchId, accountId?)` | [`POST /accounts/{accountId}/webhooks/{dispatchId}/retry`](./api-reference.md#retry-webhook-delivery) | `IWebhookDispatch` |

Endpoint payload: `{ url: string; email: string; events?: string[]; name?: string; is_active?: boolean; signing_enabled?: boolean }`. Update sends only the given fields and requires at least one. New or changed URLs must be HTTPS and unique within the workspace (`400`); legacy HTTP URLs remain usable for exact lookup/deletion; creating past the plan limit returns `403`. Enabling signing creates a `whsec_` secret if none exists; disabling it discards the secret. Secret read and rotation return `400` when signing is disabled. OAuth applications cannot read an existing secret, but `webhooks:write` permits rotation; rotation invalidates the previous secret immediately unless `{ keep_previous: true }` is passed. That option signs deliveries with both secrets for 24 hours and returns `previous_secret_expires_at`; another rotation replaces the one retained secret. CLI `rotate-secret --keep-previous` exposes the overlap. `testEndpoint` sends a synthetic event to the registered receiver and records its delivery; it is a write, not a connectivity read. CLI: `webhooks endpoints test <endpointId>`. Dispatches include `duration_ms` when measured.

```ts
const endpoint = await client.webhooks.createEndpoint({
  url: 'https://example.com/assinafy/webhooks',
  email: 'ops@example.com',
  name: 'ERP',
  events: ['document_ready', 'signer_signed_document'],
  signing_enabled: true,
});
const { secret } = endpoint;
// Store `secret` in your receiver's secret manager.
```

When signing is enabled, endpoint creation returns `secret` once, including to OAuth applications. Enabling signing on an existing endpoint also returns its new secret once (`IWebhookEndpointUpdateResponse`); list/get responses omit it. OAuth applications can rotate a lost secret with `webhooks:write`. The CLI prints returned secrets in human and JSON output; store that output securely. `webhooks endpoints list --url <url>` and `delete-by-url --url <url> [--yes]` match the exact registered URL, including its query string. Deletion returns 404 if no endpoint matches. Existing endpoint-ID and subscription methods remain supported.

Registration payload: `{ url: string; email: string; events?: string[]; is_active?: boolean }`. When `events` is omitted on `register` or `createEndpoint`, the SDK uses `document_ready`, `document_prepared`, `signer_signed_document`, `signer_rejected_document`, and `document_processing_failed`; pass `[]` deliberately for none. Dispatch filters extend pagination with `{ endpoint_id?, event?, delivered?, from?, to?, sort?: 'created_at' | '-created_at' | 'delivered' | '-delivered' }`. Dispatch records include `endpoint_id`. Dispatch `search` is unsupported and rejected locally. Retrying re-sends only to that entry's endpoint and requires the endpoint to be active. There is no delete-subscription operation; delete a specific endpoint with `deleteEndpoint` or deactivate the oldest with `inactivate`.

Decline operations require a non-empty reason of at most 2,000 Unicode characters. `signers.findByEmail` follows pagination metadata until an exact case-insensitive email match is found or the search is exhausted; when a response carries no pagination metadata a partial page ends the search, and the scan is bounded at 100 pages.

Biometric identity status can be read with OAuth `documents:read`. Evidence downloads and review decisions are unavailable to OAuth applications; use the supported owner credential for those operations. CLI downloads create and replace files with owner-only POSIX permissions (`0600`).

## Idempotent creation

These methods accept `idempotencyKey` and send it only in the `Idempotency-Key` header: `documents.upload`, `documents.createFromTemplate`, `assignments.create`, `envelopes.create`, `signers.create`, `tags.create`, `teams.create`, `fields.create` and `workspaces.create`. The CLI option is `--idempotency-key` on the matching commands.

```ts
import { randomUUID } from 'node:crypto';

const idempotencyKey = randomUUID(); // Save it with the operation before sending.
const document = await client.documents.upload({ filePath: './contract.pdf' }, { idempotencyKey });
```

Repeat the call with the same key after a lost response to receive the original record, whatever the new body says. Use a new key for each new operation. Keys are case-sensitive. A key belongs to the document for assignments, to the workspace for envelopes and to the template for template documents. Elsewhere it belongs to the user, workspace and route. If the created record was deleted, the API returns 404. 409 `IdempotencyKeyInUse` means the first request is still running. An OAuth token needs the resource's `read` scope for the key to take effect. Without a key, `signers.create` first looks for the email and reuses an existing contact. With a key it goes straight to the API, and reuses the existing contact only if the email is taken. The SDK never retries on its own.

## Responses, pagination, errors, and binary data

- JSON responses with `data` are unwrapped from the API envelope; direct status bodies remain `IStatusResponse`. Paginated calls resolve to `{ data: T[]; meta?: { current_page?, last_page?, per_page?, total? } }`; metadata comes from `X-Pagination-*` headers.
- Binary methods resolve to Node.js `Buffer`; the SDK is not a browser package. It never writes downloaded data to disk.
- `ValidationError` means local input validation failed before a request. `ApiError` exposes `statusCode`, `responseData`, `wwwAuthenticate`, `retryAfter` and `rateLimit` (`{ limit?, remaining?, reset? }` from `X-Rate-Limit-*`); a `429` carries `Retry-After` seconds to wait before retrying, and the SDK never retries automatically. OAuth errors use `error: error_description` as the message; binary JSON error bodies are decoded before normalization. OAuth responses are flat JSON, and OAuth revocation resolves to `undefined`. `NetworkError` covers timeout/DNS/transport failures. `PartialWorkflowError` reports `documents upload --wait` or a multi-step helper that failed after creating resources and exposes `documentId` and `signerIds`. All extend `AssinafyError`, which exposes `context` and preserves `cause` where available.
- `normalizeBaseUrl(url)` is exported and removes one trailing slash. The CLI-facing guards `requireDocumentArtifactName(name)` and `requireSignerImageType(type)` are also exported.

Exported error constructors/helpers are `new AssinafyError(message, context?, { cause? }?)`, `new ApiError(message, statusCode, responseData?, { cause?, wwwAuthenticate?, retryAfter?, rateLimit? }?)`, `ApiError.fromResponse(statusCode, responseData, headers?)`, `new ValidationError(message?, errors?)`, `new NetworkError(message, { cause? }?)`, and `new PartialWorkflowError(message, { documentId?, signerIds? }, { cause? }?)`. Resource classes and all named request/response types are also exported for dependency injection and type annotations; normal applications should obtain resource instances from `AssinafyClient`.

```ts
try {
  await client.documents.get('document-id');
} catch (error) {
  if (error instanceof ApiError) {
    console.error(error.statusCode, error.responseData);
  }
}
```

## Webhook verification

Deliveries are `POST` requests with `Content-Type: application/json`, a `webhook-id` (stable across retries of the same event to the same endpoint; use it to deduplicate), a `webhook-timestamp` (Unix seconds), and, when the endpoint has `signing_enabled`, a `webhook-signature` following [Standard Webhooks](https://www.standardwebhooks.com). Any `2xx` is success. Connection failures, timeouts, `408`, `429` and `5xx` are retried up to six total attempts, about ten minutes apart; other statuses are final. Ten consecutive failed deliveries pause the endpoint. Probes run after 3, 15 and 60 minutes, then every six hours; a successful probe resumes missed events oldest first. Editing the URL or setting `is_active: true` also clears the pause. `retryDispatch` sends a manual attempt even while paused. `IWebhookEndpoint` and `IWebhookSubscription` expose `is_held`/`held_since`; dispatches include `webhook_id`, `attempt`, `kind` and `will_retry`. Delivery history is kept for seven days.

| API | Result |
| --- | --- |
| `new WebhookVerifier(secret?, { algorithm?, encoding? }?)` | Verifier keyed with an endpoint's `whsec_` secret. The options apply only to the deprecated `verify`. |
| `verifyDelivery(rawBody, headers, { toleranceSeconds?, now? }?)` | `boolean`. Checks `v1` HMAC-SHA256 over `{webhook-id}.{webhook-timestamp}.{rawBody}` with the base64-decoded secret, constant-time, against every space-separated signature entry, and rejects timestamps more than `toleranceSeconds` (default 300) from `now` (ms, default `Date.now()`). `headers` may be Node `IncomingHttpHeaders`, a plain record (case-insensitive), or Fetch `Headers`; repeated headers are rejected. |
| `verify(rawBody, signature)` | Deprecated body-only HMAC kept for existing callers; Assinafy deliveries do not use it. |
| `extractEvent(rawBody)` | Parsed `IWebhookPayload`, or `null` for invalid JSON/non-object data. |
| `getEventType(event)` | `event`/`type` string, or `null`. |
| `getEventData(event)` | First object found at `payload`, `data`, or `object`; otherwise `{}`. |

`client.webhookVerifier` uses the `webhookSecret` client option. Each endpoint has its own secret, so construct one verifier per signed endpoint.

```ts
import express from 'express';
import { WebhookVerifier } from '@assinafy/cli/api';

const verifier = new WebhookVerifier(process.env.ASSINAFY_WEBHOOK_SECRET);
const app = express();

app.post('/assinafy/webhooks', express.raw({ type: 'application/json' }), (req, res) => {
  if (!verifier.verifyDelivery(req.body, req.headers)) return res.sendStatus(401);
  const event = verifier.extractEvent(req.body);
  // Deduplicate by req.headers['webhook-id'], enqueue the work, and answer quickly.
  res.sendStatus(204);
});
```

Verify the raw bytes before parsing; re-serialized JSON does not match. The envelope is `{ id, event, message, payload, origin, created_at, subject, object, account_id }`; `subject` and `object` carry a `type` of `User`, `Signer`, `Account`, `Document`, or `Template`. Unknown fields are forward-compatible additions. Confirm business state (for example a document's status) through the API before irreversible actions.

## Contract boundaries

- Production OpenAPI publishes 175 operations. Personal API-key creation is intentionally absent from the SDK; masked lookup and revocation remain available as compatibility methods.
- Certificate start/complete are deployed production extensions, exposed by `startCertificate` and `completeCertificate` with the signing application's payloads. They supplement the 175 OpenAPI operations; the API manifest contains only published paths.
- The SDK retains the two template compatibility routes above. Both `sendToken` call forms send the email-only production body.
- Original signer artifacts require a signer code. Completed copies use private expiring download tokens. Older download call forms remain callable for compatibility; server authorization and lifecycle rules apply.
