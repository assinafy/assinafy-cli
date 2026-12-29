# `assinafy workspaces`

## `assinafy workspaces`

```text
Usage: assinafy workspaces|accounts [options] [command]

Manage workspaces (accounts)

Options:
  -h, --help                      display help for command

Commands:
  usage <id>                      Read plan allowances and balances
  notification-policy             Workspace-wide notification rules
  retention                       Manage document retention (workspace owners
                                  only)
  customer <id>                   Read workspace identity (owner only)
  update-customer [options] <id>  Create or update workspace identity (owner
                                  only)
  create [options]                Create a workspace (account)
  list                            List workspaces you can access
  get [options] <id>              Show a workspace by ID
  theme <id>                      Show public branding for a workspace
  stats [options] <id>            Show document KPIs for a workspace
  logo                            Manage a workspace logo
  update [options] <id>           Update a workspace
  delete|rm [options] <id>        Delete a workspace
  help [command]                  display help for command
```

### `assinafy workspaces usage`

```text
Usage: assinafy workspaces usage [options] <id>

Read plan allowances and balances

Arguments:
  id          Account/workspace ID

Options:
  -h, --help  display help for command
```

### `assinafy workspaces notification-policy`

```text
Usage: assinafy workspaces notification-policy [options] [command]

Workspace-wide notification rules

Options:
  -h, --help             display help for command

Commands:
  get <id>               Read the policy
  update [options] <id>  Merge policy fields (workspace owners only)
  help [command]         display help for command
```

#### `assinafy workspaces notification-policy get`

```text
Usage: assinafy workspaces notification-policy get [options] <id>

Read the policy

Arguments:
  id          Account/workspace ID

Options:
  -h, --help  display help for command
```

#### `assinafy workspaces notification-policy update`

```text
Usage: assinafy workspaces notification-policy update [options] <id>

Merge policy fields (workspace owners only)

Arguments:
  id             Account/workspace ID

Options:
  --data <json>  Partial JSON: events and/or owners_receive_all
  -h, --help     display help for command
```

### `assinafy workspaces retention`

```text
Usage: assinafy workspaces retention [options] [command]

Manage document retention (workspace owners only)

Options:
  -h, --help                           display help for command

Commands:
  get <id>                             Read the retention period
  set [options] <id>                   Set retention for all finished documents,
                                       including existing ones. Off leaves
                                       hidden files scheduled for erasure.
  hidden [options] <id>                List hidden documents awaiting erasure
  restore [options] <id> <documentId>  Restore a hidden document and keep it
                                       permanently
  help [command]                       display help for command
```

#### `assinafy workspaces retention get`

```text
Usage: assinafy workspaces retention get [options] <id>

Read the retention period

Arguments:
  id          Workspace ID

Options:
  -h, --help  display help for command
```

#### `assinafy workspaces retention set`

```text
Usage: assinafy workspaces retention set [options] <id>

Set retention for all finished documents, including existing ones. Off leaves
hidden files scheduled for erasure.

Arguments:
  id                 Workspace ID

Options:
  --period <period>  Retention in months or off (choices: "P3M", "P6M", "P12M",
                     "P24M", "P60M", "off")
  -y, --yes          Skip confirmation
  -h, --help         display help for command
```

#### `assinafy workspaces retention hidden`

```text
Usage: assinafy workspaces retention hidden [options] <id>

List hidden documents awaiting erasure

Arguments:
  id              Workspace ID

Options:
  --page <n>      Page number to fetch
  --per-page <n>  Items per page
  -h, --help      display help for command
```

#### `assinafy workspaces retention restore`

```text
Usage: assinafy workspaces retention restore [options] <id> <documentId>

Restore a hidden document and keep it permanently

Arguments:
  id          Workspace ID
  documentId  Document ID

Options:
  -y, --yes   Skip confirmation
  -h, --help  display help for command
```

### `assinafy workspaces customer`

```text
Usage: assinafy workspaces customer [options] <id>

Read workspace identity (owner only)

Arguments:
  id          Workspace ID

Options:
  -h, --help  display help for command
```

