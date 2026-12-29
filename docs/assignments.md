# `assinafy assignments`

## `assinafy assignments`

```text
Usage: assinafy assignments [options] [command]

Create and manage signing assignments

Options:
  -h, --help                                                        display help for command

Commands:
  list [options]                                                    List assignments across the account
  create [options] <documentId>                                     Create a signing assignment for a document
  estimate-cost [options] <documentId>                              Estimate the credit cost of an assignment
  reset-expiration [options] <documentId> <assignmentId>            Update an assignment expiration date
  resend <documentId> <assignmentId> <signerId>                     Resend the signing notification to a signer
  estimate-resend-cost <documentId> <assignmentId> <signerId>       Estimate the cost of resending a signer notification
  whatsapp-notifications <documentId> <assignmentId>                List WhatsApp notifications sent for an assignment
  identity-verification <documentId> <assignmentId> <signerId>      Fetch a signer identity review and its evidence summary
  identity-image [options] <documentId> <assignmentId> <signerId>   Download identity review evidence while the review is open
  review-identity [options] <documentId> <assignmentId> <signerId>  Approve certification or reject and cancel the document after identity review
  preview-replacement <documentId> <signerId>                       Review pending documents, required channels and invitation credits
  replace-signer [options] <documentId> <signerId>                  Replace a pending signer with another workspace contact
  schedule [options] <documentId>                                   Schedule an assignment without sending or charging now
  signer-capacities <documentId>                                    Read the capacities signers were assigned
  notification-history <documentId>                                 Read notification delivery/open times
  help [command]                                                    display help for command
```

### `assinafy assignments list`

```text
Usage: assinafy assignments list [options]

List assignments across the account

Options:
  --page <n>      Page number to fetch
  --per-page <n>  Items per page
  --sort <field>  Sort by created_at, expires_at or id (prefix with - for
                  descending)
  -h, --help      display help for command
```

### `assinafy assignments create`

```text
Usage: assinafy assignments create [options] <documentId>

Create a signing assignment for a document

Arguments:
  documentId                    Document ID

Options:
  --hide-signers                Hide the signers from each other (paid plans)
  --hide-signer-count           Also hide how many signers there are; needs
                                --hide-signers
  --allow-handoff               Permit a verified signer to transfer the request
                                once
  --approvers <json>            JSON array of {id, verification_method?}
                                contacts who must approve before signing
  --signer-ids <csv>            Comma-separated signer IDs (required for virtual
                                unless using --signers)
  --signers <json>              JSON array of signer refs, with
                                verification_method, step, …
  --method <method>             virtual or collect (choices: "virtual",
                                "collect", default: "virtual")
  --message <message>           Message shown to signers
  --max-total-credits <amount>  Reject the send if its credit cost exceeds this
                                amount
  --require-scroll-to-end       Require signers to scroll to the end before
                                signing
  --require-signature-image     Require a stored signature image before signing
  --idempotency-key <key>       Creation key for recovering a lost response
  --expires-at <time>           ISO date or timestamp, or Unix seconds
  --copy-receivers <csv>        Comma-separated signer IDs to receive a copy of
                                the document
  --reminder <cadence>          Automatic email reminders (choices: "daily",
                                "weekly")
  --entries <json>              JSON page entries for collect, with signer_id,
                                field_id and display_settings per field
  -h, --help                    display help for command
```

### `assinafy assignments estimate-cost`

```text
Usage: assinafy assignments estimate-cost [options] <documentId>

Estimate the credit cost of an assignment

Arguments:
  documentId           Document ID

Options:
  --hide-signers       Hide the signers from each other (paid plans)
  --hide-signer-count  Also hide how many signers there are; needs
                       --hide-signers
  --allow-handoff      Permit a verified signer to transfer the request once
  --approvers <json>   JSON array of {id, verification_method?} contacts who
                       must approve before signing
  --signer-ids <csv>   Comma-separated signer IDs (required for virtual unless
                       using --signers)
  --signers <json>     JSON array of signer refs, with verification_method,
                       step, …
  --method <method>    virtual or collect (choices: "virtual", "collect",
                       default: "virtual")
  --entries <json>     JSON array of field placements; needed only when one
                       contact signs in two capacities
  -h, --help           display help for command
```

### `assinafy assignments reset-expiration`

