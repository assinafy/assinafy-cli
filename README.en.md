# @assinafy/cli

_[Leia em português](README.md) · English_

The official command-line interface and Node.js SDK for the [Assinafy API](https://api.assinafy.com.br/v1/docs), a Brazilian digital-signature platform. Upload PDFs, manage signers, request signatures, track activity history, and download certified documents — from a terminal, a shell script, or an application.

The CLI is a single self-contained executable. It prints human-readable tables by default and structured JSON with `--json`, so the same commands serve both interactive use and automation. The same package exposes a fully typed SDK at `@assinafy/cli/api`; the HTTP reference covers all 175 published production operations.

## Requirements

- Node.js `>=22.12.0`. Use Node.js 26 LTS for development and publishing. CI also tests 22 and 24.
- HTTPS with TLS 1.2 or higher to reach the Assinafy API; supported Node.js versions use that minimum by default.
- An Assinafy account and an API key or consented OAuth connection (see [Authentication](#authentication)).
- Linux, macOS, or Windows. Release archives ship for `linux-x64`, `linux-arm64`, `darwin-x64`, `darwin-arm64`, `windows-x64`, and `windows-arm64`.

## Installation

### From npm

```bash
npm install -g @assinafy/cli
assinafy --help
```

Pin a published version with `npm install -g @assinafy/cli@<version>`. For occasional use, run `npx @assinafy/cli whoami`.

### From a GitHub release

Choose a published version and review its installer before running it.

```bash
ASSINAFY_VERSION=vX.Y.Z # replace with a published release tag
curl -fsSLo assinafy-install.sh \
  "https://raw.githubusercontent.com/assinafy/assinafy-cli/${ASSINAFY_VERSION}/install.sh"
less assinafy-install.sh
bash assinafy-install.sh "$ASSINAFY_VERSION"
```

On Windows, use PowerShell.

```powershell
$Version = 'vX.Y.Z' # replace with a published release tag
Invoke-WebRequest "https://raw.githubusercontent.com/assinafy/assinafy-cli/$Version/install.ps1" -OutFile .\assinafy-install.ps1
Get-Content .\assinafy-install.ps1
& .\assinafy-install.ps1 -Version $Version
```

The installers fetch the matching release archive and verify it against that release's `SHA256SUMS` before replacing the executable. They install to `~/.assinafy/bin`; set `ASSINAFY_INSTALL` to choose another directory, or `ASSINAFY_NO_PATH_UPDATE=1` to leave `PATH` untouched.

## Authentication

| Credential         | Header sent                     | Use it for                                                            |
| ------------------ | ------------------------------- | --------------------------------------------------------------------- |
| API key            | `X-Api-Key: <key>`              | Direct owner integrations and permitted account operations.           |
| OAuth access token | `Authorization: Bearer <token>` | Marketplace connections, limited to granted scopes and one workspace. |
| User JWT           | `Authorization: Bearer <jwt>`   | User sessions and permitted account operations.                       |

Generate an API key in the dashboard. A permitted user session can [inspect or revoke a key](docs/auth.md).

When two-factor authentication is enabled, `auth login` asks for an authenticator or recovery code (or reads `--mfa-code` / `ASSINAFY_MFA_CODE`); the challenge is single-use and expires after 5 minutes. `auth mfa enroll`, `confirm`, `list`, `recovery-codes`, and `remove` manage the authenticator and recovery codes.

Store the key and check access.

```bash
assinafy login    # prompts for the API key and default workspace ID
assinafy whoami   # lists the workspaces the credential can reach
```

`whoami` lists accessible workspaces and validates the credential and base URL. Confirm that your configured account ID appears in that list. Most commands are workspace-scoped, so set a default account ID during `login` (or pass `--account-id` per command) to avoid repeating it.

### OAuth marketplace connections

The official client uses PKCE S256 and a built-in public client ID. Its registered HTTPS callback is `https://integrations.assinafy.com.br/assinafy-cli/oauth-callback`.

The default scopes are `account:read documents:read documents:write templates:read templates:write webhooks:write offline_access`. Additional permissions require fresh consent. Use `--scope` to select them. Request `openid`, `profile` and `email` only with an application registered for those scopes.

For a custom application, set `ASSINAFY_OAUTH_CLIENT_ID`. Store token output in a private directory outside version control.

```bash
umask 077
assinafy oauth connect --json > tokens.json
unset ASSINAFY_API_KEY
export ASSINAFY_TOKEN="$(jq -er '.access_token' tokens.json)"
assinafy workspaces list --json
```

The command opens the system browser and waits for consent. The HTTPS return page forwards the authorization response to a temporary listener on `127.0.0.1`. The CLI validates state and issuer, closes the listener, and exchanges the code using its local PKCE verifier. Use a browser on the same computer as the CLI. Tokens travel directly between the CLI and Assinafy.

Use `--no-browser` to open the URL printed to stderr manually while keeping automatic callback reception. `--timeout` sets the browser wait from 1 to 600 seconds (default 180), `--scope` selects permissions, and `--redirect-uri` selects another registered HTTPS page implementing the relay protocol. Ctrl+C cancels the wait. Token JSON goes to stdout; protect it from logs. `connect` does not modify a profile or automatically refresh tokens.

Select the single workspace returned and set `ASSINAFY_ACCOUNT_ID`. Keep refreshes serialized per connection and store each rotated result atomically. The existing `oauth authorize` and `oauth exchange` commands also support applications with their own callbacks and confidential server credentials. The [OAuth guide](./docs/oauth-guide.md#cli-flow) documents both flows, complete payloads, token rotation, identity validation, and disconnect behavior.

## Quick start

```bash
assinafy send contract.pdf --signer "Ana Lima <ana@example.com>" --max-total-credits 0 --json
```

This uploads the PDF, waits for processing, creates or reuses the contact and sends a virtual assignment. A phone-only signer defaults to WhatsApp. The zero ceiling permits only free sends. Store the document, signer and assignment IDs. If a later step fails, use the IDs in `error.details` to inspect state before resuming. Signers may have been reused.

## The complete owner workflow

For signing order, verification methods, tags or deadlines, follow these steps with Bash and jq.

```bash
# 1. Create (or find) each signer. Creation is idempotent by email address.
SIGNER_ID=$(assinafy signers create \
  --name "Ana Lima" --email ana@example.com --json | jq -er '.id')

# 2. Upload the PDF and wait for the platform to finish processing it.
DOCUMENT_ID=$(assinafy documents upload contract.pdf \
  --name "Service agreement" --wait --json | jq -er '.id')

# 3. Check the price before spending credits.
assinafy assignments estimate-cost "$DOCUMENT_ID" --signer-ids "$SIGNER_ID" --json

# 4. Request the signatures. This is what sends the invitations.
assinafy assignments create "$DOCUMENT_ID" \
  --signer-ids "$SIGNER_ID" \
  --message "Please review and sign" \
  --expires-at "2030-12-31T23:59:59Z"

# 5. Track it.
assinafy documents progress "$DOCUMENT_ID" --json
assinafy documents activities "$DOCUMENT_ID" --json

# 6. Collect the record once every signer has completed.
assinafy documents download "$DOCUMENT_ID" --artifact certificated -o signed-contract.pdf
assinafy documents download "$DOCUMENT_ID" --artifact bundle -o signed-contract-bundle.zip
```

For ordered signing or mixed verification methods, replace `--signer-ids` with `--signers` and supply the full objects.

```bash
assinafy assignments create "$DOCUMENT_ID" --signers '[
  {"id":"sig_1","verification_method":"Email","notification_methods":["Email"],"step":1},
  {"id":"sig_2","verification_method":"Whatsapp","notification_methods":["Whatsapp"],"step":2}
]'
```

Steps start at `1` and must be contiguous. A `DigitalCertificate` signer needs a separate step. `--copy-receivers` takes signer IDs. Only contacts with email addresses receive an emailed copy.

Email verification uses `["Email"]` notifications; WhatsApp uses `["Whatsapp"]`. ICP-Brasil A1 and A3 both use `DigitalCertificate`, with either delivery channel, a matching CPF/CNPJ in `government_id`, an eligible workspace, and sufficient credits. Select one notification channel per signer. These same options work for template roles. A1/A3 signing uses `startCertificate`, the signer's local Web PKI operation, and `completeCertificate`; [complete payloads and the signing sequence](docs/sdk-reference.md#icp-brasil-a1a3-certificates) are in the SDK reference.

An empty `notification_methods` array still sends an invitation. The API infers the channel from verification and defaults to Email when neither is set.

On paid plans, supply `--approvers '[{"id":"example_reviewer","verification_method":"Email"}]'` and optionally `--allow-handoff` to both `assignments estimate-cost` and `assignments create`, or to `send`. Every reviewer must approve before signing starts. After verification, use `signer workflow` to check the role. Reviewers use `signer approve` or `signer decline`. An eligible signer can use `signer handoff` once. The original sender can use `assignments preview-replacement` and `assignments replace-signer` to select another workspace contact. See [approvals and recipient changes](docs/sdk-reference.md#approvals-and-recipient-changes).

Biometric verification uses `IdDocumentFaceMatchBasic`, either notification channel, a valid CPF in `government_id`, and the ID Document + Face Match workspace feature. Signer creation and updates accept `--government-id` for CPF or numeric/alphanumeric CNPJ and forward it unchanged for server normalization; the legacy `--cpf` alias retains digit-only normalization.

You can also start from a saved template.

```bash
assinafy templates list --json
assinafy documents create-from-template tmpl_123 --signers '[
  {"role_id":"role_1","id":"sig_1","verification_method":"Email","notification_methods":["Email"]}
]' --name "Q1 NDA"
```

If a signer needs chasing, `assignments resend <documentId> <assignmentId> <signerId>` re-sends their invitation (priced by `assignments estimate-resend-cost`), and `assignments reset-expiration` moves the deadline.

Keep the certified PDF, the certificate page, the bundle, and the `documents activities` output together as the document record. Delete only disposable documents, and only once their retention obligations are satisfied.

Uploads must be nonempty and at most 25 MiB. The API converts DOC, DOCX and ODT files to PDF. For placed fields, use `--method collect` and supply real page and field IDs in `--entries` after processing. The API can derive signers from those fields. A virtual assignment has no placed fields. See [assignment payloads](docs/sdk-reference.md#assignments-clientassignments).

Use `documents search --expand awaiting_certification` to distinguish completed signatures from available artifacts. Owners can list hidden files, keep or restore documents and set a [retention period](docs/sdk-reference.md#document-retention). Downloads are private and require `--force` to replace existing files.

## The signer side

Signers do not use your API key. The `assinafy signer` commands use a private **access code** from the signing verification link. For email or WhatsApp verification, use the link and six-digit code from the same message; an invitation containing only a document ID and recipient does not contain this credential. Set `ASSINAFY_SIGNER_ACCESS_CODE` and `ASSINAFY_VERIFICATION_CODE` privately. Confirm the signer and document before submitting a decision:

```bash
assinafy signer self                              # who the code belongs to
assinafy signer verify-code
assinafy signer workflow                          # continue below for the signer role
assinafy signer assignment                        # the document as the signer sees it
assinafy signer accept-terms
assinafy signer confirm-data "$DOCUMENT_ID" --email ana@example.com
assinafy signer upload-signature --file signature.png
ASSIGNMENT_ID=$(assinafy signer assignment --document-id "$DOCUMENT_ID" --json | jq -er '.assignment.id')
assinafy signer sign "$DOCUMENT_ID" "$ASSIGNMENT_ID" --entries '[]'
```

The example uses a virtual assignment. For collect signing, submit the actual assignment entries. Use `signer decline` with a reason to reject. `signer stop-reminders` turns off automatic reminders for this request. To email a fresh token to a pending signer, use `documents send-token <documentId> --recipient <email>`.

For A1/A3 certificates, use Assinafy's hosted signing page or integrate Web PKI with the SDK. After document review and terms acceptance, `signer certificate-start --json` returns `{ "token": "..." }`. Have the browser sign that operation on the signer's device, then set `ASSINAFY_CERTIFICATE_TOKEN` to the same token and run `signer certificate-complete --json`; it returns `{ "signerName": "..." }`. Private keys and passwords/PINs stay on the device. Wait for `certificated` status and download `--artifact pades` or `bundle`. The ordinary `sign` command does not perform this handshake. These two production routes use the signing application's payloads and are not yet OpenAPI paths.

Before estimating or creating a certificate assignment, set the signer's CPF/CNPJ with `signers.update(signerId, { government_id })`, or `assinafy signers update <signerId> --government-id '<signer-CPF-or-CNPJ>'`. The update command sends `government_id`. Creating a signer by email may reuse an existing record without updating it. Each certificate signer needs a matching certificate and an individual signing step.

For biometrics, create or explicitly update the signer with a valid CPF, estimate cost and create an `IdDocumentFaceMatchBasic` assignment. Present the document, terms and biometric-processing consent, then use the signer's private access code:

```bash
assinafy signer identity-status --json
assinafy signer identity-start --consent --json
```

Open the returned `url` unchanged, including any `#t=` fragment, and read status after capture. This is a private bearer link; keep it out of logs and browser storage. Start only when `can_start` is true. Only an `Expired` session can be replaced; `Declined` or `Abandoned` require a new document and assignment. `Approved` and `InReview` let the signer continue with data confirmation and signing. Review holds certification: after everyone signs, the document stays `pending_identity_review` until the account decides.
Evidence images are available only while the review is open. Approval releases certification after all signatures and reviews finish; `--decision Rejected` cancels the document and notifies signers and copy receivers. Decisions require confirmation or `--yes`; the private note allows at most 2,000 characters. See [complete biometric payloads and states](docs/sdk-reference.md#biometric-identity-verification).

Verification, data confirmation, and signature upload may return `[]` on success. Fetch `signer self` for the updated profile and check document progress and certified artifacts after signing. Full request and response examples are in the [signer SDK reference](docs/sdk-reference.md#signer-side-flows-clientsignerdocuments).

Single-document confirmation, signing, and decline commands verify that the access code matches the requested document and assignment before writing.

Pass the same `--idempotency-key` to `assignments create` after a lost response to recover the original request without sending or charging again. `documents upload`, `documents create-from-template` and the `create` commands for envelopes, signers, tags, teams, fields and workspaces accept it too. On paid plans, `--hide-signers` hides signers from one another and `--hide-signer-count` also hides how many there are. Use `--require-signature-image` to require a stored signature image before signing. Use `--require-scroll-to-end` on `send` or `assignments create` to require scrolling. Read `signer assignment --expand require_scroll_to_end` and pass `--scrolled-to-end` only after the signer reaches the end of each selected document. For a contact signing twice, provide two distinct `sign_as` values on the same ID and label that contact's collect fields by capacity.

Owner API credentials are stripped from every public and signer-side request, so an access-code flow can never leak your workspace key. Original signer downloads require `--access-code`; completed copies use `signer download-copy` with `ASSINAFY_DOWNLOAD_TOKEN`. Add `--artifact pades` for PAdES when available. Legacy artifact call forms remain available, subject to server restrictions.

## Envelopes and embedded signing

Use `envelopes estimate-cost|create` after uploading and processing up to 20 documents. Creation accepts an idempotency key and credit ceiling. Documents retain their own assignments and certificates. `embed origins` manages exact application origins, and `embed session` mints a private single-use iframe URL for an embedded Email/Whatsapp signer. Owner credentials stay on the backend. See [complete envelope and iframe flows](docs/sdk-reference.md#envelopes-clientenvelopes).

`workspaces usage` reads plan/balances, `workspaces notification-policy` controls workspace alerts, and `users push-preferences` controls mobile push preferences. `signer certified-copy` sends a fresh certified-copy link to the original signing contact. All request/response contracts are in the [SDK reference](docs/sdk-reference.md).

## Contract tracking (CLM)

Contract tracking adds counterparty details, value, dates, renewal settings and signed amendments to an existing document. All standard plans include it. Writes need the feature to be active. Reads remain available after it lapses. OAuth uses `documents:read` and `documents:write`.

See [contract tracking](docs/sdk-reference.md#contracts-clientcontracts) for amendments, renewals and lifecycle events. Pass the last returned `updated_at` to detect conflicting edits.

```bash
assinafy contracts set "$DOCUMENT_ID" --data '{"status":"draft","counterparty_name":"Example Company","value":1200.50,"currency":"BRL"}'
assinafy contracts get "$DOCUMENT_ID" --json
assinafy contracts list --status active --ending-within-days 30 --expand document
```

## Teams and workspaces

Use [teams](./docs/teams.md) to list teams, manage members and change access. Supply `--team-id` on `documents upload`, `documents create-from-template` or `send` to file a document at creation. Use `documents set-team`, `envelopes set-team` or `templates set-team` to move an item. Documents created from a filed template inherit its team. Moving the template affects future documents only. Without a team, or after `--unfile`, the entire workspace can see it. See [visibility and OAuth permissions](./docs/sdk-reference.md#teams-clientteams).

Owners who already use two-factor authentication can require it for member logins with `workspaces update <id> --require-mfa true`. Owners can read or update identity with `workspaces customer` and `workspaces update-customer`. Signers can choose `signer language en` or `signer language pt-BR` before verification. The choice persists for later requests in that workspace.

## Webhooks

Polling works, but webhooks are the right way to react to signing events. A workspace can register 1 webhook endpoint, or up to 3 on paid plans. Each endpoint has its own URL, events, active flag, and signing setting, and every active endpoint subscribed to an event receives it independently.

```bash
assinafy webhooks event-types                       # what the platform can send
assinafy webhooks endpoints create \
  --url https://example.com/hooks/assinafy \
  --email ops@example.com \
  --name ERP \
  --events document_ready,signer_signed_document,signer_rejected_document \
  --signing                                         # sign deliveries
assinafy webhooks endpoints list
```

Creating a signed endpoint returns `secret` once, including through OAuth; store it securely. The CLI prints it in human and JSON output. OAuth applications that lose it can rotate the secret with `webhooks:write` and store the new value. `endpoints list --url <url>` filters by the exact registered URL; `endpoints delete-by-url --url <url>` deletes by that URL and requires confirmation or `--yes`.

Verify the raw body with [WebhookVerifier.verifyDelivery](docs/sdk-reference.md#webhook-verification) before processing an event. Deduplicate with `webhook-id`. The `document_ready` event indicates the last signature. Confirm artifact availability through the API.

## Output and scripting

Human and JSON output goes to stdout. Status and errors go to stderr. Use `--json` for structured results and errors, and `--quiet` to suppress status messages.

Exit codes are `0` on success, `1` on error and `130` on Ctrl-C. Paginated JSON contains `data` and `meta`.

```bash
# Pending document IDs on the current page
assinafy documents list --status pending_signature --json | jq -r '.data[].id'

# Page through a large workspace
assinafy documents list --page 2 --per-page 50 --json | jq '.meta'
```

## Configuration

Every setting resolves as **CLI flag → environment variable → config-file profile → built-in default**. Credentials are selected together from the first level that supplies either type; an API key wins only when both types are supplied at that same level. Saving one credential type with `config set` clears the other from that profile. The CLI reads process environment variables; it does not automatically load `.env` files. The OAuth variables are listed in [.env.example](./.env.example).

Empty optional settings are ignored, including `.env.example` defaults. Configurations with invalid profile field types are ignored for reads and rejected by mutations.

| What                                              | Flag            | Environment variable  |
| ------------------------------------------------- | --------------- | --------------------- |
| API key (sent as `X-Api-Key`)                     | `--api-key`     | `ASSINAFY_API_KEY`    |
| OAuth access token or user JWT (sent as `Bearer`) | `--token`       | `ASSINAFY_TOKEN`      |
| Default account / workspace ID                    | `--account-id`  | `ASSINAFY_ACCOUNT_ID` |
| API base URL                                      | `--base-url`    | `ASSINAFY_BASE_URL`   |
| Config profile                                    | `-p, --profile` | `ASSINAFY_PROFILE`    |
| Config directory                                  | —               | `ASSINAFY_CONFIG_DIR` |

### Config file and profiles

`login` and `config set` write a private file at `~/.config/assinafy/config.json` (honouring `XDG_CONFIG_HOME`) or `%APPDATA%\assinafy\config.json` on Windows. Override its directory with `ASSINAFY_CONFIG_DIR`.

Writes go through a temp file and a rename, so an interrupted write can never truncate the file. Read-only commands warn about and ignore a malformed config; `login`, `logout`, and profile mutations refuse to overwrite it, so its contents stay recoverable.

## Command reference

Run `assinafy <command> --help` for the full flags of any command. Every command's help output is mirrored under [`docs/`](./docs), the [API reference](./docs/api-reference.md) holds the official request/response payloads for all 175 published operations, and the [SDK reference](./docs/sdk-reference.md) maps each SDK method to its operation.

Global flags accepted by every command: `--api-key`, `--token`, `--account-id`, `--base-url`, `-p, --profile`, `--json`, `-q, --quiet`. `assinafy -v` prints the version.

| Task              | Commands                                                                                                                                                         |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Prepare and send  | [send](docs/send.md), [documents](docs/documents.md), [signers](docs/signers.md), [fields](docs/fields.md), [tags](docs/tags.md), [templates](docs/templates.md) |
| Manage requests   | [assignments](docs/assignments.md), [scheduled sends](docs/scheduled-sends.md), [envelopes](docs/envelopes.md), [contracts](docs/contracts.md)                   |
| Integrate signing | [signer](docs/signer.md), [embed](docs/embed.md), [webhooks](docs/webhooks.md)                                                                                   |
| Manage access     | [teams](docs/teams.md), [workspaces](docs/workspaces.md), [users](docs/users.md), [auth](docs/auth.md), [OAuth](docs/oauth.md)                                   |
| Configure the CLI | [login](docs/login.md), [logout](docs/logout.md), [whoami](docs/whoami.md), [config](docs/config.md), [docs](docs/docs.md)                                       |

## Node.js SDK

The same package ships a typed SDK. It covers every published operation, unwraps the API envelope, and validates input before a request leaves the process.

```ts
import { AssinafyClient } from '@assinafy/cli/api';

const client = AssinafyClient.create(
	process.env.ASSINAFY_API_KEY!,
	process.env.ASSINAFY_ACCOUNT_ID!,
);

const { data, meta } = await client.documents.list({ status: 'pending_signature' });

const document = await client.documents.upload(
	{ filePath: './contract.pdf' },
	{ name: 'Service agreement', metadata: { external_id: 'order-123' } },
);
await client.documents.waitUntilReady(document.id);
```

CommonJS uses `require('@assinafy/cli/api')`. JSON `data` envelopes are unwrapped, paginated calls resolve to `{ data, meta }` built from the `X-Pagination-*` headers, downloads resolve to a `Buffer`, and status-only responses keep their documented object.

Errors are typed: `ValidationError` for local input, `ApiError` (with `statusCode`, `responseData`, `wwwAuthenticate`, `retryAfter`, and `rateLimit` from the `X-Rate-Limit-*` headers; on `429`, wait `Retry-After` seconds — the SDK never retries automatically) for HTTP failures, `NetworkError` for transport failures, and `PartialWorkflowError` when `uploadAndRequestSignatures` fails after creating resources — it exposes the `documentId` and `signerIds` that already exist so you can inspect and resume. Never automatically delete these signers: they may have been reused from other documents. For example:

Full method signatures, payload types, binary formats, and runtime caveats are in the [SDK reference](./docs/sdk-reference.md); every underlying HTTP payload is in the [API reference](./docs/api-reference.md).

## Security

- **Transport.** Clients require HTTPS, reject redirects, and reject base URLs carrying credentials, a query string, or a fragment. The SDK's `allowInsecureHttp` escape hatch is limited to loopback hosts (`localhost`, `127.0.0.0/8`, `[::1]`), so an API key can never be sent in cleartext to a remote host.
- **Credential scope.** Owner credentials are stripped from every public and signer-access-code request. Axios request configuration — which carries auth headers and bodies — is never attached to a thrown error.
- **At rest.** The config file is written `0600` inside a `0700` directory, atomically, and re-`chmod`ed on every write so a previously loose file cannot keep loose permissions.
- **On the command line.** Secret-bearing flags are visible in shell history and process listings. Prefer the hidden `login` prompt, the config file, or the environment variables listed under [Configuration](#configuration). Never put API keys, tokens, passwords, reset or provider tokens, or signer access codes in shared scripts or logs.
- **Terminal output.** Values echoed from the API are stripped of control and bidirectional-override characters before they reach a terminal line.

Report vulnerabilities per [SECURITY.md](./SECURITY.md).

## Development

```bash
npm ci
npm run typecheck && npm run lint && npm test
npm run build && npm run verify:bundle && npm run verify:api-docs
```

See [Contributing](CONTRIBUTING.md), the [release runbook](docs/releasing.md) and [SDK compatibility notes](docs/sdk-reference.md#contract-boundaries).

## License

[MIT](LICENSE). See [third-party notices](THIRD_PARTY_NOTICES.md).
