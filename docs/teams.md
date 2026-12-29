# `assinafy teams`

## `assinafy teams`

```text
Usage: assinafy teams [options] [command]

Manage workspace teams, membership and visibility

Options:
  -h, --help                                 display help for command

Commands:
  list                                       List workspace teams by name
  create [options]                           Create a team
  update [options] <teamId>                  Rename a team or change its visibility
  move [options] <id>                        Move all documents, envelopes and templates out of a team
  delete [options] <id>                      Delete an empty team or explicitly move its contents first
  add-members [options] <teamId>             Add workspace members to a team
  remove-member [options] <teamId> <userId>  Remove a team member
  credentials <userId>                       Show which member credentials can see every team
  set-credentials [options] <userId>         Set workspace-wide visibility for member credentials
  help [command]                             display help for command
```

### `assinafy teams list`

```text
Usage: assinafy teams list [options]

List workspace teams by name

Options:
  -h, --help  display help for command
```

### `assinafy teams create`

```text
Usage: assinafy teams create [options]

Create a team

Options:
  --name <name>            Team name (up to 64 characters)
  --visibility <scope>     Who can see team documents besides owners (choices:
                           "team", "sender")
  --idempotency-key <key>  Creation key for recovering a lost response
  -h, --help               display help for command
```

### `assinafy teams update`

```text
Usage: assinafy teams update [options] <teamId>

Rename a team or change its visibility

Options:
  --name <name>         New team name
  --visibility <scope>  Who can see team documents besides owners (choices:
                        "team", "sender")
  -h, --help            display help for command
```

### `assinafy teams move`

```text
Usage: assinafy teams move [options] <id>

Move all documents, envelopes and templates out of a team

Options:
  --team-id <id>  Destination team
  --unfile        Make items visible to the entire workspace
  -y, --yes       Skip confirmation
  -h, --help      display help for command
```

### `assinafy teams delete`

```text
Usage: assinafy teams delete [options] <id>

Delete an empty team or explicitly move its contents first

Options:
  --team-id <id>  Destination team
  --unfile        Make items visible to the entire workspace
  -y, --yes       Skip confirmation
  -h, --help      display help for command
```

### `assinafy teams add-members`

```text
Usage: assinafy teams add-members [options] <teamId>

Add workspace members to a team

Options:
  --user-ids <csv>  Workspace member IDs
  -h, --help        display help for command
```

### `assinafy teams remove-member`

```text
Usage: assinafy teams remove-member [options] <teamId> <userId>

Remove a team member

Options:
  -y, --yes   Skip confirmation
  -h, --help  display help for command
```

### `assinafy teams credentials`

```text
Usage: assinafy teams credentials [options] <userId>

Show which member credentials can see every team

Options:
  -h, --help  display help for command
```

### `assinafy teams set-credentials`

```text
Usage: assinafy teams set-credentials [options] <userId>

Set workspace-wide visibility for member credentials

Options:
  --data <json>  Boolean api_key and/or oauth_grants map of grant IDs to
                 booleans
  -y, --yes      Skip confirmation
  -h, --help     display help for command
```