```text
Usage: assinafy assignments reset-expiration [options] <documentId> <assignmentId>

Update an assignment expiration date

Arguments:
  documentId           Document ID
  assignmentId         Assignment ID

Options:
  --expires-at <time>  ISO date or timestamp, or Unix seconds
  --clear              Remove the expiration when supported by the deployment
  -h, --help           display help for command
```

### `assinafy assignments resend`

```text
Usage: assinafy assignments resend [options] <documentId> <assignmentId> <signerId>

Resend the signing notification to a signer

Arguments:
  documentId    Document ID
  assignmentId  Assignment ID
  signerId      Signer ID

Options:
  -h, --help    display help for command
```

### `assinafy assignments estimate-resend-cost`

```text
Usage: assinafy assignments estimate-resend-cost [options] <documentId> <assignmentId> <signerId>

Estimate the cost of resending a signer notification

Arguments:
  documentId    Document ID
  assignmentId  Assignment ID
  signerId      Signer ID

Options:
  -h, --help    display help for command
```

### `assinafy assignments whatsapp-notifications`

```text
Usage: assinafy assignments whatsapp-notifications [options] <documentId> <assignmentId>

List WhatsApp notifications sent for an assignment

Arguments:
  documentId    Document ID
  assignmentId  Assignment ID

Options:
  -h, --help    display help for command
```

### `assinafy assignments identity-verification`

```text
Usage: assinafy assignments identity-verification [options] <documentId> <assignmentId> <signerId>

Fetch a signer identity review and its evidence summary

Arguments:
  documentId    Document ID
  assignmentId  Assignment ID
  signerId      Signer ID

Options:
  -h, --help    display help for command
```

### `assinafy assignments identity-image`

```text
Usage: assinafy assignments identity-image [options] <documentId> <assignmentId> <signerId>

Download identity review evidence while the review is open

Arguments:
  documentId           Document ID
  assignmentId         Assignment ID
  signerId             Signer ID

Options:
  --name <name>        Evidence image name (choices: "document_front",
                       "document_back", "document_pdf", "face")
  -o, --output <path>  Output path for JPEG/PNG evidence or the document PDF
  --force              Overwrite the output file if it already exists
  -h, --help           display help for command
```

### `assinafy assignments review-identity`

```text
Usage: assinafy assignments review-identity [options] <documentId> <assignmentId> <signerId>

Approve certification or reject and cancel the document after identity review

Arguments:
  documentId             Document ID
  assignmentId           Assignment ID
  signerId               Signer ID

Options:
  --decision <decision>  Review decision (choices: "Approved", "Rejected")
  --note <note>          Private review note (at most 2000 characters)
  -y, --yes              Skip the confirmation prompt
  -h, --help             display help for command
```

### `assinafy assignments preview-replacement`

```text
Usage: assinafy assignments preview-replacement [options] <documentId> <signerId>

Review pending documents, required channels and invitation credits

Arguments:
  documentId
  signerId    Current signer

Options:
  -h, --help  display help for command
```

### `assinafy assignments replace-signer`

```text
Usage: assinafy assignments replace-signer [options] <documentId> <signerId>

Replace a pending signer with another workspace contact

Arguments:
  documentId
  signerId                      Current signer

Options:
  --new-signer-id <id>          Replacement contact ID
  --document-ids <csv>          Pending IDs in preview order
  --reason <text>               Reason for the change (1–255 characters)
  --max-total-credits <amount>  Limit the cost of the invitation
  -y, --yes                     Skip confirmation
  -h, --help                    display help for command
```

### `assinafy assignments schedule`

```text
Usage: assinafy assignments schedule [options] <documentId>

Schedule an assignment without sending or charging now

Arguments:
  documentId     Document ID

Options:
  --data <json>  Assignment JSON with send_at (ISO 8601 or Unix seconds)
  -h, --help     display help for command
```

### `assinafy assignments signer-capacities`

```text
Usage: assinafy assignments signer-capacities [options] <documentId>

Read the capacities signers were assigned

Arguments:
  documentId  Document ID

Options:
  -h, --help  display help for command
```

### `assinafy assignments notification-history`

```text
Usage: assinafy assignments notification-history [options] <documentId>

Read notification delivery/open times

Arguments:
  documentId  Document ID

Options:
  -h, --help  display help for command
```