### `assinafy workspaces update-customer`

```text
Usage: assinafy workspaces update-customer [options] <id>

Create or update workspace identity (owner only)

Arguments:
  id             Workspace ID

Options:
  --data <json>  Identity fields and optional address object
  -h, --help     display help for command
```

### `assinafy workspaces create`

```text
Usage: assinafy workspaces create [options]

Create a workspace (account)

Options:
  --name <name>                 Workspace name
  --notification-sender <type>  Notification sender: User or Account (choices:
                                "User", "Account")
  --primary-color <hex>         Primary brand color
  --secondary-color <hex>       Secondary brand color
  --idempotency-key <key>       Creation key for recovering a lost response
  -h, --help                    display help for command
```

### `assinafy workspaces list`

```text
Usage: assinafy workspaces list [options]

List workspaces you can access

Options:
  -h, --help  display help for command
```

### `assinafy workspaces get`

```text
Usage: assinafy workspaces get [options] <id>

Show a workspace by ID

Arguments:
  id                   Account/workspace ID

Options:
  --expand <relation>  Include signing feature flags (choices:
                       "signing_features")
  -h, --help           display help for command
```

### `assinafy workspaces theme`

```text
Usage: assinafy workspaces theme [options] <id>

Show public branding for a workspace

Arguments:
  id          Account/workspace ID

Options:
  -h, --help  display help for command
```

### `assinafy workspaces stats`

```text
Usage: assinafy workspaces stats [options] <id>

Show document KPIs for a workspace

Arguments:
  id                     Account/workspace ID

Options:
  --granularity <value>  monthly or daily (choices: "monthly", "daily", default:
                         "monthly")
  --month <yyyy-mm>      Month required for daily granularity
  -h, --help             display help for command
```

### `assinafy workspaces logo`

```text
Usage: assinafy workspaces logo [options] [command]

Manage a workspace logo

Options:
  -h, --help                    display help for command

Commands:
  download [options] <id>       Download the workspace logo
  upload [options] <id> <file>  Upload or replace the workspace logo
  delete|rm [options] <id>      Delete the workspace logo
  help [command]                display help for command
```

#### `assinafy workspaces logo download`

```text
Usage: assinafy workspaces logo download [options] <id>

Download the workspace logo

Arguments:
  id                   Account/workspace ID

Options:
  -o, --output <path>  Output file path
  --force              Overwrite the output file if it already exists
  -h, --help           display help for command
```

#### `assinafy workspaces logo upload`

```text
Usage: assinafy workspaces logo upload [options] <id> <file>

Upload or replace the workspace logo

Arguments:
  id                     Account/workspace ID
  file                   Logo image path

Options:
  --content-type <mime>  Image MIME type (inferred from extension)
  -h, --help             display help for command
```

#### `assinafy workspaces logo delete`

```text
Usage: assinafy workspaces logo delete|rm [options] <id>

Delete the workspace logo

Arguments:
  id          Account/workspace ID

Options:
  -y, --yes   Skip the confirmation prompt
  -h, --help  display help for command
```

### `assinafy workspaces update`

```text
Usage: assinafy workspaces update [options] <id>

Update a workspace

Arguments:
  id                            Account/workspace ID

Options:
  --require-mfa <boolean>       Require two-factor login for workspace members
                                (choices: "true", "false")
  --name <name>                 New name
  --notification-sender <type>  Notification sender: User or Account (choices:
                                "User", "Account")
  --primary-color <hex>         Primary brand color (pass empty to clear)
  --secondary-color <hex>       Secondary brand color (pass empty to clear)
  -h, --help                    display help for command
```

### `assinafy workspaces delete`

```text
Usage: assinafy workspaces delete|rm [options] <id>

Delete a workspace

Arguments:
  id          Account/workspace ID

Options:
  --force     Cancel an active paid subscription automatically and delete anyway
  -y, --yes   Skip the confirmation prompt
  -h, --help  display help for command
```
