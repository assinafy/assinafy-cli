# `assinafy templates`

## `assinafy templates`

```text
Usage: assinafy templates [options] [command]

List, inspect and move document templates

Options:
  -h, --help                                     display help for command

Commands:
  list [options]                                 List templates in the workspace
  set-team [options] <id>                        Move to a team or make visible to the entire workspace
  get <id>                                       Show a template by ID
  download-page [options] <templateId> <pageId>  Download a template page as a JPEG
  help [command]                                 display help for command
```

### `assinafy templates list`

```text
Usage: assinafy templates list [options]

List templates in the workspace

Options:
  --status <csv>    Comma-separated template statuses
  --tags <csv>      Match all listed tag IDs
  --expand <field>  Include the tags given to new documents (choices:
                    "default_document_tags")
  --page <n>        Page number to fetch
  --per-page <n>    Items per page
  --search <query>  Filter by a search query
  --sort <field>    Sort by name or updated_at (prefix with - for descending)
  -h, --help        display help for command
```

### `assinafy templates set-team`

```text
Usage: assinafy templates set-team [options] <id>

Move to a team or make visible to the entire workspace

Options:
  --team-id <id>  Destination team
  --unfile        Make items visible to the entire workspace
  -y, --yes       Skip confirmation
  -h, --help      display help for command
```

### `assinafy templates get`

```text
Usage: assinafy templates get [options] <id>

Show a template by ID

Arguments:
  id          Template ID

Options:
  -h, --help  display help for command
```

### `assinafy templates download-page`

```text
Usage: assinafy templates download-page [options] <templateId> <pageId>

Download a template page as a JPEG

Arguments:
  templateId           Template ID
  pageId               Page ID

Options:
  -o, --output <path>  Output file path
  --force              Overwrite the output file if it already exists
  -h, --help           display help for command
```
