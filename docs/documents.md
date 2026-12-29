# `assinafy documents`

## `assinafy documents`

```text
Usage: assinafy documents [options] [command]

Upload, list, download, and manage documents

Options:
  -h, --help                                     display help for command

Commands:
  upload [options] <file>                        Upload a PDF, DOC, DOCX or ODT file to the workspace
  set-team [options] <id>                        Move to a team or make visible to the entire workspace
  list [options]                                 List workspace documents
  search [options] [query]                       Lightweight document search (type-ahead)
  get [options] <id>                             Show details for a document
  rename <id> <name>                             Rename a document (only before the signature process starts)
  download [options] <id>                        Download a document artifact
  thumbnail [options] <id>                       Download the document thumbnail (JPEG)
  download-page [options] <id> <pageId>          Download a single document page (JPEG)
  activities [options] <id>                      Show one page of the activity log for a document
  cancel [options] <id>                          Cancel an open document while retaining its files and history
  delete|rm [options] <id>                       Delete a document
  tags [options] <id>                            List the tags attached to a document
  tags-set <id> [tags...]                        Replace a document tag set by name
  tags-add <id> <tags...>                        Attach additional tag names without removing existing ones
  tags-remove <id> <tagId>                       Detach a single tag from a document
  create-from-template [options] <templateId>    Create a document from a template
  estimate-template-cost [options] <templateId>  Estimate the credit cost of creating a document from a template
  verify <hash>                                  Verify a document by its signature hash
  statuses                                       List every possible document status
  public <id>                                    Public (unauthenticated) lookup of basic document info
  send-token [options] <id>                      Email a one-time access token to a signer of a pending document
  progress <id>                                  Show signing progress for a document
  wait [options] <id>                            Poll a document until it is ready (or fails / times out)
  watchers <documentId>                          List document watchers (owner credentials required)
  set-watchers [options] <documentId>            Replace contacts notified when the document ends
  retention <id>                                 Show the announced hiding date and retention exemption
  keep [options] <id>                            Exclude a document from retention and cancel its announced hiding
  help [command]                                 display help for command
```

### `assinafy documents upload`

```text
Usage: assinafy documents upload [options] <file>

Upload a PDF, DOC, DOCX or ODT file to the workspace

Arguments:
  file                     Path to the file; Word and ODT are converted to PDF

Options:
  --name <name>            Override the document name (defaults to the file
                           name)
  --team-id <id>           File the upload under this team
  --metadata <json>        JSON object of metadata to attach
  --idempotency-key <key>  Creation key for recovering a lost response
  --wait                   Wait until the document finishes processing
  -h, --help               display help for command
```

### `assinafy documents set-team`

```text
Usage: assinafy documents set-team [options] <id>

Move to a team or make visible to the entire workspace

Options:
  --team-id <id>  Destination team
  --unfile        Make items visible to the entire workspace
  -y, --yes       Skip confirmation
  -h, --help      display help for command
```

### `assinafy documents list`

```text
Usage: assinafy documents list [options]

List workspace documents

Options:
  --status <status>  Filter by status; separate several with commas
  --method <method>  Filter by signature method (virtual or collect) (choices:
                     "virtual", "collect")
  --tags <ids>       Comma-separated tag IDs (AND semantics)
  --envelope <id>    Filter by envelope ID
  --page <n>         Page number to fetch
  --per-page <n>     Items per page
  --search <query>   Filter by a search query
  --sort <field>     Sort by field
  -h, --help         display help for command
```

### `assinafy documents search`

```text
Usage: assinafy documents search [options] [query]

Lightweight document search (type-ahead)

Arguments:
  query              Search text (alias for --search)

Options:
  --expand <field>   Include certification readiness (choices:
                     "awaiting_certification")
  --status <status>  Filter by status; separate several with commas
  --method <method>  Filter by signature method (virtual or collect) (choices:
                     "virtual", "collect")
  --tags <ids>       Comma-separated tag IDs (AND semantics)
  --envelope <id>    Filter by envelope ID
  --page <n>         Page number to fetch
  --per-page <n>     Items per page
  --search <query>   Filter by a search query
  --sort <field>     Sort by field
  -h, --help         display help for command
```

