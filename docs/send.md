# `assinafy send`

## `assinafy send`

```text
Usage: assinafy send [options] <file>

Upload a document, create signers, and request signatures in one step

Arguments:
  file                          Path to the PDF, DOC, DOCX or ODT file

Options:
  --hide-signers                Hide the signers from each other (paid plans)
  --hide-signer-count           Also hide how many signers there are; needs
                                --hide-signers
  --allow-handoff               Permit a verified signer to transfer the request
                                once
  --approvers <json>            JSON array of {id, verification_method?}
                                contacts who must approve before signing
  --signer <spec>               Signer as "Name <email-or-phone>" (repeatable)
                                (default: [])
  --signers <json>              JSON array of signer objects
  --max-total-credits <amount>  Reject the assignment if its credit cost exceeds
                                this amount
  --require-scroll-to-end       Require signers to scroll to the end before
                                signing
  --require-signature-image     Require a stored signature image before signing
  --message <message>           Message shown to signers
  --expires-at <time>           ISO date or timestamp, or Unix seconds
  --copy-receivers <csv>        Comma-separated signer IDs to receive a copy of
                                the document
  --reminder <cadence>          Automatic email reminders (choices: "daily",
                                "weekly")
  --team-id <id>                File the upload under this team
  --metadata <json>             JSON object of metadata to attach to the
                                document
  --no-wait                     Do not wait for the document to finish
                                processing
  -h, --help                    display help for command
```
