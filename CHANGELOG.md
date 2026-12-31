# Changelog

All notable changes to `@assinafy/cli` are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses
[Semantic Versioning](https://semver.org/).

## [Unreleased]

## [2.17.2] - 2026-12-31

### Fixed

- SDK password changes expose the replacement access token returned by the API.

## [2.17.1] - 2026-12-29

### Security

- A blank `team_id` on template documents is rejected again. Use null or omit it for workspace-wide visibility.

## [2.17.0] - 2026-12-29

### Added

- Hidden signers and signer count for assignments, scheduled sends, templates, envelopes, estimates and `send`.
- Idempotency key on document uploads and on signer, tag, team, field and workspace creation.
- `cancel_previous_links` on signer updates, with `signers update --cancel-previous-links`.
- Field name and requirement overrides in collect entries.
- Tag pagination, sorting and usage counts, default tags in template lists, and new signer and webhook delivery sorts.
- Webhook event names for the current event catalog.

### Changed

- Credit ceilings and `allow_handoff` accept null.
- `IAssignmentItem.signer` is typed as nullable, matching the API.

### Fixed

- The document name given on upload is applied to the document.
- Signer creation reuses the existing contact when the API reports a duplicate email.
- Cost estimates for `collect` assignments no longer require entries.
- An empty `team_id` on template documents and an empty tag `--color` reach the API.

### Security

- `--force` downloads refuse to write through a symbolic link.

## [2.16.0] - 2026-12-24

### Added

- Signature image requirement for assignments, scheduled sends, templates, envelopes and `send`.
- Idempotency key on assignment creation in the SDK and CLI.
- Status, method, tag, sort and pagination filters on document search and signer document listings.
- DOC, DOCX and ODT uploads.
- `SignerEmailFailed` email preference and workspace alert.
- Token column in `config list`.

### Fixed

- `cpf` on signer creation and `send` is stored as the signer's government ID.
- Empty `ASSINAFY_*` environment variables are treated as unset by every command.
- Document downloads with a signer code default to the original file.
- Help shown for an incomplete command keeps its line breaks.
- Workspace logo upload and deletion types match the API responses.

## [2.15.0] - 2026-12-22

### Added

- Pre-signing approval for document assignments and one-time signer handoff for documents and envelopes.
- Participants can check their role and workflow status. Senders can preview and replace a pending signer with an optional invitation credit ceiling.

### Fixed

- Assignment and template expiration accepts Unix seconds supplied as strings.
- Forced workspace and tag deletion rejects non-boolean values.
- Invalid signer contacts, invitation messages and tag names are rejected before submission.

## [2.14.0] - 2026-12-18

### Added

- Workspace retention periods, document exemptions, hidden document listings and restoration in the SDK and CLI.
- Document search expansion for pending certification and the erasure timestamp on hash verification.
- Personal email preferences for approaching and reaching the Free plan document limit.

### Fixed

- Choice fields reject labels that cannot be printed on the certificate and encoded markup before submission.

## [2.13.0] - 2026-12-17

### Added

- Template team assignment, status and tag filters, and sorting by update time.
- Choice fields with dropdown or radio display and workspace two-factor login requirements.
- Scroll requirements and explicit signer acknowledgements for signing requests.
- Signing in two capacities on one assignment and capacity selection for templates and envelopes.

### Changed

- Template creation, high-level sends and expiration updates accept Unix seconds and explicit no-expiration values.

### Fixed

- Signing progress counts completed signers when a document response omits the assignment summary.

## [2.12.0] - 2026-12-12

### Added

- Workspace teams, membership, document and envelope visibility, and member access settings in the SDK and CLI.
- Workspace identity, plan features, signer language preferences and event sorting for activity history.

### Changed

- Assignment lists support sorting by expiration or ID and can use the OAuth workspace without an explicit account ID.
- Collect assignments and estimates can derive signers from placed fields. Assignment creation accepts a null credit ceiling and an empty expiration.

## [2.11.0] - 2026-12-08

### Added

- Automatic email reminder controls for assignments and envelopes, with signer opt-out in the SDK and CLI.
- Atomic document deletion that refuses assigned documents without cancelling them.

### Fixed

- Assignment copy receivers use the current `copy_receiver_ids` request field while the SDK retains `copy_receivers` as a compatibility input.
- Assignment cost estimates send only the published estimate fields.

### Changed

- The generated production reference covers all 148 published operations with current request, response and error contracts.
- Update Biome to 2.6.10.

## [2.10.1] - 2026-12-02

### Fixed

- Workspace signing features and document statistics match the current response fields while retaining optional legacy SDK properties for compatibility.

### Changed

- The generated production reference covers all 147 published operations with current request, response and error contracts.
- Update Axios to 1.22 within the existing compatibility range.

## [2.10.0] - 2026-12-01

### Added

- Document cancellation in the SDK and CLI, retaining files and history for open documents.

### Changed

- Production scheduled sends, document watchers, signer capacities, notification history and envelope reminder estimates are documented and exposed without environment-specific labels.
- The generated production reference covers all 158 published operations with current request, response and error contracts.
- Personal API-key creation is no longer exposed by the SDK or CLI; masked lookup and revocation remain available.
- Update Axios, Node.js declarations, Biome and Vitest within the existing compatibility ranges.

## [2.9.1] - 2026-11-24

### Changed

- Update Axios, Node.js declarations and development tooling while retaining Node.js 22, 24 and 26 support.
- Align formatting with Biome 2.6 and exclude local contributor guides from package lint checks.

## [2.9.0] - 2026-11-24

### Added

- Staging scheduled assignment and envelope requests, with queue listing, cancellation and immediate sending in the SDK and CLI.
- Document watchers, signer capacities, notification delivery/open times and envelope reminder cost estimates for staging.
- Signer `sign_as` capacities in assignment creation, estimates and the upload-and-send workflow.
- Complete staging HTTP request/response reference alongside the production reference.

### Fixed

- Assignment payloads preserve explicit null expirations and signer capacities.
- Path identifiers reject non-string values before transport; assignments reject non-object bodies and blank signer IDs.

## [2.8.0] - 2026-11-11

### Added

- Envelope creation, estimates, updates, activities, downloads, reminders and document membership in the SDK and CLI.
- Embedded-signing origins and single-use sessions, with embedded signer options for assignments, templates and the send workflow.
- Workspace usage and notification policies, mobile push preferences, signer branding, certified-copy delivery and token downloads.
- Credit ceilings, template/envelope idempotency keys, envelope document filters and expansion, signed-page images and signer-authenticated document reads.
- Webhook test deliveries and optional 24-hour overlap when rotating signing secrets.

### Fixed

- Certificate data confirmation uses a document read that is available before confirmation; envelope signing selects the requested document before validating its assignment.
- Certificate start/completion can select a document within the same envelope.
- Signer updates preserve null/empty contact clearing, and email lookup continues across the server's 50-record page limit.
- Response types represent unlimited balances, embedded signing URLs, closed signer links and signer-visible assignment fields.

### Changed

- SDK and command references cover all 147 published API operations, with complete envelope and embedded-signing flows.

## [2.7.1] - 2026-11-02

### Fixed

- New and changed webhook endpoint URLs require HTTPS, while exact lookup and deletion keep supporting legacy HTTP URLs.
- Interactive prompt cancellation remains type-safe across supported Clack prompt releases.

### Changed

- Refreshed the generated API reference fingerprint from the current production schema.
- Condensed the primary README while retaining the complete document and signature workflow.

## [2.7.0] - 2026-10-28

### Added

- Contract tracking in `client.contracts` and `assinafy contracts`: list, read, set terms, related instruments, renewal and termination, with typed payloads, null clearing and optimistic concurrency timestamps.
- Contract notification preferences and the optional `has_contract` document detail field.
- Pagination and sorting for document activities in the SDK and CLI.

### Fixed

- Template creation accepts inline signer identities and preserves CopyReceiver controls for server handling; certificate preflight distinguishes Signer fields from Editor fields.
- Expiration inputs accept date-only and offsetless UTC values. Signature workflows validate derived channel defaults before uploading.
- MFA login exposes its challenge response type, and interactive login preserves configuration changes made during prompts.
- Response types include nullable assignment data, verification URLs, webhook pause/retry diagnostics, signing-enablement secrets, unlimited credit balances and WhatsApp timestamps.
- Downloaded files use owner-only POSIX permissions, including replacements. Documentation generation preserves existing pages on help failures and resolves referenced nullable API fields.

### Changed

- Development and release builds use Node.js 26 LTS while retaining Node.js 22.12+ support and 22/24/26 checks.
- Updated compatible runtime and test dependencies.

## [2.6.1] - 2026-10-19

### Fixed

- Reject `DigitalCertificate` signers in collect assignments and templates with placed fields before cost estimation or creation, because certificate signing can complete only virtual items.

## [2.6.0] - 2026-10-16

### Added

- Biometric `IdDocumentFaceMatchBasic` assignment and template verification, signer consent/session operations, and account identity review and evidence downloads in the SDK and CLI.
- Signer creation accepts `government_id`; `--government-id` supports CPF and numeric/alphanumeric CNPJ on create and update.
- Webhook endpoint listing can filter by exact URL, and endpoints can be deleted by URL. Signed endpoint creation exposes its returned `secret`, including to OAuth applications.

### Fixed

- Explicit `government_id` values retain letters and formatting for server normalization.
- Webhook verification rejects duplicate headers, malformed signature entries and invalid replay-window options.
- Profile names such as `__proto__` are stored and resolved as ordinary names.

## [2.5.3] - 2026-10-11

### Changed

- `signerDocuments.list()` and `search()` in the SDK require a signer access code again; a missing or blank code is rejected instead of switching to the client's API key or token. `listAsOwner()` and `searchAsOwner()` list and search a workspace signer's documents with owner credentials. The `signer documents` and `signer search` commands keep using owner credentials when `--access-code` is omitted.

## [2.5.2] - 2026-10-11

### Changed

- `fields.create` accepts `regex: null`, matching the published schema.

## [2.5.1] - 2026-10-11

### Added

- `assinafy webhooks verify <bodyFile> --id --timestamp --signature` checks a saved
  Standard Webhooks delivery against `ASSINAFY_WEBHOOK_SECRET` (or the profile secret)
  and exits with code 1 when the signature or timestamp is invalid.
- `ApiError.rateLimit` exposes the `X-Rate-Limit-Limit`, `X-Rate-Limit-Remaining` and
  `X-Rate-Limit-Reset` values; the CLI includes them in `--json` errors and, on `429`,
  prints how many seconds to wait from `Retry-After`.
- `signer documents` and `signer search` (and `signerDocuments.list`/`search` in the SDK)
  work without a signer access code, using the workspace API key or token.
- `oauth.token` accepts the RFC 8693 `urn:ietf:params:oauth:grant-type:token-exchange`
  grant published for Assinafy internal-service confidential clients.

### Changed

- `documents send-token` and `documents.sendToken` send the production body
  `{ "channel": "email", "recipient": "<signer email>" }` and return
  `{ document, channel, recipient }`. Only the `email` channel is accepted; `--email`
  and the SDK `{ email }` form remain as aliases that send the same body.
- Assignment, estimate and template signers are checked locally for exactly one
  notification method compatible with the verification method (`Email` with `Email`,
  `Whatsapp` with `Whatsapp`, `DigitalCertificate` with either), matching the API's
  `400` rules.
- OAuth error messages include `error_description` when the server provides one.
- The API reference shows nullable request fields such as `expires_at` as
  `string | null`.

### Fixed

- `send-token` no longer offers the `whatsapp` channel or the `{ "email" }` body,
  both of which the API rejects with `400`.