### `assinafy documents get`

```text
Usage: assinafy documents get [options] <id>

Show details for a document

Arguments:
  id                    Document ID

Options:
  --access-code <code>  Read as a signer instead of the owner (env:
                        ASSINAFY_SIGNER_ACCESS_CODE)
  --expand <relation>   Include envelope details (choices: "envelope",
                        "envelope_id", "envelope,envelope_id")
  -h, --help            display help for command
```

### `assinafy documents rename`

```text
Usage: assinafy documents rename [options] <id> <name>

Rename a document (only before the signature process starts)

Arguments:
  id          Document ID
  name        New document name

Options:
  -h, --help  display help for command
```

### `assinafy documents download`

```text
Usage: assinafy documents download [options] <id>

Download a document artifact

Arguments:
  id                    Document ID

Options:
  --access-code <code>  Read as a signer instead of the owner (env:
                        ASSINAFY_SIGNER_ACCESS_CODE)
  --artifact <name>     original | certificated | certificate-page | pades |
                        bundle (default: certificated, or original with
                        --access-code)
  -o, --output <path>   Output file path
  --force               Overwrite the output file if it already exists
  -h, --help            display help for command
```

### `assinafy documents thumbnail`

```text
Usage: assinafy documents thumbnail [options] <id>

Download the document thumbnail (JPEG)

Arguments:
  id                    Document ID

Options:
  --artifact <name>     Use the signed PDF (choices: "certificated")
  --access-code <code>  Read as a signer instead of the owner (env:
                        ASSINAFY_SIGNER_ACCESS_CODE)
  -o, --output <path>   Output file path
  --force               Overwrite the output file if it already exists
  -h, --help            display help for command
```

### `assinafy documents download-page`

```text
Usage: assinafy documents download-page [options] <id> <pageId>

Download a single document page (JPEG)

Arguments:
  id                    Document ID
  pageId                Page ID

Options:
  --artifact <name>     Use the signed PDF (choices: "certificated")
  --access-code <code>  Read as a signer instead of the owner (env:
                        ASSINAFY_SIGNER_ACCESS_CODE)
  -o, --output <path>   Output file path
  --force               Overwrite the output file if it already exists
  -h, --help            display help for command
```

### `assinafy documents activities`

```text
Usage: assinafy documents activities [options] <id>

Show one page of the activity log for a document

Arguments:
  id              Document ID

Options:
  --page <n>      Page number to fetch
  --per-page <n>  Items per page
  --sort <field>  Sort by id, -id (default), event or -event
  -h, --help      display help for command
```

### `assinafy documents cancel`

```text
Usage: assinafy documents cancel [options] <id>

Cancel an open document while retaining its files and history

Arguments:
  id          Document ID

Options:
  -y, --yes   Skip the confirmation prompt
  -h, --help  display help for command
```

### `assinafy documents delete`

```text
Usage: assinafy documents delete|rm [options] <id>

Delete a document

Arguments:
  id                 Document ID

Options:
  --unassigned-only  Delete only if the document has no assignment
  -y, --yes          Skip the confirmation prompt
  -h, --help         display help for command
```

### `assinafy documents tags`

```text
Usage: assinafy documents tags [options] <id>

List the tags attached to a document

Arguments:
  id              Document ID

Options:
  --expand <csv>  Counts to include: in_use, documents_count, templates_count,
                  default_for_templates_count
  -h, --help      display help for command
```

### `assinafy documents tags-set`

```text
Usage: assinafy documents tags-set [options] <id> [tags...]

Replace a document tag set by name

Arguments:
  id          Document ID
  tags        Tag names (pass none to detach all)

Options:
  -h, --help  display help for command
```

### `assinafy documents tags-add`

```text
Usage: assinafy documents tags-add [options] <id> <tags...>

Attach additional tag names without removing existing ones

Arguments:
  id          Document ID
  tags        Tag names to attach

Options:
  -h, --help  display help for command
```

### `assinafy documents tags-remove`

```text
Usage: assinafy documents tags-remove [options] <id> <tagId>

Detach a single tag from a document

Arguments:
  id          Document ID
  tagId       Tag ID to detach

Options:
  -h, --help  display help for command
```

### `assinafy documents create-from-template`

```text
Usage: assinafy documents create-from-template [options] <templateId>

Create a document from a template

Arguments:
  templateId                    Template ID

Options:
  --hide-signers                Hide the signers from each other (paid plans)
  --hide-signer-count           Also hide how many signers there are; needs
                                --hide-signers
  --team-id <id>                File the new document under this team
  --idempotency-key <key>       Creation key for recovering a lost response
  --max-total-credits <amount>  Reject creation if its credit cost exceeds this
                                amount
  --require-signature-image     Require a stored signature image before signing
  --signers <json>              JSON array of signers, e.g.
                                '[{"role_id":"r","id":"s","verification_method":"Email","notification_methods":["Email"]}]'
  --name <name>                 Document name
  --message <message>           Message shown to signers
  --expires-at <time>           ISO date or timestamp, or Unix seconds
  --tags <names>                Comma-separated tag names to attach
  --editor-fields <json>        JSON array of editor field placements
  -h, --help                    display help for command
```

### `assinafy documents estimate-template-cost`

```text
Usage: assinafy documents estimate-template-cost [options] <templateId>

Estimate the credit cost of creating a document from a template

Arguments:
  templateId           Template ID

Options:
  --hide-signers       Hide the signers from each other (paid plans)
  --hide-signer-count  Also hide how many signers there are; needs
                       --hide-signers
  --signers <json>     JSON array of signers
  -h, --help           display help for command
```

### `assinafy documents verify`

```text
Usage: assinafy documents verify [options] <hash>

Verify a document by its signature hash

Arguments:
  hash        Signature hash

Options:
  -h, --help  display help for command
```

### `assinafy documents statuses`

```text
Usage: assinafy documents statuses [options]

List every possible document status

Options:
  -h, --help  display help for command
```

### `assinafy documents public`

```text
Usage: assinafy documents public [options] <id>

Public (unauthenticated) lookup of basic document info

Arguments:
  id          Document ID

Options:
  -h, --help  display help for command
```

### `assinafy documents send-token`

```text
Usage: assinafy documents send-token [options] <id>

Email a one-time access token to a signer of a pending document

Arguments:
  id                   Document ID

Options:
  --recipient <email>  Email of a signer who has not signed yet
  --email <email>      Alias of --recipient
  --channel <channel>  Delivery channel (choices: "email", default: "email")
  -h, --help           display help for command
```

### `assinafy documents progress`

```text
Usage: assinafy documents progress [options] <id>

Show signing progress for a document

Arguments:
  id          Document ID

Options:
  -h, --help  display help for command
```

### `assinafy documents wait`

```text
Usage: assinafy documents wait [options] <id>

Poll a document until it is ready (or fails / times out)

Arguments:
  id               Document ID

Options:
  --timeout <ms>   Maximum time to wait in milliseconds (default: "30000")
  --interval <ms>  Poll interval in milliseconds (default: "2000")
  -h, --help       display help for command
```

### `assinafy documents watchers`

```text
Usage: assinafy documents watchers [options] <documentId>

List document watchers (owner credentials required)

Arguments:
  documentId  Document ID

Options:
  -h, --help  display help for command
```

### `assinafy documents set-watchers`

```text
Usage: assinafy documents set-watchers [options] <documentId>

Replace contacts notified when the document ends

Arguments:
  documentId            Document ID

Options:
  --watcher-ids <json>  JSON array of contact IDs; [] removes all watchers
  -h, --help            display help for command
```

### `assinafy documents retention`

```text
Usage: assinafy documents retention [options] <id>

Show the announced hiding date and retention exemption

Arguments:
  id          Document ID

Options:
  -h, --help  display help for command
```

### `assinafy documents keep`

```text
Usage: assinafy documents keep [options] <id>

Exclude a document from retention and cancel its announced hiding

Arguments:
  id          Document ID

Options:
  -y, --yes   Skip confirmation
  -h, --help  display help for command
```
