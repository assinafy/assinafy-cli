# Assinafy API v1 — request/response reference

Generated from the official [Assinafy OpenAPI document](https://api.assinafy.com.br/v1/docs/openapi.json) and its native Markdown renderer. It contains every published operation and the complete examples supplied by Assinafy. Runtime-only SDK helpers are documented in [sdk-reference.md](./sdk-reference.md).

The renderer reuses a generic 400 envelope for several non-400 errors; top-level numeric `status` fields below are normalized to their documented HTTP response code. Example identifiers, contact details, and credentials are replaced with deterministic non-production placeholders.

- OpenAPI: 3.1.0
- API document version: 1.0.0
- Operations: 164
- Contract SHA-256: `090656035b3bbd508662c6a69355a0e84a3dc48ce7fac185bba2a8a8972638e5`

## Accounts

### Get account

`GET /v1/accounts/{accountId}`

Retrieve a workspace account the user belongs to.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `account:read`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `expand` | query | string | no | `signing_features`: add which signing features the workspace can use. |

#### Responses

##### 200 — The account

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "account",
        "id": "example_id_1",
        "name": "Acme Inc.",
        "primary_color": "aabbcc",
        "secondary_color": "112233",
        "notification_sender_type": "User",
        "require_mfa": false,
        "roles": [
            "owner"
        ],
        "is_delete_allowed": true,
        "limits": {
            "webhook_endpoints": 1
        },
        "signing_features": {
            "DigitalCertificate": true,
            "VerificationIdDocumentFaceMatchBasic": false,
            "WhatsappNotification": true,
            "Embed": false,
            "Teams": false
        },
        "created_at": "2026-06-03T03:54:16Z"
    }
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Update account

`PUT /v1/accounts/{accountId}`

Update a workspace account's profile.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |

#### Request Body (required)

Fields (`application/json`):

- `name` (string)
- `notification_sender_type` (string) — Who signers see as the notification sender for documents in this account. `User` (default) shows the document owner's name; `Account` shows this account's name.
- `require_mfa` (boolean) — Whether the workspace requires two-factor authentication of its members' logins in the dashboard and in Assinafy's own apps; `false` until an owner turns it on. While it is on, a member who has not turned it on is refused the workspace there until they do. API keys and other applications' OAuth tokens are not affected. Turning it on needs two-factor authentication on the requesting owner's own account (`409` `OwnerMfaRequired`). Turning it off asks nothing more of the owner, but the workspace refuses an owner's login without two-factor authentication: turn it off with two-factor authentication on, or with an API key.

Example:

```json
{
    "name": "Acme Inc.",
    "notification_sender_type": "Account",
    "require_mfa": true
}
```

#### Responses

##### 200 — The updated account

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "account",
        "id": "example_id_1",
        "name": "Acme Inc.",
        "primary_color": "aabbcc",
        "secondary_color": "112233",
        "notification_sender_type": "User",
        "require_mfa": false,
        "roles": [
            "owner"
        ],
        "is_delete_allowed": true,
        "limits": {
            "webhook_endpoints": 1
        },
        "signing_features": {
            "DigitalCertificate": true,
            "VerificationIdDocumentFaceMatchBasic": false,
            "WhatsappNotification": true,
            "Embed": false,
            "Teams": false
        },
        "created_at": "2026-06-03T03:54:16Z"
    }
}
```

##### 400 — One or more fields failed validation.

```json
{
    "status": 400,
    "message": "One or more fields failed validation.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 409 — `require_mfa` turned on by an owner without two-factor authentication on their own account (`OwnerMfaRequired`): nothing was changed. Turn it on in the dashboard first.

```json
{
    "status": 409,
    "data": null,
    "message": "Turn on two-factor authentication for yourself before requiring it of the workspace members.",
    "code": "OwnerMfaRequired"
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Delete account

`DELETE /v1/accounts/{accountId}`

Delete a workspace account.

By default the request fails with `400` when the workspace has an active paid subscription — the `restrictions` array in the response lists each blocker by code so you can address them individually before retrying. Pass `force: true` to cancel any active paid subscription automatically and proceed with immediate deletion.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |

#### Request Body

Fields (`application/json`):

- `force` (boolean) — When `true`, cancels any active paid subscription on this workspace and proceeds with deletion immediately. Defaults to `false`.

Example:

```json
{
    "force": false
}
```

#### Responses

##### 200 — Account deleted

```json
{
    "status": 200,
    "message": "",
    "data": []
}
```

##### 400 — Deletion blocked by active restrictions. Each `restrictions` entry describes one blocker; resolve them individually, or retry with `force: true` to cancel blocking subscriptions/documents automatically.

```json
{
    "status": 400,
    "message": "Cannot delete while restrictions are active.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ],
    "restrictions": [
        {
            "code": "ActivePaidSubscription",
            "message": "Account has an active paid subscription.",
            "account_ids": [
                "example_id_2"
            ]
        }
    ]
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 403 — An OAuth application token, a deactivated membership or a role refuses it.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Get account theme

`GET /v1/accounts/{accountId}/theme`

Retrieve account theme information (branding name, colors, and logo URL).

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `account:read`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |

#### Responses

##### 200 — The theme

```json
{
    "status": 200,
    "message": "",
    "data": {
        "account_name": "Account Name",
        "primary_color": "aabbcc",
        "secondary_color": "ffffff",
        "logo": "https://example.com/example-url-1"
    }
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Get account usage

`GET /v1/accounts/{accountId}/usage`

The workspace's plan, what is left of it and the features it includes, for a plan and credit meter. Every member can read it, a read-only member too. Nothing about prices or payments: those stay in **Get current subscription**. Not available to third-party OAuth applications (`403`), whatever their scopes: this is billing data. Assinafy's own apps can read it with the `account:read` scope.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |

#### Responses

##### 200 — The usage

```json
{
    "status": 200,
    "message": "",
    "data": {
        "plan": "Pro",
        "type": "plan",
        "documents_renewal_date": "2026-12-01",
        "balances": {
            "documents": {
                "balance": 100,
                "limit": 100,
                "spent": 0
            },
            "credits": {
                "balance": 100,
                "limit": 100,
                "spent": 0
            }
        },
        "features": [
            {
                "id": "example_id_3",
                "code": "WhatsappNotification",
                "name": "WhatsApp Notification"
            }
        ]
    }
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Download account logo

`GET /v1/accounts/{accountId}/logo`

Download the account logo image binary.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `account:read`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |

#### Responses

##### 200 — The logo image

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Upload account logo

`POST /v1/accounts/{accountId}/logo`

Upload or replace the account logo image.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |

#### Request Body (required)

Fields (`multipart/form-data`):

- `file` (string, required)

Example:

```json
{
    "file": "string"
}
```

#### Responses

##### 200 — Logo updated

```json
{
    "status": 200,
    "message": "",
    "data": {
        "mime_type": "image/png",
        "version": 1797361154,
        "updated_at": "2026-12-15T18:59:14Z"
    }
}
```

##### 400 — One or more fields failed validation.

```json
{
    "status": 400,
    "message": "One or more fields failed validation.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The workspace does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Delete account logo

`DELETE /v1/accounts/{accountId}/logo`

Remove the account logo image.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |

#### Responses

##### 200 — Logo deleted

```json
{
    "status": 200,
    "message": "",
    "data": []
}
```

##### 404 — The workspace does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### List my accounts

`GET /v1/accounts`

List the workspace accounts the authenticated user belongs to.

Called with an OAuth application token, this returns exactly one workspace: the one the user chose when they authorized the application. Use its `id` as the `{accountId}` segment of every other endpoint — a token is bound to a single workspace, and any request naming a different one is refused. This endpoint needs no particular scope.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token, any scope.

#### Responses

##### 200 — The user's accounts

```json
{
    "status": 200,
    "message": "",
    "data": [
        {
            "resource": "account",
            "id": "example_id_1",
            "name": "Acme Inc.",
            "primary_color": "aabbcc",
            "secondary_color": "112233",
            "notification_sender_type": "User",
            "require_mfa": false,
            "roles": [
                "owner"
            ],
            "is_delete_allowed": true,
            "limits": {
                "webhook_endpoints": 1
            },
            "signing_features": {
                "DigitalCertificate": true,
                "VerificationIdDocumentFaceMatchBasic": false,
                "WhatsappNotification": true,
                "Embed": false,
                "Teams": false
            },
            "created_at": "2026-06-03T03:54:16Z"
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Create account

`POST /v1/accounts`

Create a workspace owned by the authenticated user. Additional workspaces require ownership of a workspace with an active paid subscription or an active user contract.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header).

#### Request Body (required)

Fields (`application/json`):

- `name` (string, required)
- `notification_sender_type` (string) — Who signers see as the notification sender for documents in this account. `User` (default) shows the document owner's name; `Account` shows this account's name.

Example:

```json
{
    "name": "Acme Inc.",
    "notification_sender_type": "Account"
}
```

#### Responses

##### 200 — The created account

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "account",
        "id": "example_id_1",
        "name": "Acme Inc.",
        "primary_color": "aabbcc",
        "secondary_color": "112233",
        "notification_sender_type": "User",
        "require_mfa": false,
        "roles": [
            "owner"
        ],
        "is_delete_allowed": true,
        "limits": {
            "webhook_endpoints": 1
        },
        "signing_features": {
            "DigitalCertificate": true,
            "VerificationIdDocumentFaceMatchBasic": false,
            "WhatsappNotification": true,
            "Embed": false,
            "Teams": false
        },
        "created_at": "2026-06-03T03:54:16Z"
    }
}
```

##### 400 — One or more fields failed validation.

```json
{
    "status": 400,
    "message": "One or more fields failed validation.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 403 — Returns code `FreeWorkspaceLimit` when the owner has reached the free workspace limit.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Get account identity

`GET /v1/accounts/{accountId}/customer`

Retrieve the workspace's identity: the person or company behind it (CPF or CNPJ, legal name, address and contact). Before an identity is saved, every identity field is null, and so is every field of `address`. Only the workspace's owner can call it; other members get `403`. Not available to OAuth applications (`403`), whatever their scopes: call it with an API key or a signed-in user's access token.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |

#### Responses

##### 200 — The account identity

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "string",
        "id": "example_id_4",
        "taxpayer_id": "00000000000",
        "name": "Clínica Sorriso",
        "phone_number": "+5500000000000",
        "email": "user1@example.com",
        "municipal_inscription": "123456",
        "state_inscription": "ISENTO",
        "company": "Clínica Sorriso LTDA",
        "address": {
            "line1": "Av. Paulista",
            "line2": "Sala 201",
            "house_number": "150",
            "neighborhood": "Centro",
            "city": "São Paulo",
            "state": "SP",
            "postal_code": "01310000"
        },
        "created_at": "2026-06-03T03:54:16Z",
        "updated_at": "2026-06-03T03:54:16Z"
    }
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Update account identity

`PUT /v1/accounts/{accountId}/customer`

Save the workspace's identity: the person or company behind it (CPF or CNPJ, legal name, address and contact).

The first call creates the identity and must send `name`, `taxpayer_id`, `phone_number`, `email` and `address` (`line1`, `house_number`, `neighborhood` and `postal_code`). Later calls can send only the fields that change.

Only the workspace's owner can call it; other members get `403`. Not available to OAuth applications (`403`), whatever their scopes: call it with an API key or a signed-in user's access token.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |

#### Request Body (required)

Fields (`application/json`):

- `name` (string) — Full name of the person, or the trading name of the company.
- `taxpayer_id` (string) — CPF (11 digits) or CNPJ (14 chars, may be alphanumeric: A-Z in positions 1–12, numeric check digits).
- `phone_number` (string)
- `email` (string)
- `municipal_inscription` (string) — Municipal registration.
- `state_inscription` (string) — State registration.
- `company` (string) — Legal name of the company.
- `address` (object)

Example:

```json
{
    "name": "Clínica Sorriso",
    "taxpayer_id": "00000000000",
    "phone_number": "+5500000000000",
    "email": "user1@example.com",
    "municipal_inscription": "123456",
    "state_inscription": "ISENTO",
    "company": "Clínica Sorriso LTDA",
    "address": {
        "line1": "Rua das Flores",
        "line2": "Sala 2",
        "house_number": "123",
        "neighborhood": "Centro",
        "city": "Criciúma",
        "state": "SC",
        "postal_code": "88800-000"
    }
}
```

#### Responses

##### 200 — The updated account identity

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "string",
        "id": "example_id_4",
        "taxpayer_id": "00000000000",
        "name": "Clínica Sorriso",
        "phone_number": "+5500000000000",
        "email": "user1@example.com",
        "municipal_inscription": "123456",
        "state_inscription": "ISENTO",
        "company": "Clínica Sorriso LTDA",
        "address": {
            "line1": "Av. Paulista",
            "line2": "Sala 201",
            "house_number": "150",
            "neighborhood": "Centro",
            "city": "São Paulo",
            "state": "SP",
            "postal_code": "01310000"
        },
        "created_at": "2026-06-03T03:54:16Z",
        "updated_at": "2026-06-03T03:54:16Z"
    }
}
```

##### 400 — One or more fields failed validation.

```json
{
    "status": 400,
    "message": "One or more fields failed validation.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Get the workspace notification policy

`GET /v1/accounts/{accountId}/notification-policy`

Which document alerts this workspace sends, set by its owners. Every member can read it; `editable` says whether the requesting user can change it. Not available to third-party OAuth applications (`403`), whatever their scopes. Assinafy's own apps can reach it.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |

#### Responses

##### 200 — The policy

```json
{
    "status": 200,
    "message": "",
    "data": {
        "editable": true,
        "owners_receive_all": false,
        "events": {
            "DocumentCompleted": true,
            "SignerDeclined": true,
            "DocumentCancelled": true,
            "DocumentAboutToExpire": true,
            "DocumentExpired": true,
            "DocumentExpirationReset": true,
            "DocumentProcessingFailed": true,
            "TemplateProcessingFailed": true,
            "SignerWhatsappFailed": true,
            "ContractRenewalNotice": true,
            "ContractExpiring": true,
            "ContractExpired": true,
            "ContractRenewed": true,
            "SignerViewed": false,
            "SignerSigned": true,
            "SignerIdentityReviewRequired": true
        }
    }
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Update the workspace notification policy

`PUT /v1/accounts/{accountId}/notification-policy`

Owners only (`403` for other members). Merges the supplied fields: send only `events` keys you want to change, and/or `owners_receive_all`. An event set to `false` reaches nobody in this workspace, on any channel, whatever each member's own preferences; the identity review e-mail is the exception and is always sent, because the signer cannot continue without it. An unknown field or code, a non-boolean value or an empty body is rejected with `400` and nothing is written. Returns the full policy.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |

#### Request Body (required)

Fields (`application/json`):

- `events` (object) — Every e-mail and push alert, keyed by notification type. `false` means the workspace never sends it. New keys may be added.
- `owners_receive_all` (boolean)

Example:

```json
{
    "events": {
        "DocumentCompleted": true,
        "SignerDeclined": true,
        "DocumentCancelled": true,
        "DocumentAboutToExpire": true,
        "DocumentExpired": true,
        "DocumentExpirationReset": true,
        "DocumentProcessingFailed": true,
        "TemplateProcessingFailed": true,
        "SignerWhatsappFailed": true,
        "ContractRenewalNotice": true,
        "ContractExpiring": true,
        "ContractExpired": true,
        "ContractRenewed": true,
        "SignerViewed": false,
        "SignerSigned": true,
        "SignerIdentityReviewRequired": true
    },
    "owners_receive_all": true
}
```

#### Responses

##### 200 — The updated policy

```json
{
    "status": 200,
    "message": "",
    "data": {
        "editable": true,
        "owners_receive_all": false,
        "events": {
            "DocumentCompleted": true,
            "SignerDeclined": true,
            "DocumentCancelled": true,
            "DocumentAboutToExpire": true,
            "DocumentExpired": true,
            "DocumentExpirationReset": true,
            "DocumentProcessingFailed": true,
            "TemplateProcessingFailed": true,
            "SignerWhatsappFailed": true,
            "ContractRenewalNotice": true,
            "ContractExpiring": true,
            "ContractExpired": true,
            "ContractRenewed": true,
            "SignerViewed": false,
            "SignerSigned": true,
            "SignerIdentityReviewRequired": true
        }
    }
}
```

##### 400 — One or more fields failed validation.

```json
{
    "status": 400,
    "message": "One or more fields failed validation.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Account document KPIs

`GET /v1/accounts/{accountId}/stats`

Precomputed per-account document-funnel KPIs. `granularity=monthly` (default) returns the last 12 months, most recent first; `granularity=daily` with `month=YYYY-MM` returns that month's days. Series are zero-filled. In a workspace with teams, only a member who sees every team reads them (an owner, or a credential an owner made workspace-wide); anyone else gets `403`. Requires the `account:read` OAuth scope.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `account:read`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `granularity` | query | string | no | `monthly` (default) or `daily`. |
| `month` | query | string | no | Target month `YYYY-MM` (required when `granularity=daily`). |

#### Responses

##### 200 — KPI series

```json
{
    "status": 200,
    "message": "",
    "data": [
        {
            "period": "2026-06",
            "documents_uploaded": 42,
            "documents_sent": 37,
            "signature_requests": 61,
            "signature_requests_notification_email": 55,
            "signature_requests_notification_whatsapp": 18,
            "signature_requests_verification_email": 48,
            "signature_requests_verification_whatsapp": 6,
            "signature_requests_verification_digital_certificate": 4,
            "signature_requests_viewed": 44,
            "signature_requests_completed": 52,
            "documents_certified": 30
        }
    ]
}
```

##### 400 — Invalid month

```json
{
    "status": 400,
    "message": "One or more fields failed validation.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 403 — A workspace with teams, for a member who does not see every team.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

## Documents

### List document activities

`GET /v1/documents/{documentId}/activities`

List the activities recorded for a document, newest first (`sort=id` for oldest first). Paged: 20 per page by default; the `X-Pagination-Total-Count`, `X-Pagination-Page-Count`, `X-Pagination-Current-Page` and `X-Pagination-Per-Page` headers describe the full list, and a page past the end returns an empty `data`. Each entry carries an event-specific `payload` snapshot (keys vary per event) and the request `origin` (`ip`, `user-agent`). The e-mail delivery events (`signature_request_delivered`, `signature_request_opened`) go to the webhooks subscribed to them only, not into this list. For a `read_only` member, a payload's identity-check `evidence` is left out.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:read`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `documentId` | path | string | yes | Document ID. |
| `sort` | query | string | no | `-id` (default, newest first) or `id`; `event` or `-event` orders by event name. |
| `page` | query | integer | no | Page number. |
| `per-page` | query | integer | no | Records per page: 20 by default, at most 50; a larger value answers 50 a page. |

#### Responses

##### 200 — Document activities

```json
{
    "status": 200,
    "message": "",
    "data": [
        {
            "id": 4,
            "event": "assignment_created",
            "message": "Assignment created by John Smith.",
            "payload": null,
            "origin": null,
            "created_at": "2022-07-19T19:28:13Z"
        }
    ]
}
```

##### 403 — With a user's token or key, a deactivated membership, a role or an OAuth scope refuses it.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The document is not in the workspace.

```json
{
    "status": 404,
    "message": "Document not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### List documents

`GET /v1/accounts/{accountId}/documents`

List documents of the workspace, most recently updated first. Every row includes its `assignment` and `pages`; an `expand` parameter is ignored. For a lighter list without them, use `GET /v1/accounts/{accountId}/documents/search`.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:read`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `status` | query | string | no | Status filter, e.g. `pending_signature`. |
| `envelope_id` | query | string | no | Only the members of this envelope. Anything but text answers `400`. |
| `method` | query | string | no | Signature method filter. |
| `search` | query | string | no | Partial match on document.name, signer.full_name, signer.email. |
| `tags` | query | string | no | Comma-separated tag IDs; returns documents having ALL listed tags. |
| `sort` | query | string | no | `name` or `updated_at`, ascending; prefix with `-` for descending (`-updated_at`, the default). Other values are ignored. |
| `page` | query | integer | no | Page number. |
| `per-page` | query | integer | no | Records per page: 20 by default, at most 50; a larger value answers 50 a page. |

#### Responses

##### 200 — A page of documents

```json
{
    "status": 200,
    "message": "",
    "data": [
        {
            "resource": "document",
            "id": "example_id_5",
            "account_id": "example_id_6",
            "template_id": null,
            "team_id": null,
            "name": "document.pdf",
            "status": "metadata_ready",
            "artifacts": {
                "original": "https://example.com/example-url-2"
            },
            "is_closed": false,
            "signing_url": "https://example.com/example-url-3",
            "verification_code": "example_secret",
            "verification_url": "https://example.com/example-url-4",
            "decline_reason": null,
            "declined_by": null,
            "tags": [
                {
                    "id": "example_id_7",
                    "name": "string",
                    "color": "ff8800"
                }
            ],
            "assignment": null,
            "pages": [
                {
                    "id": "example_id_8",
                    "number": 1,
                    "height": 2100,
                    "width": 1275,
                    "download_url": "https://example.com/example-url-5"
                }
            ],
            "envelope_id": null,
            "envelope": null,
            "has_contract": true,
            "created_at": "2026-06-03T03:54:16Z",
            "updated_at": "2026-06-03T03:54:16Z"
        }
    ]
}
```

##### 400 — `envelope_id` refused as sent: not text, an entry of `errors`.

```json
{
    "status": 400,
    "message": "Give envelope_id as text.",
    "errors": [
        {
            "field": "envelope_id",
            "code": "Invalid",
            "message": "Give envelope_id as text."
        }
    ]
}
```

##### 403 — With a user's token or key, a deactivated membership, a role or an OAuth scope refuses it.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The workspace does not exist.

```json
{
    "status": 404,
    "message": "Account not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Upload and create document

`POST /v1/accounts/{accountId}/documents`

Create a document from an uploaded file: PDF, or a Word or OpenDocument text file (`.doc`, `.docx`, `.odt`), which is converted to PDF. Maximum file size 25MB; maximum 2000 pages.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |

#### Request Body (required)

Fields (`multipart/form-data`):

- `file` (string, required) — The file to upload: PDF, DOC, DOCX or ODT.
- `team_id` (string) — Files the document under a team you belong to (owners: any team of the workspace); its members see it, as the team is set up. Left out, `null` or empty, no team: everyone in the workspace sees it, as before.

Example:

```json
{
    "file": "string",
    "team_id": "example_id_7"
}
```

#### Responses

##### 200 — The created document

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "document",
        "id": "example_id_5",
        "account_id": "example_id_6",
        "template_id": null,
        "team_id": null,
        "name": "document.pdf",
        "status": "metadata_ready",
        "artifacts": {
            "original": "https://example.com/example-url-2"
        },
        "is_closed": false,
        "signing_url": "https://example.com/example-url-3",
        "verification_code": "example_secret",
        "verification_url": "https://example.com/example-url-4",
        "decline_reason": null,
        "declined_by": null,
        "tags": [
            {
                "id": "example_id_7",
                "name": "string",
                "color": "ff8800"
            }
        ],
        "assignment": null,
        "pages": [
            {
                "id": "example_id_8",
                "number": 1,
                "height": 2100,
                "width": 1275,
                "download_url": "https://example.com/example-url-5"
            }
        ],
        "envelope_id": null,
        "envelope": null,
        "has_contract": true,
        "created_at": "2026-06-03T03:54:16Z",
        "updated_at": "2026-06-03T03:54:16Z"
    }
}
```

##### 400 — One or more fields failed validation.

```json
{
    "status": 400,
    "message": "One or more fields failed validation.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 403 — `team_id` names a team and the plan does not include Teams (`PlanRestricted`); or a role (a `read_only` member), a deactivated membership or an OAuth scope refuses it.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Search documents (lightweight)

`GET /v1/accounts/{accountId}/documents/search`

Search documents of the workspace, returning a compact representation (no expanded assignment/pages).

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:read`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `search` | query | string | no | Search term. |
| `status` | query | string | no |  |
| `envelope_id` | query | string | no | Only the members of this envelope. Anything but text answers `400`. |
| `sort` | query | string | no | `name` or `updated_at`, ascending; prefix with `-` for descending (`-updated_at`, the default). Other values are ignored. |
| `page` | query | integer | no | Page number. |
| `per-page` | query | integer | no | Records per page: 20 by default, at most 50; a larger value answers 50 a page. |

#### Responses

##### 200 — Matching documents

```json
{
    "status": 200,
    "message": "",
    "data": [
        {
            "resource": "document",
            "id": "example_id_5",
            "account_id": "example_id_6",
            "template_id": null,
            "team_id": null,
            "name": "document.pdf",
            "status": "metadata_ready",
            "artifacts": {
                "original": "https://example.com/example-url-2"
            },
            "is_closed": false,
            "signing_url": "https://example.com/example-url-3",
            "verification_code": "example_secret",
            "verification_url": "https://example.com/example-url-4",
            "decline_reason": null,
            "declined_by": null,
            "tags": [
                {
                    "id": "example_id_7",
                    "name": "string",
                    "color": "ff8800"
                }
            ],
            "assignment": null,
            "pages": [
                {
                    "id": "example_id_8",
                    "number": 1,
                    "height": 2100,
                    "width": 1275,
                    "download_url": "https://example.com/example-url-5"
                }
            ],
            "envelope_id": null,
            "envelope": null,
            "has_contract": true,
            "created_at": "2026-06-03T03:54:16Z",
            "updated_at": "2026-06-03T03:54:16Z"
        }
    ]
}
```

##### 400 — `envelope_id` refused as sent: not text, an entry of `errors`.

```json
{
    "status": 400,
    "message": "Give envelope_id as text.",
    "errors": [
        {
            "field": "envelope_id",
            "code": "Invalid",
            "message": "Give envelope_id as text."
        }
    ]
}
```

##### 403 — With a user's token or key, a deactivated membership, a role or an OAuth scope refuses it.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The workspace does not exist.

```json
{
    "status": 404,
    "message": "Account not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### List document statuses

`GET /v1/documents/statuses`

The supported document statuses and whether a document in each status can be deleted.

| Status | Deletable | Description |
|--------|-----------|-------------|
| `uploading` | no | The document upload is in process. |
| `uploaded` | no | The document has been uploaded. |
| `metadata_processing` | no | The initial processing is under way. |
| `metadata_ready` | yes | The initial processing has been completed. |
| `expired` | yes | The signature deadline has been reached. |
| `certificating` | no | The document has been signed and is being certificated. |
| `certificated` | no | The document is certificated. |
| `rejected_by_signer` | yes | A signer declined signing the document. |
| `pending_signature` | yes | The document is waiting for signatures. |
| `pending_identity_review` | yes | Every signer has signed; the document waits for the account to review a signer's identity before it is certificated. Deleting it cancels it and notifies the signers. |
| `rejected_by_user` | yes | The signature process was cancelled by a user. |
| `failed` | yes | The document processing has failed. |

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:read`.

#### Responses

##### 200 — Supported statuses

```json
{
    "status": 200,
    "message": "",
    "data": [
        {
            "code": "metadata_ready",
            "deletable": true
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Get document

`GET /v1/documents/{documentId}`

Get a document by its ID. `decline_reason` is only present when the access token belongs to the document's creator. With a signer access code (`signer-access-code`), only documents the signer has been sent are found, and `assignment` holds only the signer's own items, without `signers`, `signing_urls`, `copy_receivers` or `summary`.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or signer access code (`signer-access-code` query or body parameter) or an OAuth app's token with `documents:read`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `documentId` | path | string | yes | Document ID. |
| `expand` | query | array | no | `envelope_id` adds the id of the envelope the document was sent in, `envelope` its id and name; each is `null` for a document sent on its own. Send both separated by a comma. Read by the workspace only; without it the document reads as it always has. |

#### Responses

##### 200 — The document

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "document",
        "id": "example_id_5",
        "account_id": "example_id_6",
        "template_id": null,
        "team_id": null,
        "name": "document.pdf",
        "status": "metadata_ready",
        "artifacts": {
            "original": "https://example.com/example-url-2"
        },
        "is_closed": false,
        "signing_url": "https://example.com/example-url-3",
        "verification_code": "example_secret",
        "verification_url": "https://example.com/example-url-4",
        "decline_reason": null,
        "declined_by": null,
        "tags": [
            {
                "id": "example_id_7",
                "name": "string",
                "color": "ff8800"
            }
        ],
        "assignment": null,
        "pages": [
            {
                "id": "example_id_8",
                "number": 1,
                "height": 2100,
                "width": 1275,
                "download_url": "https://example.com/example-url-5"
            }
        ],
        "envelope_id": null,
        "envelope": null,
        "has_contract": true,
        "created_at": "2026-06-03T03:54:16Z",
        "updated_at": "2026-06-03T03:54:16Z"
    }
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 403 — With a user's token or key, a deactivated membership, a role or an OAuth scope refuses it.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 400 — The signer's step has not started yet (sequential signing).

```json
{
    "status": 400,
    "message": "This signer is in a pending step and has not been notified yet.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 410 — With a signer's access code: the code is closed.

```json
{
    "status": 410,
    "message": "This signing link is closed. The signed document can be sent again from the signing page.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Delete document

`DELETE /v1/documents/{documentId}`

Delete a document by its ID. Only documents in a deletable status can be removed (see GET /v1/documents/statuses). A document out for signature (`pending_signature`) or held for an identity review (`pending_identity_review`) is cancelled first, as `PUT /v1/documents/{documentId}/cancel` cancels it: its signers and owner are told, and the cancellation is recorded. To cancel it and keep it, use that route instead. A document of an envelope, or one taken out of it, can't be deleted while any of the envelope's documents is open: cancel the envelope (`PUT /v1/accounts/{accountId}/envelopes/{envelopeId}/cancel`) first. With `unassigned_only=true`, a document with an assignment, whatever its status, is left as it is and answers `409` `DocumentAssigned`; the check and the deletion are one step, so an assignment created at the same moment is either found and the document kept, or refused because the document is gone.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `documentId` | path | string | yes | Document ID. |
| `unassigned_only` | query | boolean | no | `true` deletes the document only if it has no assignment, and never cancels one. A scheduled send that hasn't run yet is not an assignment: the document is deleted, and the send fails when it runs, as without the parameter. Absent or `false`: deleted as described above. `1`, `yes` and `on` read as `true`, `0`, `no` and `off` as `false`; any other value, an empty one included, answers `400`. |

#### Responses

##### 200 — Document deleted

```json
{
    "status": 200,
    "message": "",
    "data": []
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 409 — The document belongs to an envelope that is still open (`EnvelopeOpen`), or, with `unassigned_only=true`, has an assignment (`DocumentAssigned`).

```json
{
    "status": 409,
    "message": "Bad request.",
    "data": null,
    "code": "EnvelopeOpen",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 400 — The document is certificated, or still being uploaded or processed, or `unassigned_only` is neither `true` nor `false`.

```json
{
    "status": 400,
    "message": "Cannot delete a document with status: 'uploaded'.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 403 — With a user's token or key, a deactivated membership, a role or an OAuth scope refuses it.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Rename document

`PATCH /v1/documents/{documentId}`

Update a document's name. Only allowed before any assignment is created (i.e. while the document is in `uploaded` or `metadata_ready` status and has no signers yet); once the signature process has started or the document is certificated, the name is locked. The name is normalized: diacritics are removed and unsupported characters are replaced with dashes.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `documentId` | path | string | yes | Document ID. |

#### Request Body (required)

Fields (`application/json`):

- `name` (string, required)

Example:

```json
{
    "name": "Service agreement.pdf"
}
```

#### Responses

##### 200 — The updated document

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "document",
        "id": "example_id_5",
        "account_id": "example_id_6",
        "template_id": null,
        "team_id": null,
        "name": "document.pdf",
        "status": "metadata_ready",
        "artifacts": {
            "original": "https://example.com/example-url-2"
        },
        "is_closed": false,
        "signing_url": "https://example.com/example-url-3",
        "verification_code": "example_secret",
        "verification_url": "https://example.com/example-url-4",
        "decline_reason": null,
        "declined_by": null,
        "tags": [
            {
                "id": "example_id_7",
                "name": "string",
                "color": "ff8800"
            }
        ],
        "assignment": null,
        "pages": [
            {
                "id": "example_id_8",
                "number": 1,
                "height": 2100,
                "width": 1275,
                "download_url": "https://example.com/example-url-5"
            }
        ],
        "envelope_id": null,
        "envelope": null,
        "has_contract": true,
        "created_at": "2026-06-03T03:54:16Z",
        "updated_at": "2026-06-03T03:54:16Z"
    }
}
```

##### 400 — One or more fields failed validation.

```json
{
    "status": 400,
    "message": "One or more fields failed validation.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Cancel document

`PUT /v1/documents/{documentId}/cancel`

Cancel a document out for signature (`pending_signature`) or held for an identity review (`pending_identity_review`), and keep it: it moves to `rejected_by_user`, its signers and owner are told, the cancellation is recorded, and the document, its files and its history stay. `DELETE /v1/documents/{documentId}` runs this same cancel before it deletes. A document every signer has already signed can't be cancelled by this route: its certification is underway, or it already closed. A document of an envelope can't be cancelled on its own while any of the envelope's documents is open: cancel the envelope (`PUT /v1/accounts/{accountId}/envelopes/{envelopeId}/cancel`), or take the document out of it (`DELETE /v1/accounts/{accountId}/envelopes/{envelopeId}/documents/{documentId}`), which cancels it and keeps it.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `documentId` | path | string | yes | Document ID. |

#### Responses

##### 200 — The cancelled document

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "document",
        "id": "example_id_5",
        "account_id": "example_id_6",
        "template_id": null,
        "team_id": null,
        "name": "document.pdf",
        "status": "metadata_ready",
        "artifacts": {
            "original": "https://example.com/example-url-2"
        },
        "is_closed": false,
        "signing_url": "https://example.com/example-url-3",
        "verification_code": "example_secret",
        "verification_url": "https://example.com/example-url-4",
        "decline_reason": null,
        "declined_by": null,
        "tags": [
            {
                "id": "example_id_7",
                "name": "string",
                "color": "ff8800"
            }
        ],
        "assignment": null,
        "pages": [
            {
                "id": "example_id_8",
                "number": 1,
                "height": 2100,
                "width": 1275,
                "download_url": "https://example.com/example-url-5"
            }
        ],
        "envelope_id": null,
        "envelope": null,
        "has_contract": true,
        "created_at": "2026-06-03T03:54:16Z",
        "updated_at": "2026-06-03T03:54:16Z"
    }
}
```

##### 400 — The document is not out for signature or held for an identity review.

```json
{
    "status": 400,
    "message": "Document must be on pending signature status.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 403 — With a user's token or key, a deactivated membership, a role or an OAuth scope refuses it.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 409 — The document belongs to an envelope that is still open (`EnvelopeOpen`), or every signer has signed it: it is being certificated or already is (`DocumentClosed`).

```json
{
    "status": 409,
    "message": "Bad request.",
    "data": null,
    "code": "EnvelopeOpen",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Download document artifact

`GET /v1/documents/{documentId}/download/{artifactName}`

Download a document artifact. With a signer access code only `original` is available (`403` otherwise): signers get the certified copy by e-mail or WhatsApp. Artifact types: original, certificated, certificate-page, pades, bundle. The pades artifact (signers' ICP-Brasil signatures + platform certification box) is only present on documents that had digital-certificate signers; `bundle` is a zip of the original, certificated and certificate-page artifacts, plus the pades artifact on documents that have one.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or signer access code (`signer-access-code` query or body parameter) or an OAuth app's token with `documents:read`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `documentId` | path | string | yes | Document ID. |
| `artifactName` | path | string | yes | Artifact type. |

#### Responses

##### 200 — The artifact binary

##### 403 — A signer access code asked for an artifact other than `original`; or, with a user's token or key, a deactivated membership, a role or an OAuth scope refuses it.

```json
{
    "status": 403,
    "message": "The signed document is sent to the signer by e-mail or WhatsApp.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 410 — The signer access code is closed: the signer finished (for a document of an envelope, every document of it they are on) more than 30 minutes ago.

```json
{
    "status": 410,
    "message": "This signing link is closed. The signed document can be sent again from the signing page.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 400 — The signer's step has not started yet (sequential signing).

```json
{
    "status": 400,
    "message": "This signer is in a pending step and has not been notified yet.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Verify a signed document

`GET /v1/documents/{documentSignatureHash}/verify`

Verify a document by its signature hash (found on a signed document) and return its certification details. Always returns `200`: when the hash is not found or the document is not signed, `is_valid` is `false`, the other fields are `null`, and `message` explains why. Public endpoint.

**Authentication:** none (public endpoint).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `documentSignatureHash` | path | string | yes | The document signature hash. |

#### Responses

##### 200 — Verification result

```json
{
    "status": 200,
    "message": "",
    "data": {
        "hash": "example_id_9",
        "id": "example_id_10",
        "agreement_code": "550E8400-E29B-41D4-A716-446655440000",
        "status": "certificated",
        "page_count": "1",
        "signer_count": "1",
        "completed_count": 1,
        "completed_at": "2023-01-27T19:27:44Z",
        "certificated_at": "2023-01-27T19:27:45Z",
        "verified_at": "2023-01-27T19:27:46Z",
        "is_valid": true,
        "message": ""
    }
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### List document tags

`GET /v1/accounts/{accountId}/documents/{documentId}/tags`

List the tags attached to a document.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:read`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `documentId` | path | string | yes | The document ID. |

#### Responses

##### 200 — Attached tags

```json
{
    "status": 200,
    "message": "",
    "data": [
        {
            "resource": "tag",
            "id": "example_id_11",
            "name": "Contracts",
            "color": "ff8800",
            "created_at": "2026-05-14T12:00:00Z",
            "updated_at": "2026-05-14T12:00:00Z",
            "in_use": true,
            "documents_count": 0,
            "templates_count": 0,
            "default_for_templates_count": 0
        }
    ]
}
```

##### 404 — The document is not found: not in the workspace, or of a team the member does not see.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Replace document tags

`PUT /v1/accounts/{accountId}/documents/{documentId}/tags`

Replace the full set of tags attached to a document.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `documentId` | path | string | yes | The document ID. |

#### Request Body (required)

Fields (`application/json`):

- `tags` (array) — Tag IDs.

Example:

```json
{
    "tags": [
        "string"
    ]
}
```

#### Responses

##### 200 — Updated tags

```json
{
    "status": 200,
    "message": "",
    "data": [
        {
            "resource": "tag",
            "id": "example_id_11",
            "name": "Contracts",
            "color": "ff8800",
            "created_at": "2026-05-14T12:00:00Z",
            "updated_at": "2026-05-14T12:00:00Z",
            "in_use": true,
            "documents_count": 0,
            "templates_count": 0,
            "default_for_templates_count": 0
        }
    ]
}
```

##### 404 — The document is not found: not in the workspace, or of a team the member does not see.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Attach document tags

`POST /v1/accounts/{accountId}/documents/{documentId}/tags`

Attach one or more tags to a document.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `documentId` | path | string | yes | The document ID. |

#### Request Body (required)

Fields (`application/json`):

- `tags` (array) — Tag IDs.

Example:

```json
{
    "tags": [
        "string"
    ]
}
```

#### Responses

##### 200 — Attached tags

```json
{
    "status": 200,
    "message": "",
    "data": [
        {
            "resource": "tag",
            "id": "example_id_11",
            "name": "Contracts",
            "color": "ff8800",
            "created_at": "2026-05-14T12:00:00Z",
            "updated_at": "2026-05-14T12:00:00Z",
            "in_use": true,
            "documents_count": 0,
            "templates_count": 0,
            "default_for_templates_count": 0
        }
    ]
}
```

##### 404 — The document is not found: not in the workspace, or of a team the member does not see.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Detach document tag

`DELETE /v1/accounts/{accountId}/documents/{documentId}/tags/{tagId}`

Detach a single tag from a document.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `documentId` | path | string | yes | The document ID. |
| `tagId` | path | string | yes | The tag ID. |

#### Responses

##### 200 — Tag detached

```json
{
    "status": 200,
    "message": "",
    "data": {
        "detached": true
    }
}
```

##### 404 — The document is not found: not in the workspace, or of a team the member does not see.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### List a document's watchers

`GET /v1/documents/{documentId}/watchers`

The contacts set with **Set a document's watchers**, in the order they were set. A deleted contact is left out.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `documentId` | path | string | yes | Document ID. |

#### Responses

##### 200 — The document's watchers

```json
{
    "status": 200,
    "message": "",
    "data": [
        {
            "resource": "signer",
            "id": "example_id_12",
            "full_name": "Example User",
            "email": "user2@example.com",
            "whatsapp_phone_number": "+5500000000000",
            "government_id": "00000000000",
            "has_accepted_terms": false,
            "language": null
        }
    ]
}
```

##### 403 — An OAuth application token, a deactivated membership or a role refuses it.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The document is not in the workspace.

```json
{
    "status": 404,
    "message": "Document not found."
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Set a document's watchers

`PUT /v1/documents/{documentId}/watchers`

Replaces the document's watchers: up to 10 contacts of the workspace, each with an e-mail address, who follow the document without signing it. Each is e-mailed once the document ends: declined (naming who declined), expired or signed by all. The e-mail names the document and its sender, and nothing else of it: no link, no file. It is queued, so it goes out shortly after. Naming a contact here is what lets them receive it; the workspace's notification settings don't apply to them. A signer named as a watcher gets this e-mail besides their own. They can be set before the document is sent and changed until it ends; an empty list removes them all.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `documentId` | path | string | yes | Document ID. |

#### Request Body (required)

Fields (`application/json`):

- `watcher_ids` (array, required) — Contact ids, as **Create signer** answers them; one given twice counts once.

Example:

```json
{
    "watcher_ids": [
        "example_id_12"
    ]
}
```

#### Responses

##### 200 — The document's watchers

```json
{
    "status": 200,
    "message": "",
    "data": [
        {
            "resource": "signer",
            "id": "example_id_12",
            "full_name": "Example User",
            "email": "user2@example.com",
            "whatsapp_phone_number": "+5500000000000",
            "government_id": "00000000000",
            "has_accepted_terms": false,
            "language": null
        }
    ]
}
```

##### 400 — `watcher_ids` missing or not a list of ids; more than 10; an id that is not a contact of the workspace or a contact without an e-mail address; or the document has ended (expired, signed by all, declined, cancelled or failed).

```json
{
    "status": 400,
    "message": "A document takes at most 10 watchers."
}
```

##### 403 — An OAuth application token, a deactivated membership or a role refuses it.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The document is not in the workspace.

```json
{
    "status": 404,
    "message": "Document not found."
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Download document thumbnail

`GET /v1/documents/{documentId}/thumbnail`

Download the thumbnail image of a document's first page.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or signer access code (`signer-access-code` query or body parameter) or an OAuth app's token with `documents:read`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `documentId` | path | string | yes | Document ID. |
| `artifact` | query | string | no | `certificated`: the page, or the thumbnail, as it is in the signed document, with its signatures and stamps. Only for a certificated document, and only for the workspace's members and apps: `404` when the document isn't certificated or the caller uses a signer's access code. The first request for a page renders it with the pages around it, ten at a time, and the first for the thumbnail renders the first page alone, so it takes longer than the next ones; a request that finds the document's pages being rendered waits up to 30 seconds, then answers `503` with `Retry-After` if they still aren't ready; it answers `503` at once when the API is already rendering as many pages as it allows. Sent with `Cache-Control: no-store`. The certificate pages at the end of the signed file have no page ID and no render, and the visible seal of a document signed with a digital certificate is only in its `pades` file. Any other value is ignored. |

#### Responses

##### 200 — The thumbnail image

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 503 — With `artifact=certificated`: another request was still rendering the page after 30 seconds, or the API was already rendering as many pages as it allows at once. Try again after the `Retry-After` seconds.

```json
{
    "status": 503,
    "message": "The page is still being rendered. Try again in a moment.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 304 — Not modified: the `If-None-Match` or `If-Modified-Since` sent matches the page. No body.

##### 403 — With a user's token or key, a deactivated membership, a role or an OAuth scope refuses it.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 400 — The signer's step has not started yet (sequential signing).

```json
{
    "status": 400,
    "message": "This signer is in a pending step and has not been notified yet.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 410 — With a signer's access code: the code is closed.

```json
{
    "status": 410,
    "message": "This signing link is closed. The signed document can be sent again from the signing page.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Download document page

`GET /v1/documents/{documentId}/pages/{pageId}/download`

Download the rendered image of a specific document page.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or signer access code (`signer-access-code` query or body parameter) or an OAuth app's token with `documents:read`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `documentId` | path | string | yes | Document ID. |
| `pageId` | path | string | yes | The page ID. |
| `artifact` | query | string | no | `certificated`: the page, or the thumbnail, as it is in the signed document, with its signatures and stamps. Only for a certificated document, and only for the workspace's members and apps: `404` when the document isn't certificated or the caller uses a signer's access code. The first request for a page renders it with the pages around it, ten at a time, and the first for the thumbnail renders the first page alone, so it takes longer than the next ones; a request that finds the document's pages being rendered waits up to 30 seconds, then answers `503` with `Retry-After` if they still aren't ready; it answers `503` at once when the API is already rendering as many pages as it allows. Sent with `Cache-Control: no-store`. The certificate pages at the end of the signed file have no page ID and no render, and the visible seal of a document signed with a digital certificate is only in its `pades` file. Any other value is ignored. |

#### Responses

##### 200 — The page image

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 503 — With `artifact=certificated`: another request was still rendering the page after 30 seconds, or the API was already rendering as many pages as it allows at once. Try again after the `Retry-After` seconds.

```json
{
    "status": 503,
    "message": "The page is still being rendered. Try again in a moment.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 304 — Not modified: the `If-None-Match` or `If-Modified-Since` sent matches the page. No body.

##### 403 — With a user's token or key, a deactivated membership, a role or an OAuth scope refuses it.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 400 — The signer's step has not started yet (sequential signing).

```json
{
    "status": 400,
    "message": "This signer is in a pending step and has not been notified yet.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 410 — With a signer's access code: the code is closed.

```json
{
    "status": 410,
    "message": "This signing link is closed. The signed document can be sent again from the signing page.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Create document from template

`POST /v1/accounts/{accountId}/templates/{templateId}/documents`

Generate a new document from a template. The request is checked (roles, fields, balance) before it returns, but the assignment is created in the background, so the response has `status: uploaded` and `assignment: null`. Follow the outcome on `GET /v1/documents/{documentId}` or through webhooks: when the send succeeds the status moves to `pending_signature` and `assignment_created` is sent; when it fails the status becomes `failed`, `document_processing_failed` is sent with the reason, and nothing is charged. When the template has fields, every signing role used must have at least one field; otherwise `400`. A template with placed signer fields sends a `collect` assignment, so it cannot take a `DigitalCertificate` signer (`400`); certificate signing needs a template without placed signer fields. Provide one signer entry per template role. An entry with `id` uses that existing signer; an entry with `email` reuses the account's signer with that email or creates one. A signer whose address was recorded as typed by them while confirming their data is not reused: the first such entry creates a separate signer for the address, which later entries reuse.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `templates:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `templateId` | path | string | yes | The template ID. |
| `Idempotency-Key` | header | string | no | Any text, case-sensitive and new for each document you mean to create (a UUID, say). Retrying with the same key after a lost response answers the document the first request created, as the first response would, and creates and charges nothing, whatever the body says. A key belongs to its template and doesn't expire, so a `failed` document keeps answering it. `404` if that document was deleted; `409` with code `IdempotencyKeyInUse` if the first request is still running: try again. A request refused before its job is queued leaves its key free. |

#### Request Body (required)

Fields (`application/json`):

- `signers` (array, required) — One entry per template role.
- `editor_fields` (array) — Values for the fields placed on the template's `Editor` role, baked into the generated document. The `Editor` role takes no `signers` entry: it is filled only through this list. Every field placed on it needs an entry with a non-empty `value` (`400` otherwise); when it has no fields, send nothing. A CPF field's value written in digits must be a valid CPF (`400` naming the field); other text is stamped as given. In `signers`, every `Signer` role needs an entry (`400` otherwise), and a `CopyReceiver` role takes an entry only for someone who should receive the certified document; a copy receiver's `verification_method`, `notification_methods`, `step` and `sign_as` are ignored.
- `name` (string) — Title for the document. Defaults to the template name.
- `message` (string) — Optional message sent to signers.
- `expires_at` (string or integer or null) — The assignment's expiration: an ISO 8601 date-time or date, or a Unix time; `null`, the number `0`, an empty string or left out, no expiration. Must be at least one hour in the future and no later than 2106-02-07T06:28:15Z. A UTC offset in the value is honored (`2026-12-31T23:59:59-03:00` is `2027-01-01T02:59:59Z`); a value without one is read as UTC, and a date alone (`2026-12-31`) means 23:59 UTC that day. A number, or text that is one, is Unix time in seconds; a value that can't be read as a date, an impossible one such as `2030-02-30` included, answers `400`.
- `tags` (array) — Tag names to attach to the new document. Names that don't exist are auto-created; one a new tag can't take (over 64 characters once trimmed, each run of whitespace counted as one space) answers `400` with `errors`, before any document is made; the entry names the field `name`. The template's default-document-tags are always applied; values here are merged on top (duplicates removed).
- `team_id` (string or null) — Files the document under a team you belong to (owners: any team of the workspace); its members see it, as the team is set up. Left out, `null` or an empty string, no team: everyone in the workspace sees it, as before. A template filed under a team files every document sent from it under that team instead, one the sender must belong to (owners: any): leave `team_id` out or name that team; another team answers `400`.
- `max_total_credits` (number) — Optional ceiling on what this request may spend: refused with `409` and code `CreditCeilingExceeded`, nothing charged, when its `total_credits` is above this. Send the `total_credits` of the last estimate. A value that is not a number of credits, zero or more, answers `400`; numeric text counts, as a form-encoded body sends it. If the cost rises after the request is accepted, as when the plan's documents run out, nothing is charged, the document ends `failed` and `document_processing_failed` carries the reason in `error_message`.

Example:

```json
{
    "signers": [
        {
            "role_id": "example_id_13",
            "id": "example_id_14",
            "email": "user3@example.com",
            "name": "Maria Silva",
            "whatsapp_phone_number": "+5500000000000",
            "verification_method": "Email",
            "notification_methods": [
                "Email"
            ],
            "embedded": false,
            "step": 1,
            "sign_as": "Witness"
        }
    ],
    "editor_fields": [
        {
            "field_id": "example_id_15",
            "value": "Field value"
        }
    ],
    "name": "sample-contract-one-page.pdf",
    "message": "Message to the signers",
    "expires_at": "2099-12-31T23:59:59Z",
    "tags": [
        "string"
    ],
    "team_id": null,
    "max_total_credits": 1.5
}
```

#### Responses

##### 200 — The created document

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "document",
        "id": "example_id_5",
        "account_id": "example_id_6",
        "template_id": null,
        "team_id": null,
        "name": "document.pdf",
        "status": "metadata_ready",
        "artifacts": {
            "original": "https://example.com/example-url-2"
        },
        "is_closed": false,
        "signing_url": "https://example.com/example-url-3",
        "verification_code": "example_secret",
        "verification_url": "https://example.com/example-url-4",
        "decline_reason": null,
        "declined_by": null,
        "tags": [
            {
                "id": "example_id_7",
                "name": "string",
                "color": "ff8800"
            }
        ],
        "assignment": null,
        "pages": [
            {
                "id": "example_id_8",
                "number": 1,
                "height": 2100,
                "width": 1275,
                "download_url": "https://example.com/example-url-5"
            }
        ],
        "envelope_id": null,
        "envelope": null,
        "has_contract": true,
        "created_at": "2026-06-03T03:54:16Z",
        "updated_at": "2026-06-03T03:54:16Z"
    }
}
```

##### 400 — The roles, signers, methods or editor fields sent cannot make a document, `team_id` names no team of the workspace, one the member does not belong to, or another team than the template's (`A document from a template filed under a team goes under that team.`), the template's team is not one the member belongs to, or the workspace lacks the documents (`InsufficientDocuments`) or credits (`InsufficientCredits`) it needs (e.g. `Signer id or email is required.`). A field refused by name, such as an attribute it doesn't take, `tags` or `team_id`, comes with `errors`; a refused signer, role or editor field (`Invalid email.`, `Name is required.`) carries `message` only, and a refused CPF is named in `message`. A `Signer` role's `sign_as` that isn't one of the codes answers `sign_as must be one of: …`, and an `id` sent with it that is empty or neither text nor a number `Signer ID must be a string.`; a copy receiver's `sign_as` is ignored.

```json
{
    "status": 400,
    "message": "The request could not be processed.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 409 — The request costs more than `max_total_credits` (`CreditCeilingExceeded`), or another request with this `Idempotency-Key` is still running (`IdempotencyKeyInUse`). With no `code`: the `Idempotency-Key` already made a document the member does not see (`This Idempotency-Key was already used for another request.`), or the template moved to another team while the document was being made (`The template moved to another team meanwhile: try again.`), and nothing is sent.

```json
{
    "status": 409,
    "message": "Bad request.",
    "data": null,
    "code": "CreditCeilingExceeded",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ],
    "total_credits": 1.5,
    "max_total_credits": 1
}
```

##### 403 — The free workspace exceeds its signer limit (`FreePlanSignerLimit`), the plan lacks a verification or notification method sent, or Teams for a `team_id` sent (`PlanRestricted`), as for any document sent from a template filed under a team, or an OAuth app's token lacks `templates:write` (`InsufficientScope`); also a deactivated membership (`InactiveWorkspaceMember`) or a role.

```json
{
    "status": 403,
    "message": "WhatsApp notification is not available for your current plan.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Estimate document-from-template cost

`POST /v1/accounts/{accountId}/templates/{templateId}/documents/estimate-cost`

Estimate the cost of creating a document from a template without creating it. Contact information is not required — only the role_id and optionally a verification or notification method are needed. Each document always consumes 1 document from the plan's monthly allowance; if exhausted, the ExtraDocument cost is charged from credits (needs_extra_document = true). blocking_reason may be PendingPayment, InsufficientDocuments, or InsufficientCredits. Teams are not checked here: once the workspace's plan lacks Teams, sending from a template filed under a team answers `403` (`PlanRestricted`).

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `templates:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `templateId` | path | string | yes | The template ID. |

#### Request Body (required)

Fields (`application/json`):

- `signers` (array, required) — One entry per template role (editor roles are ignored for cost calculation).

Example:

```json
{
    "signers": [
        {
            "role_id": "example_id_13",
            "verification_method": "Whatsapp",
            "notification_methods": [
                "Whatsapp"
            ],
            "sign_as": "Sign"
        }
    ]
}
```

#### Responses

##### 200 — Cost estimate

```json
{
    "status": 200,
    "message": "",
    "data": {
        "documents": 1,
        "credits": 0.9,
        "needs_extra_document": true,
        "extra_document_cost": 1,
        "total_credits": 1.9,
        "breakdown": [
            {
                "code": "NotificationWhatsapp",
                "name": "Whatsapp Notification",
                "cost": 0.9,
                "quantity": 2,
                "unit_cost": 0.45
            }
        ],
        "document_balance": 0,
        "credit_balance": 10,
        "has_sufficient_resources": true,
        "blocking_reason": null,
        "message": null
    }
}
```

##### 400 — The roles, signers or methods sent cannot make a document (the same rules as creating it), such as a `Signer` role's `sign_as` that isn't one of the codes (`sign_as must be one of: …`); a copy receiver's `sign_as` is ignored.

```json
{
    "status": 400,
    "message": "A signer using a digital certificate must be alone in its signing step.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 403 — The free workspace exceeds its signer limit (`FreePlanSignerLimit`), the plan lacks a verification or notification method sent (`PlanRestricted`), or an OAuth app's token lacks `templates:write` (`InsufficientScope`); also a deactivated membership (`InactiveWorkspaceMember`) or a role.

```json
{
    "status": 403,
    "message": "WhatsApp notification is not available for your current plan.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The template is not in the workspace, or is filed under a team the member does not see, or the workspace does not exist.

```json
{
    "status": 404,
    "message": "Template not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

## Assignments

### List assignments

`GET /v1/assignments`

List the workspace's assignments, oldest first. With an OAuth token the workspace is the token's; otherwise pass `accountId`. Each assignment carries its `document_id`.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:read`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | query | string | no | The workspace ID. Required unless the request uses an OAuth token. |
| `sort` | query | string | no | `created_at` (default, oldest first), `expires_at` or `id`, among the assignment's own columns (not its envelope's or its reminders'); prefix with `-` for descending (`-created_at`, newest first). A value that names none of them is ignored. |
| `page` | query | integer | no | Page number. |
| `per-page` | query | integer | no | Records per page: 20 by default, at most 50; a larger value answers 50 a page. |

#### Responses

##### 200 — A page of assignments

```json
{
    "status": 200,
    "message": "",
    "data": [
        {
            "resource": "assignment",
            "id": "example_id_16",
            "document_id": "example_id_5",
            "created_at": "2026-06-03T03:54:16Z",
            "sender_email": "user4@example.com",
            "method": "virtual",
            "expires_at": null,
            "message": null,
            "signers": [
                {
                    "resource": "signer",
                    "id": "example_id_12",
                    "full_name": "Example User",
                    "email": "user2@example.com",
                    "whatsapp_phone_number": "+5500000000000",
                    "government_id": "00000000000",
                    "has_accepted_terms": false,
                    "language": null,
                    "verification_method": "Email",
                    "notification_methods": [
                        "Email"
                    ],
                    "step": 1,
                    "notified": null,
                    "identity_verification_status": "InReview",
                    "completed": null,
                    "notification_history": null
                }
            ],
            "copy_receivers": [
                {}
            ],
            "items": [
                {
                    "id": "example_id_7",
                    "page": null,
                    "signer": {},
                    "field": null,
                    "display_settings": null,
                    "value": null,
                    "completed": true
                }
            ],
            "summary": {
                "signer_count": 0,
                "completed_count": 0,
                "signers": [
                    {}
                ]
            },
            "signing_urls": [
                {
                    "signer_id": "example_id_7",
                    "url": "https://example.com/example-url-6",
                    "embedded": false
                }
            ]
        }
    ]
}
```

##### 400 — Neither `accountId` nor an OAuth token names the workspace.

```json
{
    "status": 400,
    "message": "An account context is required and was not provided.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 403 — With a user's token or key, a deactivated membership, a role or an OAuth scope refuses it.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The workspace does not exist.

```json
{
    "status": 404,
    "message": "Account not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Create assignment (request signatures)

`POST /v1/documents/{documentId}/assignments`

Request signatures on a document. Use `method: virtual` to sign without input fields, or `method: collect` to place input fields on specific pages.

**Digital certificate signing works only on `virtual` assignments.** A `DigitalCertificate` signer cannot sign placed fields, so a `collect` assignment with one is refused with `400` before anything is charged.

A document takes one assignment: a retry after a lost response answers `400` and charges nothing. Read the document to see whether the first request went through.

For **virtual**, the document may be in `uploaded`, `metadata_processing` or `metadata_ready`; it is promoted to `pending_signature` automatically once metadata processing completes. For **collect**, the document must be in `metadata_ready` (fields reference specific pages).

`step` controls signing order: signers sharing a step sign in parallel, and the next step is notified only after the previous step completes. If supplied, every signer must supply it and values must be contiguous starting at 1.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `documentId` | path | string | yes | Document ID. |

#### Request Body (required)

Fields (`application/json`):

- `method` (string) — `virtual` (the default) signs without input fields; `collect` places input fields on pages. Signers with `DigitalCertificate` verification need `virtual` (`collect` returns `400`).
- `signers` (array) — Required for `virtual`, with at least one signer. For `collect` it may be left out: the signers are the ones on the placed fields, and one listed here, to set its methods, step, capacity or `embedded`, must own a field (`400` otherwise).
- `entries` (array) — Required for `collect`: field placements per page, at least one field in all (`400` otherwise). In `collect`, every signer listed in `signers` must appear once (a contact listed twice, once per capacity, as `signers[].id` says) and own at least one field here; otherwise `400`.
- `message` (string) — Text included in the invitation, by e-mail or WhatsApp.
- `expires_at` (string or integer or null) — An ISO 8601 date-time or date, or a Unix time; `null`, the number `0`, an empty string or left out, no expiration. Must be at least one hour in the future and no later than 2106-02-07T06:28:15Z. A UTC offset in the value is honored (`2026-12-31T23:59:59-03:00` is `2027-01-01T02:59:59Z`); a value without one is read as UTC, and a date alone (`2026-12-31`) means 23:59 UTC that day. A number, or text that is one, is Unix time in seconds; a value that can't be read as a date, an impossible one such as `2030-02-30` included, answers `400`.
- `copy_receiver_ids` (array) — IDs of the workspace's signers who receive a copy of the signed document. An empty or unknown ID answers `400`.
- `reminder` (string or null) — Automatic reminders by e-mail to each signer who hasn't signed: `daily` or `weekly`, counted from the invitation or the last reminder, manual or automatic, up to 5 per signer. They go out on weekdays from 9h to 18h, São Paulo time, only to signers whose notification methods include `Email` and who have an e-mail address (an invitation that lists no notification method, as older ones may, counts as `Email`), and are charged as a manual e-mail reminder (one the balance can't pay is skipped, and tried again the next hour). Not on the free plan: `403` with code `PlanRestricted`, and a workspace that moves to it sends none. They stop when the signer signs or stops them from the link each one carries (**Stop automatic reminders**), when the document closes or its deadline passes, and while the last e-mail of their request bounced for good or was reported as spam (a later e-mail sent, as a manual reminder to a corrected address, lets them go on). Each records `signature_requested` and `signature_reminder_sent`, with the document as the subject. Left out or `null`, none; anything else answers `400`. Set on creation only.
- `require_scroll_to_end` (boolean or null) — `true`: each signer must scroll the document to its end on the signing page before signing. The page holds its signing action until then and signs with `?scrolled_to_end=true`, its statement that the signer did; every signing route, signing several documents at once and with a digital certificate included, refuses this document's signature without it, with `400` and code `ScrollToEndRequired`. The signer's row of the certificate page reads "O signatário declarou ter percorrido o documento até o fim": the page's statement, not a proof. `false`, `null` or left out, signing as before; anything but a JSON boolean (text such as `"true"` included) answers `400`. Set on creation only; the signing page reads it with `GET /v1/sign?expand=require_scroll_to_end`.
- `max_total_credits` (number or null) — Optional ceiling on what this request may spend (`null` or left out, none): refused with `409` and code `CreditCeilingExceeded`, nothing charged, when its `total_credits` is above this. Send the `total_credits` of the last estimate. A value that is not a number of credits, zero or more, answers `400`; numeric text counts, as a form-encoded body sends it.

Example — Create without input (method: virtual, with verification & notification methods):

```json
{
    "method": "virtual",
    "signers": [
        {
            "id": "example_id_17",
            "verification_method": "Email",
            "notification_methods": [
                "Email"
            ],
            "step": 1
        },
        {
            "id": "example_id_18",
            "verification_method": "Whatsapp",
            "notification_methods": [
                "Whatsapp"
            ],
            "step": 2
        }
    ]
}
```

Example — Create with input fields (method: collect, with verification & notification methods):

```json
{
    "method": "collect",
    "signers": [
        {
            "id": "example_id_19",
            "verification_method": "Email",
            "notification_methods": [
                "Email"
            ],
            "step": 1
        },
        {
            "id": "example_id_20",
            "verification_method": "Whatsapp",
            "notification_methods": [
                "Whatsapp"
            ],
            "step": 2
        }
    ],
    "entries": [
        {
            "page_id": "example_id_21",
            "fields": [
                {
                    "signer_id": "example_id_19",
                    "field_id": "example_id_22",
                    "display_settings": {
                        "left": 69,
                        "top": 282,
                        "width": 421,
                        "height": 45.86,
                        "fontFamily": "Arial",
                        "fontSize": 18,
                        "backgroundColor": "rgb(185, 218, 255)"
                    }
                },
                {
                    "signer_id": "example_id_20",
                    "field_id": "example_id_22",
                    "display_settings": {
                        "left": 639,
                        "top": 285,
                        "width": 421,
                        "height": 45.86,
                        "fontFamily": "Arial",
                        "fontSize": 18,
                        "backgroundColor": "rgb(195, 230, 203)"
                    }
                }
            ]
        }
    ]
}
```

Example — Create without input (method: virtual):

```json
{
    "method": "virtual",
    "signers": [
        {
            "id": "example_id_17",
            "step": 1
        },
        {
            "id": "example_id_18",
            "step": 2
        }
    ]
}
```

Example — Create with input fields (method: collect):

```json
{
    "method": "collect",
    "signers": [
        {
            "id": "example_id_19",
            "step": 1
        },
        {
            "id": "example_id_20",
            "step": 2
        }
    ],
    "entries": [
        {
            "page_id": "example_id_21",
            "fields": [
                {
                    "signer_id": "example_id_19",
                    "field_id": "example_id_22",
                    "display_settings": {
                        "left": 69,
                        "top": 282,
                        "width": 421,
                        "height": 45.86,
                        "fontFamily": "Arial",
                        "fontSize": 18,
                        "backgroundColor": "rgb(185, 218, 255)"
                    }
                },
                {
                    "signer_id": "example_id_20",
                    "field_id": "example_id_22",
                    "display_settings": {
                        "left": 639,
                        "top": 285,
                        "width": 421,
                        "height": 45.86,
                        "fontFamily": "Arial",
                        "fontSize": 18,
                        "backgroundColor": "rgb(195, 230, 203)"
                    }
                }
            ]
        }
    ]
}
```

Example — Create without input, one contact signing in two capacities (method: virtual):

```json
{
    "method": "virtual",
    "signers": [
        {
            "id": "example_id_17",
            "sign_as": "LegalRepresentative"
        },
        {
            "id": "example_id_17",
            "sign_as": "AttorneyInFact"
        },
        {
            "id": "example_id_18",
            "sign_as": "Witness"
        }
    ]
}
```

Example — Create with input fields, one contact signing in two capacities (method: collect):

```json
{
    "method": "collect",
    "signers": [
        {
            "id": "example_id_19",
            "sign_as": "LegalRepresentative"
        },
        {
            "id": "example_id_19",
            "sign_as": "AttorneyInFact"
        }
    ],
    "entries": [
        {
            "page_id": "example_id_21",
            "fields": [
                {
                    "signer_id": "example_id_19",
                    "field_id": "example_id_22",
                    "sign_as": "LegalRepresentative",
                    "display_settings": {
                        "left": 69,
                        "top": 282,
                        "width": 421,
                        "height": 45.86,
                        "fontFamily": "Arial",
                        "fontSize": 18,
                        "backgroundColor": "rgb(185, 218, 255)"
                    }
                },
                {
                    "signer_id": "example_id_19",
                    "field_id": "example_id_22",
                    "sign_as": "AttorneyInFact",
                    "display_settings": {
                        "left": 639,
                        "top": 285,
                        "width": 421,
                        "height": 45.86,
                        "fontFamily": "Arial",
                        "fontSize": 18,
                        "backgroundColor": "rgb(185, 218, 255)"
                    }
                }
            ]
        }
    ]
}
```

#### Responses

##### 200 — The created assignment

**Virtual assignment created**

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "assignment",
        "id": "example_id_23",
        "document_id": "example_id_24",
        "created_at": "2021-09-30T18:46:16Z",
        "sender_email": "user4@example.com",
        "method": "virtual",
        "expires_at": null,
        "message": null,
        "signers": [
            {
                "id": "example_id_17",
                "full_name": "Example User",
                "email": "user5@example.com",
                "whatsapp_phone_number": null,
                "government_id": null,
                "has_accepted_terms": false,
                "completed": false,
                "notification_history": [
                    {
                        "event": "signature_request",
                        "status": "sent",
                        "error_code": null,
                        "error_message": null,
                        "sent_at": "2021-09-30T18:46:16Z",
                        "failed_at": null
                    }
                ],
                "verification_method": "Email",
                "notification_methods": [
                    "Email"
                ],
                "step": 1,
                "notified": true,
                "identity_verification_status": null
            },
            {
                "id": "example_id_18",
                "full_name": "Example User",
                "email": "user6@example.com",
                "whatsapp_phone_number": "+5500000000000",
                "government_id": null,
                "has_accepted_terms": false,
                "completed": false,
                "notification_history": [],
                "verification_method": "Whatsapp",
                "notification_methods": [
                    "Whatsapp"
                ],
                "step": 2,
                "notified": false,
                "identity_verification_status": null
            }
        ],
        "copy_receivers": [],
        "items": [
            {
                "id": "example_id_25",
                "page": null,
                "signer": {
                    "id": "example_id_17",
                    "full_name": "Example User",
                    "email": "user5@example.com",
                    "whatsapp_phone_number": null,
                    "government_id": null,
                    "has_accepted_terms": false
                },
                "field": {
                    "id": "example_id_26",
                    "name": "Virtual",
                    "type": "virtual",
                    "regex": null,
                    "is_pre_defined": true,
                    "is_active": true,
                    "is_required": false,
                    "is_standard": false,
                    "is_read_only": false,
                    "is_visible": true
                },
                "display_settings": [],
                "value": null,
                "completed": false
            },
            {
                "id": "example_id_27",
                "page": null,
                "signer": {
                    "id": "example_id_18",
                    "full_name": "Example User",
                    "email": "user6@example.com",
                    "whatsapp_phone_number": "+5500000000000",
                    "government_id": null,
                    "has_accepted_terms": false
                },
                "field": {
                    "id": "example_id_26",
                    "name": "Virtual",
                    "type": "virtual",
                    "regex": null,
                    "is_pre_defined": true,
                    "is_active": true,
                    "is_required": false,
                    "is_standard": false,
                    "is_read_only": false,
                    "is_visible": true
                },
                "display_settings": [],
                "value": null,
                "completed": false
            }
        ],
        "summary": {
            "signer_count": 2,
            "completed_count": 0,
            "signers": [
                {
                    "id": "example_id_17",
                    "full_name": "Example User",
                    "email": "user5@example.com",
                    "whatsapp_phone_number": null,
                    "government_id": null,
                    "has_accepted_terms": false,
                    "completed": false
                },
                {
                    "id": "example_id_18",
                    "full_name": "Example User",
                    "email": "user6@example.com",
                    "whatsapp_phone_number": "+5500000000000",
                    "government_id": null,
                    "has_accepted_terms": false,
                    "completed": false
                }
            ]
        },
        "signing_urls": [
            {
                "signer_id": "example_id_17",
                "url": "https://example.com/example-url-7",
                "embedded": false
            }
        ]
    }
}
```

**Collect assignment created**

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "assignment",
        "id": "example_id_16",
        "document_id": "example_id_24",
        "created_at": "2021-09-30T18:50:23Z",
        "sender_email": "user4@example.com",
        "method": "collect",
        "expires_at": null,
        "message": null,
        "signers": [
            {
                "id": "example_id_19",
                "full_name": "Example User",
                "email": "user7@example.com",
                "whatsapp_phone_number": null,
                "government_id": null,
                "has_accepted_terms": false,
                "completed": false,
                "notification_history": [
                    {
                        "event": "signature_request",
                        "status": "sent",
                        "error_code": null,
                        "error_message": null,
                        "sent_at": "2021-09-30T18:50:23Z",
                        "failed_at": null
                    }
                ],
                "verification_method": "Email",
                "notification_methods": [
                    "Email"
                ],
                "step": 1,
                "notified": true,
                "identity_verification_status": null
            },
            {
                "id": "example_id_20",
                "full_name": "Example User",
                "email": "user8@example.com",
                "whatsapp_phone_number": "+5500000000000",
                "government_id": null,
                "has_accepted_terms": false,
                "completed": false,
                "notification_history": [],
                "verification_method": "Whatsapp",
                "notification_methods": [
                    "Whatsapp"
                ],
                "step": 2,
                "notified": false,
                "identity_verification_status": null
            }
        ],
        "copy_receivers": [],
        "items": [
            {
                "id": "example_id_28",
                "page": {
                    "id": "example_id_21",
                    "number": 1,
                    "height": 2100,
                    "width": 1275,
                    "download_url": "https://example.com/example-url-8"
                },
                "signer": {
                    "id": "example_id_19",
                    "full_name": "Example User",
                    "email": "user7@example.com",
                    "whatsapp_phone_number": null,
                    "government_id": null,
                    "has_accepted_terms": false
                },
                "field": {
                    "id": "example_id_22",
                    "name": "Signature",
                    "type": "signature",
                    "regex": null,
                    "is_pre_defined": true,
                    "is_active": true,
                    "is_required": true,
                    "is_standard": true,
                    "is_read_only": false,
                    "is_visible": true
                },
                "display_settings": {
                    "top": 282,
                    "left": 69,
                    "width": 421,
                    "height": 45.86,
                    "fontSize": 18,
                    "fontFamily": "Arial",
                    "backgroundColor": "rgb(185, 218, 255)"
                },
                "value": null,
                "completed": false
            },
            {
                "id": "example_id_29",
                "page": {
                    "id": "example_id_21",
                    "number": 1,
                    "height": 2100,
                    "width": 1275,
                    "download_url": "https://example.com/example-url-8"
                },
                "signer": {
                    "id": "example_id_20",
                    "full_name": "Example User",
                    "email": "user8@example.com",
                    "whatsapp_phone_number": "+5500000000000",
                    "government_id": null,
                    "has_accepted_terms": false
                },
                "field": {
                    "id": "example_id_22",
                    "name": "Signature",
                    "type": "signature",
                    "regex": null,
                    "is_pre_defined": true,
                    "is_active": true,
                    "is_required": true,
                    "is_standard": true,
                    "is_read_only": false,
                    "is_visible": true
                },
                "display_settings": {
                    "top": 285,
                    "left": 639,
                    "width": 421,
                    "height": 45.86,
                    "fontSize": 18,
                    "fontFamily": "Arial",
                    "backgroundColor": "rgb(195, 230, 203)"
                },
                "value": null,
                "completed": false
            }
        ],
        "summary": {
            "signer_count": 2,
            "completed_count": 0,
            "signers": [
                {
                    "id": "example_id_19",
                    "full_name": "Example User",
                    "email": "user7@example.com",
                    "whatsapp_phone_number": null,
                    "government_id": null,
                    "has_accepted_terms": false,
                    "completed": false
                },
                {
                    "id": "example_id_20",
                    "full_name": "Example User",
                    "email": "user8@example.com",
                    "whatsapp_phone_number": "+5500000000000",
                    "government_id": null,
                    "has_accepted_terms": false,
                    "completed": false
                }
            ]
        },
        "signing_urls": [
            {
                "signer_id": "example_id_19",
                "url": "https://example.com/example-url-9",
                "embedded": false
            }
        ]
    }
}
```

##### 400 — The body cannot make an assignment: a signer, copy receiver, method, step, page, field, expiration or reminder is missing or invalid, `require_scroll_to_end` is not a JSON boolean, the document is not ready or already has one, or the workspace lacks the documents (`InsufficientDocuments`) or credits (`InsufficientCredits`) it needs (e.g. `At least one signer is required.`).

```json
{
    "status": 400,
    "message": "The request could not be processed.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 409 — The request sent `max_total_credits` and costs more now: the client estimates again and decides. Nothing was created or charged.

```json
{
    "status": 409,
    "message": "This request costs 1.5 credits, more than the max_total_credits of 1.",
    "code": "CreditCeilingExceeded",
    "total_credits": 1.5,
    "max_total_credits": 1
}
```

##### 429 — On the free plan, the invitations don't fit the daily signer email limit now (`FreePlanEmailLimit`, with `Retry-After` giving the seconds until they do), or they are more than the whole daily limit, which answers without a code: send to fewer signers at a time. Nothing is kept or charged.

```json
{
    "status": 429,
    "data": null,
    "message": "The free plan has reached its daily signer email limit. Try again in 3 hours.",
    "code": "FreePlanEmailLimit"
}
```

##### 403 — The free workspace exceeds its signer limit (`FreePlanSignerLimit`), the plan lacks a verification or notification method sent, embedded signing, or automatic reminders (`PlanRestricted`), or an OAuth app's token lacks `documents:write` (`InsufficientScope`); also a deactivated membership (`InactiveWorkspaceMember`), a workspace scheduled for deletion, or a role.

```json
{
    "status": 403,
    "message": "WhatsApp notification is not available for your current plan.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The document is not in the workspace.

```json
{
    "status": 404,
    "message": "Document not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 503 — On the free plan, the daily signer email limit could not be checked just now. Nothing is kept or charged; try again in a moment.

```json
{
    "status": 503,
    "data": null,
    "message": "Could not reserve email sending capacity. Try again in a moment."
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Estimate assignment cost

`POST /v1/documents/{documentId}/assignments/estimate-cost`

Estimate the cost of creating an assignment without creating it, returning a cost breakdown and the current account balances. Signer IDs are not required — only the verification/notification method affects cost, except that a contact listed twice, once per capacity, is priced once when both entries give their `id` (see `signers[].id`). Each assignment consumes 1 document from the plan allowance; if exhausted, an extra document is charged from credits (`needs_extra_document` = true). `blocking_reason` may be `PendingPayment`, `InsufficientDocuments` or `InsufficientCredits`.

##### Pricing

Per-unit costs (in credits) used to build the estimate:

| Item | Cost |
|------|------|
| Extra document | 1 credit |
| Email notification | 0 credits |
| WhatsApp notification | depends on the plan, see the table below |
| Digital certificate signature (per signer) | 0.45 credits |
| Identity document verification (per signer) | depends on the plan, see the table below |

WhatsApp notification, per plan:

| Plan | Price per signer |
|------|------------------|
| Pro | 0.4 credits |
| Other plans and enterprise contracts | 0.45 credits |

Identity document verification, per plan:

| Plan | Price per signer |
|------|------------------|
| Free | 1.5 credits |
| Standard | 1 credit |
| Pro | 0.5 credits |
| Other plans and enterprise contracts | 0.25 credits |

`Email` and `Whatsapp` verification are not priced separately — their only line in the `breakdown` is their notification. A `Whatsapp`-verified signer therefore shows up as a WhatsApp notification, because that channel is mandatory for that verification method. A `DigitalCertificate` signer adds the digital-certificate signature cost **on top of** its notification cost; it appears in the `breakdown` under the `SignatureDigitalCertificate` code. An `IdDocumentFaceMatchBasic` signer likewise adds your plan's verification price on top of its notification, under the `VerificationIdDocumentFaceMatchBasic` code.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `documentId` | path | string | yes | Document ID. |

#### Request Body (required)

Fields (`application/json`):

- `method` (string) — Send the method you will create the assignment with. With `collect`, a `DigitalCertificate` signer returns `400`, because certificate signing works only on `virtual` assignments.
- `signers` (array) — Required for `virtual`; each entry may be `{}` to default to Email.
- `entries` (array) — Required for `collect`.

Example:

```json
{
    "method": "virtual",
    "signers": [
        {
            "verification_method": "Whatsapp",
            "sign_as": "Sign",
            "step": 1,
            "embedded": false,
            "id": "example_id_17",
            "notification_methods": [
                "Email"
            ]
        }
    ],
    "entries": [
        {}
    ]
}
```

#### Responses

##### 200 — Cost estimate and balances

```json
{
    "status": 200,
    "message": "",
    "data": {
        "documents": 1,
        "credits": 0.9,
        "needs_extra_document": true,
        "extra_document_cost": 1,
        "total_credits": 1.9,
        "breakdown": [
            {
                "code": "NotificationWhatsapp",
                "name": "Whatsapp Notification",
                "cost": 0.9,
                "quantity": 2,
                "unit_cost": 0.45
            }
        ],
        "document_balance": 0,
        "credit_balance": 10,
        "has_sufficient_resources": true,
        "blocking_reason": null,
        "message": null
    }
}
```

##### 400 — The body cannot make an assignment: the same checks of signers, methods and steps as creating it (and, for a contact listed twice, once per capacity, of their fields with `collect`), and the document must be able to take one (e.g. `At least one signer is required.`).

```json
{
    "status": 400,
    "message": "The request could not be processed.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 403 — The free workspace exceeds its signer limit (`FreePlanSignerLimit`), the plan lacks a verification or notification method sent (`PlanRestricted`), or an OAuth app's token lacks `documents:write` (`InsufficientScope`); also a deactivated membership (`InactiveWorkspaceMember`) or a role.

```json
{
    "status": 403,
    "message": "WhatsApp notification is not available for your current plan.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The document is not in the workspace.

```json
{
    "status": 404,
    "message": "Document not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Resend signature request

`PUT /v1/documents/{documentId}/assignments/{assignmentId}/signers/{signerId}/resend`

Resend the signature-request notification to a signer of the assignment who has not signed yet, while the assignment waits for signatures, before its deadline (`expires_at`). A virtual assignment's signers can be reminded while the document's pages are still being made. Paid notification methods are charged for each message that goes out.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `documentId` | path | string | yes | Document ID. |
| `assignmentId` | path | string | yes | The assignment ID. |
| `signerId` | path | string | yes | The signer ID. |

#### Responses

##### 200 — Resend result

```json
{
    "status": 200,
    "message": "",
    "data": {
        "is_sent": true,
        "document_id": "example_id_7",
        "signer_id": "example_id_7"
    }
}
```

##### 400 — The assignment no longer waits for signatures, the document is closed (certificated, declined, cancelled, expired or failed) or its deadline (`expires_at`) has passed, the signer is not part of the assignment, has already signed, or waits for an earlier signing step; the signer was reminded less than 2 minutes ago, or is being reminded now, or the workspace already reminded them 10 times in the 24 hours since the first of those reminders (one that may have gone out counts; the signer asking for their link again doesn't; for a document of an envelope, a reminder through the envelope or any of its documents counts); or the account lacks credits for the reminder.

```json
{
    "status": 400,
    "message": "This signer has already signed.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The assignment or signer was not found on this document.

```json
{
    "status": 404,
    "message": "Assignment not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 403 — With a user's token or key, a deactivated membership, a role or an OAuth scope refuses it.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 429 — On the free plan, the daily signer email limit has no room for the e-mail now (`FreePlanEmailLimit`, with `Retry-After` giving the seconds until it has). The e-mail does not go out.

```json
{
    "status": 429,
    "message": "The free plan has reached its daily signer email limit. Try again in 3 hours.",
    "data": null,
    "code": "FreePlanEmailLimit",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 503 — On the free plan, the daily signer email limit could not be checked just now. The e-mail does not go out, but the attempt counts as a reminder, toward both limits under `400`. The next one must meet both: 2 minutes after this one and, if this was the tenth, the end of the 24 hours; it can go at whichever comes later.

```json
{
    "status": 503,
    "message": "Could not reserve email sending capacity. Try again in a moment.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Estimate resend cost

`POST /v1/documents/{documentId}/assignments/{assignmentId}/signers/{signerId}/estimate-resend-cost`

Estimate the cost of resending the signature request to a signer. The response has its own shape (`total`, not `total_credits`), because a reminder uses no document. It does not check whether the reminder would be accepted now: the reminder itself refuses a document past its deadline, or a signer reminded too recently or too often (`400`).

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `documentId` | path | string | yes | Document ID. |
| `assignmentId` | path | string | yes | The assignment ID. |
| `signerId` | path | string | yes | The signer ID. |

#### Responses

##### 200 — Cost estimate

```json
{
    "status": 200,
    "message": "",
    "data": {
        "total": 0.45,
        "breakdown": [
            {
                "code": "NotificationWhatsappResend",
                "name": "Whatsapp Notification Resend",
                "cost": 0.45
            }
        ],
        "credit_balance": 10,
        "has_sufficient_credits": true
    }
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The document is not found (not in the workspace, or of a team the member does not see), or the assignment or signer is not on it.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Reset assignment expiration

`PUT /v1/documents/{documentId}/assignments/{assignmentId}/reset-expiration`

Set a new expiration date for an assignment, or remove its expiration by sending `expires_at: null`. Not allowed once the document is closed. `404` when the document is not found, or the assignment is not found on it.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `documentId` | path | string | yes | Document ID. |
| `assignmentId` | path | string | yes | The assignment ID. |

#### Request Body (required)

Fields (`application/json`):

- `expires_at` (string or integer or null, required) — An ISO 8601 date-time or date, or a Unix time; `null`, the number `0`, the text `0` or an empty string removes the expiration — the key itself is required. Must be at least one hour in the future and no later than 2106-02-07T06:28:15Z. A UTC offset in the value is honored (`2026-12-31T23:59:59-03:00` is `2027-01-01T02:59:59Z`); a value without one is read as UTC, and a date alone (`2026-12-31`) means 23:59 UTC that day. A number, or text that is one, is Unix time in seconds; a value that can't be read as a date, an impossible one such as `2030-02-30` included, answers `400`.

Example:

```json
{
    "expires_at": "2099-12-31T23:59:59Z"
}
```

#### Responses

##### 200 — The updated assignment

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "assignment",
        "id": "example_id_16",
        "document_id": "example_id_5",
        "created_at": "2026-06-03T03:54:16Z",
        "sender_email": "user4@example.com",
        "method": "virtual",
        "expires_at": null,
        "message": null,
        "signers": [
            {
                "resource": "signer",
                "id": "example_id_12",
                "full_name": "Example User",
                "email": "user2@example.com",
                "whatsapp_phone_number": "+5500000000000",
                "government_id": "00000000000",
                "has_accepted_terms": false,
                "language": null,
                "verification_method": "Email",
                "notification_methods": [
                    "Email"
                ],
                "step": 1,
                "notified": null,
                "identity_verification_status": "InReview",
                "completed": null,
                "notification_history": null
            }
        ],
        "copy_receivers": [
            {}
        ],
        "items": [
            {
                "id": "example_id_7",
                "page": null,
                "signer": {},
                "field": null,
                "display_settings": null,
                "value": null,
                "completed": true
            }
        ],
        "summary": {
            "signer_count": 0,
            "completed_count": 0,
            "signers": [
                {}
            ]
        },
        "signing_urls": [
            {
                "signer_id": "example_id_7",
                "url": "https://example.com/example-url-6",
                "embedded": false
            }
        ]
    }
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 400 — One or more fields failed validation.

```json
{
    "status": 400,
    "message": "One or more fields failed validation.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 503 — On the free plan, the daily signer email limit could not be checked while e-mailing the signers: the new expiration is saved already, and the signers not yet e-mailed are not told. Read the assignment before sending it again.

```json
{
    "status": 503,
    "data": null,
    "message": "Could not reserve email sending capacity. Try again in a moment."
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Signer identity review

`GET /v1/documents/{documentId}/assignments/{assignmentId}/signers/{signerId}/identity-verification`

The signer's identity-document verification as the account's reviewer sees it. When the provider sends a verification to review, the account decides it with **Decide signer identity review**. The signer can still view and sign meanwhile; the review holds the document's certification instead (status `pending_identity_review` once every signer has signed).
Evidence is a summary kept by Assinafy (no images or biometrics). `evidence_available` is false when the provider keeps none or it could not be fetched yet. While the review is open, `images` lists the evidence images the reviewer can open with **Signer identity review image**. A verification the provider approved directly, without a review, shows no evidence here (`evidence_available` is false); its evidence is on the `signer_identity_verified` activity. For a document of an envelope, the signer's one check of the whole envelope, read from any of its documents they are on. Reachable with the `documents:read` OAuth scope; the images and the decision are not available to third-party OAuth applications (`403`): the review is made by a person, in Assinafy or its apps.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:read`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `documentId` | path | string | yes | Document ID. |
| `assignmentId` | path | string | yes | The assignment ID. |
| `signerId` | path | string | yes | The signer ID. |

#### Responses

##### 200 — Identity review

```json
{
    "status": 200,
    "message": "",
    "data": {
        "id": "example_id_30",
        "status": "InReview",
        "verification_method": "IdDocumentFaceMatchBasic",
        "reason_codes": [
            {
                "code": "NAME_MISMATCH",
                "description": "Nome no documento difere do cadastrado (similaridade 52%)"
            }
        ],
        "evidence_available": true,
        "expected": null,
        "document": null,
        "matches": null,
        "checks": [
            {
                "name": "name",
                "result": "review",
                "score": 0.5217,
                "reasons": [
                    "NAME_MISMATCH"
                ]
            }
        ],
        "images": [
            "document_front",
            "document_back",
            "face"
        ],
        "ruleset_version": "2026-10-12.2",
        "evidence_sha256": "9f2c0d6e4b1a8c3f5e7d9b0a2c4e6f8a1b3d5f7091e2c4a6b8d0f2e4a6c8e0b2",
        "reviewed_by": null,
        "reviewed_at": "2026-10-13T21:05:00Z",
        "review_note": "Conferido por videochamada.",
        "completed_at": "2026-10-13T21:05:00Z"
    }
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The assignment is not found on this document, or the signer or verification is not found.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Signer identity review image

`GET /v1/documents/{documentId}/assignments/{assignmentId}/signers/{signerId}/identity-verification/images/{name}`

One evidence image of a signer identity verification that is `InReview`, for the account's reviewer: the document photos (or the digital document PDF) and the face photo. Fetched from the verification provider on each request and never stored by Assinafy. Available only while the review is open; once it is decided, every image returns 404. `name` must be one of the review's `images`. Not available to third-party OAuth applications (`403`), whatever their scopes: the images are for the person reviewing. Assinafy's own apps can open them with the `documents:read` scope, for the user signed in to them.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `documentId` | path | string | yes | Document ID. |
| `assignmentId` | path | string | yes | The assignment ID. |
| `signerId` | path | string | yes | The signer ID. |
| `name` | path | string | yes | The image, as listed in the review's `images`. |

#### Responses

##### 200 — The image bytes (`image/jpeg`, `image/png`) or the document PDF (`application/pdf`). Sent with `Cache-Control: no-store`.

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The assignment is not found on this document, the signer or verification is not found, the review is not open, or there is no such image.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Decide signer identity review

`POST /v1/documents/{documentId}/assignments/{assignmentId}/signers/{signerId}/identity-verification/review`

Approves or rejects a signer whose identity verification is `InReview`, while the document is `pending_signature` or `pending_identity_review`. Approved: once every signer has signed and no other signer is under review, the document is certificated; the certificate states the approval by review and every difference found. Rejected: the document is cancelled (`rejected_by_user`, with the reviewer as the user) and every signer and copy receiver gets the cancellation notice; the note is never shown to them. The signer gets no message about the decision itself. For a document of an envelope, it decides the signer's one check of the whole envelope, from any of its documents they are on, and is recorded on each of them: approving releases each once signed, and rejecting cancels the whole envelope as its cancel does, each person told once. The decision is also reported to the verification provider. Not available to third-party OAuth applications (`403`), whatever their scopes: the certificate names the person who reviewed. Assinafy's own apps can decide it with the `documents:write` scope, and the reviewer is the user signed in to them.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `documentId` | path | string | yes | Document ID. |
| `assignmentId` | path | string | yes | The assignment ID. |
| `signerId` | path | string | yes | The signer ID. |

#### Request Body (required)

Fields (`application/json`):

- `decision` (string, required)
- `note` (string or null) — Optional. Recorded in the activity log and sent to the provider; never shown to the signer.

Example:

```json
{
    "decision": "Approved",
    "note": "Conferido por videochamada."
}
```

#### Responses

##### 200 — Decided

```json
{
    "status": 200,
    "message": "",
    "data": {
        "id": "example_id_30",
        "status": "InReview",
        "verification_method": "IdDocumentFaceMatchBasic",
        "reason_codes": [
            {
                "code": "NAME_MISMATCH",
                "description": "Nome no documento difere do cadastrado (similaridade 52%)"
            }
        ],
        "evidence_available": true,
        "expected": null,
        "document": null,
        "matches": null,
        "checks": [
            {
                "name": "name",
                "result": "review",
                "score": 0.5217,
                "reasons": [
                    "NAME_MISMATCH"
                ]
            }
        ],
        "images": [
            "document_front",
            "document_back",
            "face"
        ],
        "ruleset_version": "2026-10-12.2",
        "evidence_sha256": "9f2c0d6e4b1a8c3f5e7d9b0a2c4e6f8a1b3d5f7091e2c4a6b8d0f2e4a6c8e0b2",
        "reviewed_by": null,
        "reviewed_at": "2026-10-13T21:05:00Z",
        "review_note": "Conferido por videochamada.",
        "completed_at": "2026-10-13T21:05:00Z"
    }
}
```

##### 400 — Invalid decision, the verification is not `InReview`, or the document is no longer awaiting signatures (for a document of an envelope, none of the signer's documents of it is).

```json
{
    "status": 400,
    "message": "decision must be Approved or Rejected.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The assignment is not found on this document, or the signer or verification is not found.

```json
{
    "status": 404,
    "message": "Identity verification not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Get signer capacities

`GET /v1/documents/{documentId}/signer-capacities`

The capacity each signer of the document's assignment signs in, as the sender gave it with `sign_as` on **Create assignment** or **Create document from template**, or on **Create envelope** for every document of the envelope: `Sign` for a signer given none. In the order **Get document** lists the assignment's signers; an empty list for a document not sent yet. A contact listed twice, once per capacity, has an entry for each, one after the other, in the order of their items: as `signers` listed them for `virtual`, as their first fields came in `entries` for `collect`. Reachable with the `documents:read` OAuth scope.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:read`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `documentId` | path | string | yes | Document ID. |

#### Responses

##### 200 — The signers' capacities

```json
{
    "status": 200,
    "message": "",
    "data": [
        {
            "signer_id": "example_id_17",
            "sign_as": "Witness"
        }
    ]
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The document is not in the workspace.

```json
{
    "status": 404,
    "message": "Document not found."
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Get notification history with delivery times

`GET /v1/documents/{documentId}/notification-history`

Each signer of the document's assignment, in the order **Get document** lists them, with its `notification_history` as **Get document** gives it, each entry adding `delivered_at` and `opened_at`, `null` until then: an e-mail's first delivery and its first open or click; a WhatsApp message's delivery and read as WhatsApp last reported them. `opened_at` is a hint, not proof: a mail app or a link scanner can open a message before anyone reads it, and blocked images or WhatsApp read receipts turned off hide an open. An empty list for a document not sent yet. Reachable with the `documents:read` OAuth scope.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:read`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `documentId` | path | string | yes | Document ID. |

#### Responses

##### 200 — The signers' notification history

```json
{
    "status": 200,
    "message": "",
    "data": [
        {
            "signer_id": "example_id_17",
            "notification_history": [
                {
                    "event": "signature_request",
                    "status": "failed",
                    "error_code": "MailboxFull",
                    "error_message": "A caixa de entrada do destinatário está cheia. Peça ao signatário para liberar espaço ou use outro e-mail.",
                    "sent_at": "2026-07-07T12:00:00Z",
                    "failed_at": "2026-07-07T12:05:00Z",
                    "delivered_at": "2026-07-07T12:00:05Z",
                    "opened_at": "2026-07-07T12:30:00Z"
                }
            ]
        }
    ]
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The document is not in the workspace.

```json
{
    "status": 404,
    "message": "Document not found."
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Schedule an assignment

`POST /v1/documents/{documentId}/scheduled-sends`

Keeps a **Create assignment** request and makes it at `send_at`, as the member who scheduled it, through the same checks and charges as **Create assignment** then. Nothing is sent or charged now, and nothing changes for the document: it can still be sent at once, and the scheduled send then fails when it goes. A document takes one pending scheduled send at a time, counting one being sent. The request is checked now as **Estimate assignment cost** checks it (the method, each signer's methods, the plan's features), and each signer named must be a contact of the workspace; the balance is checked when it is sent. A job checks every five minutes and makes the sends that are due. On a free plan whose daily signer email limit has no room for its invitations then, it is not failed: it stays `pending` with `next_attempt_at` set to when the room is there, the workspace's other due sends waiting behind it in `send_at` order, for up to 7 days after `send_at`, after which it fails. Any other send that can't be made then becomes `failed` with the reason, nothing is charged, and the member who scheduled it is e-mailed; if that member has left the workspace, it is not made as anyone else: it fails and the workspace's active owners are e-mailed. **List scheduled sends**, **Cancel a scheduled send** and **Send a scheduled send now** follow it. Only an active paid plan or a contract schedules: any other workspace gets `403 PlanRestricted` once the request passes the checks above. A send kept before the workspace left its plan still goes, and can still be listed, cancelled or sent now.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `documentId` | path | string | yes | Document ID. |

#### Request Body (required)

Fields (`application/json`):

- `send_at` (string or integer, required) — When to send: ISO 8601 with its offset (none means UTC), or a Unix time. From one hour to 90 days ahead.
- `method` (string) — As in **Create assignment**; `virtual` when left out.
- `signers` (array, required) — As in **Create assignment**; each must be a contact of the workspace.
- `require_scroll_to_end` (boolean or null) — As in **Create assignment**: a JSON boolean, or `null` or left out for none; anything else answers `400` now, when scheduling.
- `expires_at` (string or integer or null) — As in **Create assignment**, an absolute time (ISO 8601 or a Unix time), or null for none; at least two hours after `send_at`, since the request must still have an hour left when it is made.

Example:

```json
{
    "send_at": "2026-11-20T09:00:00-03:00",
    "method": "virtual",
    "signers": [
        {}
    ],
    "require_scroll_to_end": false,
    "expires_at": null
}
```

#### Responses

##### 200 — The scheduled send

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "scheduled_send",
        "id": "example_id_31",
        "type": "assignment",
        "document_ids": [
            "example_id_5"
        ],
        "status": "pending",
        "send_at": "2026-11-20T12:00:00Z",
        "next_attempt_at": null,
        "assignment_id": null,
        "envelope_id": null,
        "failure_reason": null,
        "created_at": "2026-11-14T18:00:00Z",
        "processed_at": null
    }
}
```

##### 400 — `send_at` missing, unreadable, less than an hour or more than 90 days ahead; an `expires_at` less than two hours after it; the document already has an assignment, or a scheduled send pending or being sent; a `reminder` other than `daily`, `weekly` or `null`; a `require_scroll_to_end` other than `true`, `false` or `null`; or the request refused as **Estimate assignment cost** refuses it.

```json
{
    "status": 400,
    "message": "The scheduled send must be at least one hour ahead."
}
```

##### 403 — The free workspace exceeds its signer limit (`FreePlanSignerLimit`), the workspace is on no active paid plan or contract, or the plan lacks a verification or notification method sent, embedded signing, or automatic reminders (`PlanRestricted`), or an OAuth app's token lacks `documents:write` (`InsufficientScope`); also a deactivated membership (`InactiveWorkspaceMember`), a role, or the workspace's deletion pending.

```json
{
    "status": 403,
    "message": "WhatsApp notification is not available for your current plan.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The document is not in the workspace or is filed under a team the member does not reach on their own (scheduling takes its member's own reach, regardless of the app's; once scheduled, a send goes at its time whatever changes in teams since), or a signer named is not a contact of it.

```json
{
    "status": 404,
    "message": "Document not found."
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### List scheduled sends

`GET /v1/accounts/{accountId}/scheduled-sends`

The workspace's scheduled sends, assignments and envelopes, newest first, whatever their status. Paged: 20 per page by default; the `X-Pagination-Total-Count`, `X-Pagination-Page-Count`, `X-Pagination-Current-Page` and `X-Pagination-Per-Page` headers describe the full list. An OAuth app needs `documents:write` here, not only `documents:read`: a failed send's `failure_reason` can say the workspace's balance ran out or a member left, which an app learns only from a request it can make.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:read` and `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `page` | query | integer | no | Page number. |
| `per-page` | query | integer | no | Records per page: 20 by default, at most 50; a larger value answers 50 a page. |
| `document_id` | query | string | no | Only the sends of this document. |

#### Responses

##### 200 — The workspace's scheduled sends

```json
{
    "status": 200,
    "message": "",
    "data": [
        {
            "resource": "scheduled_send",
            "id": "example_id_31",
            "type": "assignment",
            "document_ids": [
                "example_id_5"
            ],
            "status": "pending",
            "send_at": "2026-11-20T12:00:00Z",
            "next_attempt_at": null,
            "assignment_id": null,
            "envelope_id": null,
            "failure_reason": null,
            "created_at": "2026-11-14T18:00:00Z",
            "processed_at": null
        }
    ]
}
```

##### 400 — `document_id` not text.

```json
{
    "status": 400,
    "message": "Give document_id as a document id.",
    "errors": [
        {
            "field": "document_id",
            "code": "Invalid",
            "message": "Give document_id as a document id."
        }
    ]
}
```

##### 403 — An OAuth app's token lacks `documents:read` or `documents:write` (`InsufficientScope`): listing takes both. Also a member deactivated in the workspace (`InactiveWorkspaceMember`), a workspace scheduled for deletion, or an OAuth token of another workspace; a `read_only` member lists them.

```json
{
    "status": 403,
    "message": "Bad request.",
    "data": null,
    "code": "InsufficientScope",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The workspace does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Cancel a scheduled send

`PUT /v1/accounts/{accountId}/scheduled-sends/{scheduledSendId}/cancel`

Cancels a `pending` scheduled send; nothing is sent or charged. A send already being sent, sent, failed or cancelled answers `409`.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `scheduledSendId` | path | string | yes | The scheduled send ID. |

#### Responses

##### 200 — The cancelled scheduled send

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "scheduled_send",
        "id": "example_id_31",
        "type": "assignment",
        "document_ids": [
            "example_id_5"
        ],
        "status": "pending",
        "send_at": "2026-11-20T12:00:00Z",
        "next_attempt_at": null,
        "assignment_id": null,
        "envelope_id": null,
        "failure_reason": null,
        "created_at": "2026-11-14T18:00:00Z",
        "processed_at": null
    }
}
```

##### 403 — An OAuth app's token lacks `documents:write` (`InsufficientScope`). Also a `read_only` member, a member deactivated in the workspace (`InactiveWorkspaceMember`), a workspace scheduled for deletion, or an OAuth token of another workspace.

```json
{
    "status": 403,
    "message": "Bad request.",
    "data": null,
    "code": "InsufficientScope",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The workspace does not exist, or the scheduled send is not the workspace's.

```json
{
    "status": 404,
    "message": "Scheduled send not found."
}
```

##### 409 — Only a `pending` scheduled send can be cancelled.

```json
{
    "status": 409,
    "message": "Only a pending scheduled send can be cancelled."
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Send a scheduled send now

`PUT /v1/accounts/{accountId}/scheduled-sends/{scheduledSendId}/send`

Makes a `pending` scheduled send's request now rather than at `send_at`: as **Create assignment** or **Create envelope** would make it then, as the member who scheduled it, with the same checks and charges. A refusal answers as that route would answer the member who scheduled it: no documents or credits left, a signer removed, the document already sent, the plan without Envelopes, a `max_total_credits` below the cost now (`409` `CreditCeilingExceeded`), the free plan's daily signer email limit with no room now (`429` `FreePlanEmailLimit`, with `Retry-After`), that member gone from the workspace (`400`) or the workspace's deletion pending (`403`); the send then stays `pending`, to go at `send_at` unless cancelled, and no one is e-mailed. A send already being sent, sent, failed or cancelled answers `409`.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `scheduledSendId` | path | string | yes | The scheduled send ID. |

#### Responses

##### 200 — The scheduled send, `sent`, with the assignment or envelope it created

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "scheduled_send",
        "id": "example_id_31",
        "type": "assignment",
        "document_ids": [
            "example_id_5"
        ],
        "status": "pending",
        "send_at": "2026-11-20T12:00:00Z",
        "next_attempt_at": null,
        "assignment_id": null,
        "envelope_id": null,
        "failure_reason": null,
        "created_at": "2026-11-14T18:00:00Z",
        "processed_at": null
    }
}
```

##### 400 — The request refused as **Create assignment** or **Create envelope** refuses it, or the member who scheduled it has left the workspace. The send stays `pending`.

```json
{
    "status": 400,
    "message": "Account does not have enough documents.",
    "code": "InsufficientDocuments"
}
```

##### 403 — The workspace's plan lacks a feature the request uses (`PlanRestricted`), the free workspace exceeds its signer limit (`FreePlanSignerLimit`), or an OAuth app's token lacks `documents:write` (`InsufficientScope`); also a deactivated membership (`InactiveWorkspaceMember`), a role, or the workspace's deletion pending. The send stays `pending`.

```json
{
    "status": 403,
    "message": "WhatsApp notification is not available for your current plan.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The workspace does not exist, or the scheduled send is not the workspace's; or the document an assignment sends no longer exists (`Document not found.`), and the send stays `pending`.

```json
{
    "status": 404,
    "message": "Scheduled send not found."
}
```

##### 409 — Only a `pending` scheduled send can be sent now; or the request's `max_total_credits` is below what it costs now (`CreditCeilingExceeded`, nothing charged), and the send stays `pending`.

```json
{
    "status": 409,
    "message": "Only a pending scheduled send can be sent now."
}
```

##### 429 — The free plan's daily signer email limit has no room for its invitations now (`FreePlanEmailLimit`; `Retry-After` gives the seconds until it has), or they are more than the whole daily limit, which answers without a code. Nothing is charged and the send stays `pending`.

```json
{
    "status": 429,
    "data": null,
    "message": "O plano gratuito atingiu o limite diário de e-mails para signatários. Tente novamente em 3 horas.",
    "code": "FreePlanEmailLimit"
}
```

##### 503 — On the free plan, the daily signer email limit could not be checked just now. Nothing is charged and the send stays `pending`; try again in a moment.

```json
{
    "status": 503,
    "data": null,
    "message": "Could not reserve email sending capacity. Try again in a moment."
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### List WhatsApp notifications

`GET /v1/documents/{documentId}/assignments/{assignmentId}/whatsapp-notifications`

List all WhatsApp notification messages sent for an assignment. The response includes the rendered template text split into `header`, `body` and `buttons` — exactly what the signer would see. In sandbox/stage, WhatsApp messages are simulated (no real delivery) and button URLs include access/verification codes you can use to simulate the signing flow; in production the button URLs are stripped. For a `read_only` member they are stripped in every environment, and a six-digit code in `body` reads `*******`. Requires the `documents:read` OAuth scope.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:read`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `documentId` | path | string | yes | Document ID. |
| `assignmentId` | path | string | yes | The assignment ID. |

#### Responses

##### 200 — WhatsApp notifications

```json
{
    "status": 200,
    "message": "",
    "data": [
        {
            "sent_at": "2026-07-07T12:00:00Z",
            "header": "Documento para assinatura: Contrato de Servico",
            "body": "string",
            "buttons": [
                {
                    "text": "Abrir documento"
                }
            ],
            "phone_number": "+5500000000000",
            "signer_id": "example_id_32"
        }
    ]
}
```

##### 404 — The document is not found: not in the workspace, or of a team the member does not see.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

## Authentication

### Login

`POST /v1/login`

Authenticate with email and password and receive a JWT access token. Returns `403` with code `UserInactive` when the password is right but the user has been deactivated.

**Authentication:** none (public endpoint).

#### Request Body (required)

Fields (`application/json`):

- `email` (string, required)
- `password` (string, required)

Example:

```json
{
    "email": "user9@example.com",
    "password": "example_secret"
}
```

#### Responses

##### 200 — Access token, user and accounts; for a user with two-factor authentication on, the challenge to complete instead (`mfa_required`)

**Signed in**

```json
{
    "status": 200,
    "message": "",
    "data": {
        "access_token": "example_credential",
        "user": {
            "id": "example_id_33",
            "name": "John Smith",
            "email": "user10@example.com",
            "telephone": "+5500000000000",
            "government_id": "00000000000",
            "is_email_verified": false,
            "has_accepted_terms": true,
            "language": "en",
            "is_password_set": true,
            "is_mfa_enabled": false,
            "created_at": "2023-03-03T11:51:34Z",
            "to_be_deleted_at": null
        },
        "accounts": [
            {
                "resource": "account",
                "id": "example_id_1",
                "name": "JS",
                "primary_color": null,
                "secondary_color": null,
                "notification_sender_type": "User",
                "require_mfa": false,
                "roles": [
                    "owner"
                ],
                "is_delete_allowed": true,
                "created_at": "2023-03-03T11:51:34Z"
            }
        ]
    }
}
```

**Two-factor authentication on: the challenge**

```json
{
    "status": 200,
    "message": "",
    "data": {
        "mfa_required": true,
        "mfa_token": "example_secret",
        "methods": [
            "Totp"
        ]
    }
}
```

##### 400 — One or more fields failed validation.

```json
{
    "status": 400,
    "message": "One or more fields failed validation.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Wrong e-mail or password, or no `email` sent.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — The user has been deactivated (code `UserInactive`).

```json
{
    "status": 403,
    "data": null,
    "message": "This user has been deactivated. Contact support.",
    "code": "UserInactive"
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Request password reset

`PUT /v1/authentication/request-password-reset`

Send the user an email with instructions to reset their password. Used when the password was forgotten or never set. An address with no account gets the same `200` and no email, so the answer never tells whether an address has an account. An `email` that is not text answers `400`.

**Authentication:** none (public endpoint).

#### Request Body (required)

Fields (`application/json`):

- `email` (string, required)

Example:

```json
{
    "email": "user9@example.com"
}
```

#### Responses

##### 200 — Reset email sent

```json
{
    "status": 200,
    "message": "",
    "data": {
        "email": "user9@example.com"
    }
}
```

##### 400 — One or more fields failed validation.

```json
{
    "status": 400,
    "message": "One or more fields failed validation.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Reset password

`PUT /v1/authentication/reset-password`

Reset the user's password using the token received by email. A wrong, expired or non-text token, and an address with no account, answer `400`. The new password needs at least 6 characters. A reset ends every session of the user (login tokens issued before it answer `401`) and revokes every connected OAuth app; the user's API key keeps working.

**Authentication:** none (public endpoint).

#### Request Body (required)

Fields (`application/json`):

- `email` (string, required)
- `token` (string) — Token received by email.
- `new_password` (string, required)

Example:

```json
{
    "email": "user9@example.com",
    "token": "example_secret",
    "new_password": "example_secret"
}
```

#### Responses

##### 200 — Password reset

```json
{
    "status": 200,
    "message": "",
    "data": {
        "email": "user9@example.com"
    }
}
```

##### 400 — One or more fields failed validation.

```json
{
    "status": 400,
    "message": "One or more fields failed validation.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Change password

`PUT /v1/authentication/change-password`

Change the authenticated user's password. The body's `email` must be their own address (any letter case); any other address is refused (`403`), whether or not it has an account, and an `email` that is not text answers `400`.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header).

#### Request Body (required)

Fields (`application/json`):

- `email` (string, required)
- `password` (string, required) — The current password.
- `new_password` (string, required) — The new password.

Example:

```json
{
    "email": "user9@example.com",
    "password": "example_secret",
    "new_password": "example_secret"
}
```

#### Responses

##### 200 — Password changed

```json
{
    "status": 200,
    "message": "",
    "data": {
        "email": "user9@example.com"
    }
}
```

##### 400 — One or more fields failed validation.

```json
{
    "status": 400,
    "message": "One or more fields failed validation.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 403 — The address is not the authenticated user's: `You can only change your own password.`

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

## Contracts

### List contracts

`GET /v1/accounts/{accountId}/contracts`

List the contract terms tracked on the workspace's documents, most recently updated first. Every filter is optional and only narrows the list. To catch up after a webhook that never arrived, page this list until the contracts are older than your last sync: every change to the terms, by a user or by the hourly run, moves `updated_at`. Each document's history of contract events is at `GET /v1/documents/{documentId}/activities`.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:read`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `status` | query | array | no | Contract status; several, comma-separated, match any of them. |
| `counterparty` | query | string | no | Part of the counterparty name, or its exact CPF/CNPJ. |
| `search` | query | string | no | Part of the document's name. |
| `end_date_from` | query | string | no | Contracts ending on or after this date. |
| `end_date_to` | query | string | no | Contracts ending on or before this date. |
| `ending_within_days` | query | integer | no | Contracts ending from today (the API's calendar day, Brasília time) to that many days later, both included; `0` is today. Any status: add `status=active` for the ones still in force. |
| `external_system` | query | string | no | System of an external reference, e.g. `hubspot`. |
| `external_id` | query | string | no | ID of an external reference in that system. |
| `sort` | query | string | no | `end_date` or `updated_at`; prefix with `-` for descending (`-updated_at`, the default). Contracts without an end date come last either way. |
| `expand` | query | string | no | `document` embeds each contract's document. |
| `page` | query | integer | no | Page number. |
| `per-page` | query | integer | no | Records per page: 20 by default, at most 50; a larger value answers 50 a page. |

#### Responses

##### 200 — A page of contracts

**A page of contracts**

```json
{
    "status": 200,
    "message": "",
    "data": [
        {
            "document_id": "example_id_34",
            "status": "active",
            "counterparty_name": "Acme Ltda",
            "counterparty_taxpayer_id": "00000000000",
            "value": 120000.5,
            "currency": "BRL",
            "start_date": "2026-11-01",
            "end_date": "2027-10-31",
            "auto_renew": true,
            "renewal_term_months": 12,
            "notice_period_days": 30,
            "term": 1,
            "owner_id": "example_id_35",
            "metadata": {
                "crm_stage": "won"
            },
            "external_references": [
                {
                    "system": "hubspot",
                    "id": "example_id_36"
                }
            ],
            "created_at": "2026-10-23T12:00:00Z",
            "updated_at": "2026-10-23T12:00:00Z"
        }
    ]
}
```

**A page of contracts with their documents (expand=document)**

```json
{
    "status": 200,
    "message": "",
    "data": [
        {
            "document_id": "example_id_34",
            "status": "active",
            "counterparty_name": "Acme Ltda",
            "counterparty_taxpayer_id": "00000000000",
            "value": 120000.5,
            "currency": "BRL",
            "start_date": "2026-11-01",
            "end_date": "2027-10-31",
            "auto_renew": true,
            "renewal_term_months": 12,
            "notice_period_days": 30,
            "term": 1,
            "owner_id": "example_id_35",
            "metadata": {
                "crm_stage": "won"
            },
            "external_references": [
                {
                    "system": "hubspot",
                    "id": "example_id_36"
                }
            ],
            "created_at": "2026-10-23T12:00:00Z",
            "updated_at": "2026-10-23T12:00:00Z",
            "document": {
                "id": "example_id_34",
                "account_id": "example_id_6",
                "template_id": null,
                "name": "Contrato de prestação de serviços.pdf",
                "status": "certificated",
                "artifacts": {
                    "original": "https://example.com/example-url-10"
                },
                "is_closed": true,
                "signing_url": "https://example.com/example-url-11",
                "verification_code": "example_secret",
                "verification_url": "https://example.com/example-url-4",
                "decline_reason": null,
                "declined_by": null,
                "tags": [],
                "created_at": "2026-10-20T14:00:00Z",
                "updated_at": "2026-10-22T09:00:00Z"
            }
        }
    ]
}
```

##### 400 — The request breaks a contract rule. `errors` has one entry per problem found: the `field` as sent (`null` when the request as a whole is refused), a stable `code` to translate, and the `message` in the platform's language; `message` at the top is the first entry's. The contract's own rules on the terms, and the external references' items, report every field that breaks one, an entry per field (its first problem); the other checks (the body, its fields, the contract's state, a renewal's or a link's conditions) stop at the first problem they find. | Code | Field | Refused when | |------|-------|--------------| | `InvalidBody` | — | The body is not a JSON object (a list, a bare value), or a `PUT` of contract terms sends no attribute. | | `UnknownField` | the attribute | The endpoint does not take the attribute; one entry per attribute. | | `NotSingleValue` | the attribute | On a `PUT` of contract terms, a list sent for a term that takes one value (every term but `metadata` and `external_references`). On a link, the same list answers the term's own code. | | `Required` | `parent_document_id`, `relation_type`, `external_references[i].system`, `external_references[i].id` | A first link without `parent_document_id` (a pending link that was removed meanwhile) or `relation_type`; an `external_references` item without `system` or `id` (`i` is its place in the list sent, from 0). | | `Invalid` | the field | The value is not of the field's type or form: `status` not one of the four; `currency` not three letters; `auto_renew` not a boolean; `owner_id` not a user id; `value` not a number; `counterparty_name` holding HTML; `metadata` not an object; `external_references` not a list, an item's `system` (`external_references[i].system`) with characters other than letters, digits, `_`, `-` and `.`, or its `id` (`external_references[i].id`) with an emoji or another 4-byte character; `parent_document_id` not text; `relation_type` not `amendment`, `renewal` or `termination`; `term` not a whole number from 1; `reason` not text. On the list: a filter sent as a list, a `status` not one of the four, `ending_within_days` not a whole number. | | `TooSmall`, `TooBig` | the field | `value` below 0 or above 9999999999999.99; `renewal_term_months` outside 1 to 600; `notice_period_days` (and the list's `ending_within_days`) outside 0 to 3650. | | `TooLong` | the field | `counterparty_name` over 255 characters, counting each emoji as stored (several characters); `counterparty_taxpayer_id` over 20; `reason` over 500; `external_references[i].system` over 64 or `external_references[i].id` over 255. | | `TooMany` | `external_references` | More than 20 items. | | `TooManyDecimals` | `value` | More than two decimal places. | | `InvalidDate` | `start_date`, `end_date`, `updated_at`; the list's `end_date_from`, `end_date_to` | Not a date as `YYYY-MM-DD` (an impossible one such as `2026-02-30` included); `updated_at` not a date and time as the API writes it (`2026-10-23T12:00:00Z`, or with an offset). | | `DateTooEarly` | `start_date`, `end_date` | Before the year 1000. | | `DateTooLate` | `end_date` | A renewal by the term would pass 9999-12-31. | | `EndBeforeStart` | `end_date` | Before `start_date`. | | `InvalidTaxpayerId` | `counterparty_taxpayer_id` | Not a valid CPF or CNPJ (formatted or not). | | `NotAMember` | `owner_id` | Not an active member of the workspace. | | `TooManyKeys` | `metadata` | More than 50 keys. | | `InvalidKey` | `metadata` | A key that is not 1 to 40 letters, digits, `_`, `-` or `.`. | | `InvalidValue` | `metadata` | A value that is not plain text of at most 500 characters. | | `NumberUnderDateKey` | `metadata` | A number under a key ending in `_at`, or `stuck_since`: those keys hold text only. | | `ListKeys` | `metadata` | Keys `0`, `1`, `2`…, which would read back as a list. | | `DuplicateReference` | `external_references` | Two items the database takes for one (accents, `ß` and `ss`); items equal case aside are merged, not refused. | | `StatusNotSettable` | `status` | A tracked contract sent `expired` or `terminated`, or a closed one sent `draft` or `active`: a contract is closed by terminating it and reopened by renewing it. | | `CannotReturnToDraft` | `status` | An `active` contract sent `draft`. | | `ExpiredNeedsPastEndDate` | `end_date` | New terms with status `expired` and no `end_date` before today. | | `TerminatedNeedsEndDate` | `end_date` | New terms with status `terminated` and no `end_date`. | | `UnsignableDocument` | — | New terms, or a first link, on a cancelled, declined or expired document. Terms or a link already on one stay editable. | | `DocumentIsAmendment` | — | Terms of its own for a document linked as an amendment: its terms are the changes it makes. | | `DocumentHasOwnTerms` | — | A link for a document that tracks a contract of its own: a document is a contract or an amendment, never both. | | `ParentHasNoTerms` | `parent_document_id` | The parent named has no contract terms, nor amends a contract that has. | | `ParentTerminated` | `parent_document_id` | The parent contract is terminated. | | `NoTermChanged` | — | An `amendment` that changes no term, also by dropping its last one. A `renewal` or `termination` may change none. | | `TermNotAllowed` | the term | A term the relation type cannot change: a `renewal` changes only `end_date` and `value`, a `termination` only `end_date`. | | `AmendmentApplied` | — | The amendment applied when its document was signed and can no longer change. | | `TermOrEndDateRequired` | — | A renewal sends neither `term` nor `end_date`. | | `TermMismatch` | `term` | Not the contract's current term: the renewal already happened. | | `ContractTerminated` | — | A renewal of a terminated contract. | | `EndDateRequired` | `end_date` | A renewal by the term, or a `renewal` link without `end_date`, of a contract without an end date. | | `EndDateNotAfterCurrent` | `end_date` | A renewal, or a `renewal` link, to a date not after the current end date. | | `AlreadyTerminated` | — | A termination of a contract already terminated. | A body that is not valid JSON is refused before it reaches these endpoints, with the platform's `400` and no `errors`. A link is also checked against what applying it today would give the parent, so a delta the contract would refuse comes back with the contract's own codes.

```json
{
    "status": 400,
    "message": "value must be no less than 0.",
    "errors": [
        {
            "field": "value",
            "code": "TooSmall",
            "message": "value must be no less than 0."
        },
        {
            "field": "currency",
            "code": "Invalid",
            "message": "currency is invalid."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Get a document's contract terms

`GET /v1/accounts/{accountId}/documents/{documentId}/contract`

The contract terms tracked on a document, with `amendments`: the documents that amend, renew or terminate it. For a document that is itself an amendment, its link and delta (`DocumentContractAmendment`) instead. Readable even after the workspace's plan stops including contract tracking.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:read`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `documentId` | path | string | yes | Document ID. |

#### Responses

##### 200 — The contract terms, or the amendment

**The contract terms with their amendments**

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "document_contract",
        "document_id": "example_id_34",
        "status": "active",
        "counterparty_name": "Acme Ltda",
        "counterparty_taxpayer_id": "00000000000",
        "value": 130000,
        "currency": "BRL",
        "start_date": "2026-11-01",
        "end_date": "2028-06-30",
        "auto_renew": true,
        "renewal_term_months": 12,
        "notice_period_days": 30,
        "term": 2,
        "owner_id": "example_id_35",
        "metadata": {
            "crm_stage": "won"
        },
        "external_references": [
            {
                "system": "hubspot",
                "id": "example_id_36"
            }
        ],
        "created_at": "2026-10-23T12:00:00Z",
        "updated_at": "2027-05-12T18:20:00Z",
        "amendments": [
            {
                "document_id": "example_id_37",
                "document_name": "Aditivo 1 - Contrato de prestação de serviços.pdf",
                "parent_document_id": "example_id_34",
                "relation_type": "amendment",
                "number": 1,
                "status": "applied",
                "document_status": "certificated",
                "apply_error": null,
                "currency": "BRL",
                "terms": {
                    "value": 130000,
                    "end_date": "2028-06-30"
                },
                "changes": {
                    "value": {
                        "from": 120000.5,
                        "to": 130000
                    },
                    "end_date": {
                        "from": "2027-10-31",
                        "to": "2028-06-30"
                    },
                    "term": {
                        "from": 1,
                        "to": 2
                    }
                },
                "applied_at": "2027-05-12T18:20:00Z",
                "created_at": "2027-05-10T15:00:00Z",
                "updated_at": "2027-05-12T18:20:00Z"
            }
        ]
    }
}
```

**The amendment, waiting for its signature**

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "document_contract_amendment",
        "document_id": "example_id_37",
        "document_name": "Aditivo 1 - Contrato de prestação de serviços.pdf",
        "parent_document_id": "example_id_34",
        "relation_type": "amendment",
        "number": null,
        "status": "pending",
        "document_status": "pending_signature",
        "apply_error": null,
        "currency": "BRL",
        "terms": {
            "value": 130000,
            "end_date": "2028-06-30"
        },
        "changes": {
            "value": {
                "from": 120000.5,
                "to": 130000
            },
            "end_date": {
                "from": "2027-10-31",
                "to": "2028-06-30"
            },
            "term": {
                "from": 1,
                "to": 2
            }
        },
        "applied_at": null,
        "created_at": "2027-05-10T15:00:00Z",
        "updated_at": "2027-05-10T15:00:00Z"
    }
}
```

##### 404 — The document is not in the workspace (`Document not found.`), or carries no contract terms (on a read: neither its own nor those of a contract it amends whose document still exists). Only the second has a `code`, `NoContractTerms`, so a document without terms can be told from one that is not there.

```json
{
    "status": 404,
    "message": "This document has no contract terms.",
    "code": "NoContractTerms"
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Set a document's contract terms

`PUT /v1/accounts/{accountId}/documents/{documentId}/contract`

Creates the document's contract terms, or changes only the attributes sent (see the request body for what `null` does). `external_references`, when sent, replaces the whole list. Records a `document_contract_updated` event when the terms change; a retry that changes nothing records none. The body must be a JSON object with at least one attribute. With `parent_document_id`, the document is instead linked as an amendment, renewal or termination of that contract (or of any document in its family, resolved to the root) and the other attributes are the terms it changes; a later `PUT` on a pending amendment merges into that delta (a `null` drops a key) and `parent_document_id: null` unlinks it; every change to the link records `document_contract_amendment_updated` on this document. The delta applies to the parent once the document is certificated (at once, if it already is), in signing order (the order the documents' certifications were recorded in, fixed for each once it is; a certificated document with none recorded waits, and is placed by its certification time an hour on): instruments signed earlier apply first, one that cannot holds the later ones back, and an instrument signed before one already applied is blocked instead of applied over it. Applying records `document_contract_amended`; an applied amendment is read-only. A cancelled, declined or expired document takes no new terms and no new link; terms or a link already on one stay and can still change. Send the `updated_at` you read with the write to have it refused (`409`) if the contract or link changed meanwhile. Contract tracking comes with every standard plan, the free plan too; `403` when the workspace's current subscription lacks it.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `documentId` | path | string | yes | Document ID. |

#### Request Body (required)

Fields (`application/json`):

- `status` (string) — On creation any status, so a contract that ended before it was tracked is registered as it ended: `expired` needs an `end_date` in the past, `terminated` its `end_date`; neither is walked by the lifecycle. Afterwards only `draft` or `active` (a contract in force never goes back to `draft`): `expired` and `terminated` are set by the lifecycle and the terminate endpoint; a closed contract is reopened by renewing it.
- `counterparty_name` (string or null) — Emoji are kept; other characters outside the 3-byte range are dropped.
- `counterparty_taxpayer_id` (string or null) — A valid CPF or CNPJ, formatted or not.
- `value` (number or null) — Two decimal places at most.
- `currency` (string or null) — Three letters, such as `BRL` or `USD`, stored in capitals; `BRL` when a `value` is set without one.
- `start_date` (string or null) — `YYYY-MM-DD`, from the year 1000.
- `end_date` (string or null) — `YYYY-MM-DD`, on or after `start_date`.
- `auto_renew` (boolean) — Whether the hourly run starts the next term the day after `end_date`, by `renewal_term_months`, instead of expiring the contract.
- `renewal_term_months` (integer or null) — How far a renewal by the term moves `end_date`; 12 when unset.
- `notice_period_days` (integer or null) — Days before `end_date` the notice period starts (`document_contract_renewal_notice`); none when unset.
- `owner_id` (string or null) — An active member of this workspace.
- `metadata` (object or null) — Your own fields: up to 50 keys of 1 to 40 letters, digits, `_`, `-` or `.`, each holding plain text of at most 500 characters; no number under a key ending in `_at`, or `stuck_since`.
- `external_references` (array or null) — Replaces the whole list; `[]` or `null` clears it. Two items whose `system` and `id` compare equal case aside are one reference (the first sent is kept); a pair the database takes for one beyond that (accents, `ß` and `ss`) answers `400`.
- `parent_document_id` (string or null) — Links the document as an amendment of this contract document, or of any document in its family (resolved to the root); `null` unlinks a pending amendment. With it, the other attributes are the terms the instrument changes, not terms of its own; on a pending amendment a `null` value drops that term from the delta rather than clearing it on the parent.
- `relation_type` (string) — Required on the first link. `amendment` may change `value`, `currency`, `start_date` (effective from, display only), `end_date`, `auto_renew`, `renewal_term_months`, `notice_period_days`, `counterparty_name`, `counterparty_taxpayer_id` and `metadata`; `renewal` only `end_date` and `value`; `termination` only `end_date` (the effective date).
- `updated_at` (string) — Optional precondition: the `updated_at` the client read the contract (or this document's amendment link) with, as the API returned it. If the contract or link changed since, nothing is written and the answer is `409` with `code: ContractChanged`. Not sent, or `null`: the write applies whatever changed meanwhile (last write wins). Compared to the second; a fraction of a second, as a JavaScript date prints it, is read and ignored. New terms and a first link have nothing to have read, so sending one answers `409`; on a pending amendment, send the link's own `updated_at` (the GET on that document).

Example — Set every term:

```json
{
    "status": "active",
    "counterparty_name": "Acme Ltda",
    "counterparty_taxpayer_id": "00000000000",
    "value": 120000.5,
    "currency": "BRL",
    "start_date": "2026-11-01",
    "end_date": "2027-10-31",
    "auto_renew": true,
    "renewal_term_months": 12,
    "notice_period_days": 30,
    "owner_id": "example_id_35",
    "metadata": {
        "crm_stage": "won"
    },
    "external_references": [
        {
            "system": "hubspot",
            "id": "example_id_36"
        }
    ]
}
```

Example — Change one term, clear another:

```json
{
    "notice_period_days": 60,
    "counterparty_name": null
}
```

Example — Replace the external references:

```json
{
    "external_references": [
        {
            "system": "hubspot",
            "id": "example_id_36"
        },
        {
            "system": "erp",
            "id": "example_id_38"
        }
    ]
}
```

Example — Link an aditivo that changes the value and the end date:

```json
{
    "parent_document_id": "example_id_34",
    "relation_type": "amendment",
    "value": 130000,
    "end_date": "2028-06-30"
}
```

#### Responses

##### 200 — The contract terms as saved, or the amendment as linked

**The contract terms**

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "document_contract",
        "document_id": "example_id_34",
        "status": "active",
        "counterparty_name": "Acme Ltda",
        "counterparty_taxpayer_id": "00000000000",
        "value": 120000.5,
        "currency": "BRL",
        "start_date": "2026-11-01",
        "end_date": "2027-10-31",
        "auto_renew": true,
        "renewal_term_months": 12,
        "notice_period_days": 30,
        "term": 1,
        "owner_id": "example_id_35",
        "metadata": {
            "crm_stage": "won"
        },
        "external_references": [
            {
                "system": "hubspot",
                "id": "example_id_36"
            }
        ],
        "created_at": "2026-10-23T12:00:00Z",
        "updated_at": "2026-10-23T12:00:00Z"
    }
}
```

**The amendment, waiting for its signature**

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "document_contract_amendment",
        "document_id": "example_id_37",
        "document_name": "Aditivo 1 - Contrato de prestação de serviços.pdf",
        "parent_document_id": "example_id_34",
        "relation_type": "amendment",
        "number": null,
        "status": "pending",
        "document_status": "pending_signature",
        "apply_error": null,
        "currency": "BRL",
        "terms": {
            "value": 130000,
            "end_date": "2028-06-30"
        },
        "changes": {
            "value": {
                "from": 120000.5,
                "to": 130000
            },
            "end_date": {
                "from": "2027-10-31",
                "to": "2028-06-30"
            },
            "term": {
                "from": 1,
                "to": 2
            }
        },
        "applied_at": null,
        "created_at": "2027-05-10T15:00:00Z",
        "updated_at": "2027-05-10T15:00:00Z"
    }
}
```

**The amendment, applied to the parent**

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "document_contract_amendment",
        "document_id": "example_id_37",
        "document_name": "Aditivo 1 - Contrato de prestação de serviços.pdf",
        "parent_document_id": "example_id_34",
        "relation_type": "amendment",
        "number": 1,
        "status": "applied",
        "document_status": "certificated",
        "apply_error": null,
        "currency": "BRL",
        "terms": {
            "value": 130000,
            "end_date": "2028-06-30"
        },
        "changes": {
            "value": {
                "from": 120000.5,
                "to": 130000
            },
            "end_date": {
                "from": "2027-10-31",
                "to": "2028-06-30"
            },
            "term": {
                "from": 1,
                "to": 2
            }
        },
        "applied_at": "2027-05-12T18:20:00Z",
        "created_at": "2027-05-10T15:00:00Z",
        "updated_at": "2027-05-12T18:20:00Z"
    }
}
```

##### 400 — The request breaks a contract rule. `errors` has one entry per problem found: the `field` as sent (`null` when the request as a whole is refused), a stable `code` to translate, and the `message` in the platform's language; `message` at the top is the first entry's. The contract's own rules on the terms, and the external references' items, report every field that breaks one, an entry per field (its first problem); the other checks (the body, its fields, the contract's state, a renewal's or a link's conditions) stop at the first problem they find. | Code | Field | Refused when | |------|-------|--------------| | `InvalidBody` | — | The body is not a JSON object (a list, a bare value), or a `PUT` of contract terms sends no attribute. | | `UnknownField` | the attribute | The endpoint does not take the attribute; one entry per attribute. | | `NotSingleValue` | the attribute | On a `PUT` of contract terms, a list sent for a term that takes one value (every term but `metadata` and `external_references`). On a link, the same list answers the term's own code. | | `Required` | `parent_document_id`, `relation_type`, `external_references[i].system`, `external_references[i].id` | A first link without `parent_document_id` (a pending link that was removed meanwhile) or `relation_type`; an `external_references` item without `system` or `id` (`i` is its place in the list sent, from 0). | | `Invalid` | the field | The value is not of the field's type or form: `status` not one of the four; `currency` not three letters; `auto_renew` not a boolean; `owner_id` not a user id; `value` not a number; `counterparty_name` holding HTML; `metadata` not an object; `external_references` not a list, an item's `system` (`external_references[i].system`) with characters other than letters, digits, `_`, `-` and `.`, or its `id` (`external_references[i].id`) with an emoji or another 4-byte character; `parent_document_id` not text; `relation_type` not `amendment`, `renewal` or `termination`; `term` not a whole number from 1; `reason` not text. On the list: a filter sent as a list, a `status` not one of the four, `ending_within_days` not a whole number. | | `TooSmall`, `TooBig` | the field | `value` below 0 or above 9999999999999.99; `renewal_term_months` outside 1 to 600; `notice_period_days` (and the list's `ending_within_days`) outside 0 to 3650. | | `TooLong` | the field | `counterparty_name` over 255 characters, counting each emoji as stored (several characters); `counterparty_taxpayer_id` over 20; `reason` over 500; `external_references[i].system` over 64 or `external_references[i].id` over 255. | | `TooMany` | `external_references` | More than 20 items. | | `TooManyDecimals` | `value` | More than two decimal places. | | `InvalidDate` | `start_date`, `end_date`, `updated_at`; the list's `end_date_from`, `end_date_to` | Not a date as `YYYY-MM-DD` (an impossible one such as `2026-02-30` included); `updated_at` not a date and time as the API writes it (`2026-10-23T12:00:00Z`, or with an offset). | | `DateTooEarly` | `start_date`, `end_date` | Before the year 1000. | | `DateTooLate` | `end_date` | A renewal by the term would pass 9999-12-31. | | `EndBeforeStart` | `end_date` | Before `start_date`. | | `InvalidTaxpayerId` | `counterparty_taxpayer_id` | Not a valid CPF or CNPJ (formatted or not). | | `NotAMember` | `owner_id` | Not an active member of the workspace. | | `TooManyKeys` | `metadata` | More than 50 keys. | | `InvalidKey` | `metadata` | A key that is not 1 to 40 letters, digits, `_`, `-` or `.`. | | `InvalidValue` | `metadata` | A value that is not plain text of at most 500 characters. | | `NumberUnderDateKey` | `metadata` | A number under a key ending in `_at`, or `stuck_since`: those keys hold text only. | | `ListKeys` | `metadata` | Keys `0`, `1`, `2`…, which would read back as a list. | | `DuplicateReference` | `external_references` | Two items the database takes for one (accents, `ß` and `ss`); items equal case aside are merged, not refused. | | `StatusNotSettable` | `status` | A tracked contract sent `expired` or `terminated`, or a closed one sent `draft` or `active`: a contract is closed by terminating it and reopened by renewing it. | | `CannotReturnToDraft` | `status` | An `active` contract sent `draft`. | | `ExpiredNeedsPastEndDate` | `end_date` | New terms with status `expired` and no `end_date` before today. | | `TerminatedNeedsEndDate` | `end_date` | New terms with status `terminated` and no `end_date`. | | `UnsignableDocument` | — | New terms, or a first link, on a cancelled, declined or expired document. Terms or a link already on one stay editable. | | `DocumentIsAmendment` | — | Terms of its own for a document linked as an amendment: its terms are the changes it makes. | | `DocumentHasOwnTerms` | — | A link for a document that tracks a contract of its own: a document is a contract or an amendment, never both. | | `ParentHasNoTerms` | `parent_document_id` | The parent named has no contract terms, nor amends a contract that has. | | `ParentTerminated` | `parent_document_id` | The parent contract is terminated. | | `NoTermChanged` | — | An `amendment` that changes no term, also by dropping its last one. A `renewal` or `termination` may change none. | | `TermNotAllowed` | the term | A term the relation type cannot change: a `renewal` changes only `end_date` and `value`, a `termination` only `end_date`. | | `AmendmentApplied` | — | The amendment applied when its document was signed and can no longer change. | | `TermOrEndDateRequired` | — | A renewal sends neither `term` nor `end_date`. | | `TermMismatch` | `term` | Not the contract's current term: the renewal already happened. | | `ContractTerminated` | — | A renewal of a terminated contract. | | `EndDateRequired` | `end_date` | A renewal by the term, or a `renewal` link without `end_date`, of a contract without an end date. | | `EndDateNotAfterCurrent` | `end_date` | A renewal, or a `renewal` link, to a date not after the current end date. | | `AlreadyTerminated` | — | A termination of a contract already terminated. | A body that is not valid JSON is refused before it reaches these endpoints, with the platform's `400` and no `errors`. A link is also checked against what applying it today would give the parent, so a delta the contract would refuse comes back with the contract's own codes.

```json
{
    "status": 400,
    "message": "value must be no less than 0.",
    "errors": [
        {
            "field": "value",
            "code": "TooSmall",
            "message": "value must be no less than 0."
        },
        {
            "field": "currency",
            "code": "Invalid",
            "message": "currency is invalid."
        }
    ]
}
```

##### 403 — Contract tracking is not available to the workspace (`PlanRestricted`): its current subscription lacks it (a custom contract that leaves it out, or an administrator's removal), or it is turned off for the whole service. It comes with every standard plan, the free plan too. A `read_only` member or another role refusal answers `403` too, without a `code`; a deactivated membership's carries `InactiveWorkspaceMember`, and an OAuth app's token without `documents:write` `InsufficientScope`.

```json
{
    "status": 403,
    "message": "Contract tracking is not available for your current plan.",
    "code": "PlanRestricted"
}
```

##### 409 — The write sent the `updated_at` it read the contract (or the amendment link) with, and the contract changed since: by another user, an integration or the hourly run. Nothing was written. Read it again, check the change still applies, and send it with the new `updated_at`.

```json
{
    "status": 409,
    "message": "The contract changed after it was read; read it again and resend the change.",
    "code": "ContractChanged"
}
```

##### 404 — The document is not in the workspace, the `parent_document_id` names a document outside it, or `parent_document_id: null` is sent for a document that is not an amendment.

```json
{
    "status": 404,
    "message": "Document not found."
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### List the contracts related to a document

`GET /v1/accounts/{accountId}/documents/{documentId}/contract/related`

The family the document belongs to, seen from its root: the contract terms with every amendment, renewal and termination document linked to them (`amendments`). Works from the contract document and from any of its amendments alike.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:read`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `documentId` | path | string | yes | Document ID. |
| `expand` | query | string | no | `document` embeds the root contract's document, its `name` included, so an amendment's page names its parent without a second read; each entry of `amendments` already carries its own `document_name`. Without it the answer is as before. |

#### Responses

##### 200 — The root contract and its family

**The contract terms with their amendments**

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "document_contract",
        "document_id": "example_id_34",
        "status": "active",
        "counterparty_name": "Acme Ltda",
        "counterparty_taxpayer_id": "00000000000",
        "value": 130000,
        "currency": "BRL",
        "start_date": "2026-11-01",
        "end_date": "2028-06-30",
        "auto_renew": true,
        "renewal_term_months": 12,
        "notice_period_days": 30,
        "term": 2,
        "owner_id": "example_id_35",
        "metadata": {
            "crm_stage": "won"
        },
        "external_references": [
            {
                "system": "hubspot",
                "id": "example_id_36"
            }
        ],
        "created_at": "2026-10-23T12:00:00Z",
        "updated_at": "2027-05-12T18:20:00Z",
        "amendments": [
            {
                "document_id": "example_id_37",
                "document_name": "Aditivo 1 - Contrato de prestação de serviços.pdf",
                "parent_document_id": "example_id_34",
                "relation_type": "amendment",
                "number": 1,
                "status": "applied",
                "document_status": "certificated",
                "apply_error": null,
                "currency": "BRL",
                "terms": {
                    "value": 130000,
                    "end_date": "2028-06-30"
                },
                "changes": {
                    "value": {
                        "from": 120000.5,
                        "to": 130000
                    },
                    "end_date": {
                        "from": "2027-10-31",
                        "to": "2028-06-30"
                    },
                    "term": {
                        "from": 1,
                        "to": 2
                    }
                },
                "applied_at": "2027-05-12T18:20:00Z",
                "created_at": "2027-05-10T15:00:00Z",
                "updated_at": "2027-05-12T18:20:00Z"
            }
        ]
    }
}
```

##### 404 — The document is not in the workspace (`Document not found.`), or carries no contract terms (on a read: neither its own nor those of a contract it amends whose document still exists). Only the second has a `code`, `NoContractTerms`, so a document without terms can be told from one that is not there.

```json
{
    "status": 404,
    "message": "This document has no contract terms.",
    "code": "NoContractTerms"
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Renew a contract

`POST /v1/accounts/{accountId}/documents/{documentId}/contract/renew`

Starts the contract's next term: `end_date` moves by `renewal_term_months` (12 when unset), or to the `end_date` sent, which must be after the current one. A `value` sent replaces the current one. Reopens an expired contract; a terminated one returns `400`. Steps `term`, so the lifecycle alerts run again for the new term. Records a `document_contract_renewed` event. Contract tracking comes with every standard plan, the free plan too; `403` when the workspace's current subscription lacks it. The body names the `term` the renewal starts from (the contract's current one) or the `end_date` it renews to, so a renewal answered with a `5xx` error, or whose answer was lost, is safe to send again: the repeat is refused with `400`, as the contract is then in its next term and that date is no longer after the current one (or with `409`, when it sends the `updated_at` it read).

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `documentId` | path | string | yes | Document ID. |

#### Request Body

Fields (`application/json`):

- `end_date` (string or null) — The new end date, after the current one. Absent, empty or `null`: the current end date plus the renewal term, stepped until it is in the future; `term` is then required.
- `value` (number or null) — The new value; unchanged when not sent, cleared by `null`.
- `term` (integer) — The term this renewal starts from, the contract's current `term`. Required unless `end_date` is sent; for a contract in another term the renewal is refused, so a repeated request never renews twice.
- `updated_at` (string) — Optional precondition: the contract's `updated_at` as read. Changed since: `409`, nothing renewed.

Example — Renew from term 1 by the renewal term, with a new value: safe to repeat:

```json
{
    "term": 1,
    "value": 126000
}
```

Example — Renew to a date with a new value:

```json
{
    "end_date": "2029-06-30",
    "value": 130000
}
```

#### Responses

##### 200 — The renewed contract

**The renewed contract**

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "document_contract",
        "document_id": "example_id_34",
        "status": "active",
        "counterparty_name": "Acme Ltda",
        "counterparty_taxpayer_id": "00000000000",
        "value": 130000,
        "currency": "BRL",
        "start_date": "2026-11-01",
        "end_date": "2029-06-30",
        "auto_renew": true,
        "renewal_term_months": 12,
        "notice_period_days": 30,
        "term": 2,
        "owner_id": "example_id_35",
        "metadata": {
            "crm_stage": "won"
        },
        "external_references": [
            {
                "system": "hubspot",
                "id": "example_id_36"
            }
        ],
        "created_at": "2026-10-23T12:00:00Z",
        "updated_at": "2027-10-15T09:30:00Z"
    }
}
```

##### 400 — The request breaks a contract rule. `errors` has one entry per problem found: the `field` as sent (`null` when the request as a whole is refused), a stable `code` to translate, and the `message` in the platform's language; `message` at the top is the first entry's. The contract's own rules on the terms, and the external references' items, report every field that breaks one, an entry per field (its first problem); the other checks (the body, its fields, the contract's state, a renewal's or a link's conditions) stop at the first problem they find. | Code | Field | Refused when | |------|-------|--------------| | `InvalidBody` | — | The body is not a JSON object (a list, a bare value), or a `PUT` of contract terms sends no attribute. | | `UnknownField` | the attribute | The endpoint does not take the attribute; one entry per attribute. | | `NotSingleValue` | the attribute | On a `PUT` of contract terms, a list sent for a term that takes one value (every term but `metadata` and `external_references`). On a link, the same list answers the term's own code. | | `Required` | `parent_document_id`, `relation_type`, `external_references[i].system`, `external_references[i].id` | A first link without `parent_document_id` (a pending link that was removed meanwhile) or `relation_type`; an `external_references` item without `system` or `id` (`i` is its place in the list sent, from 0). | | `Invalid` | the field | The value is not of the field's type or form: `status` not one of the four; `currency` not three letters; `auto_renew` not a boolean; `owner_id` not a user id; `value` not a number; `counterparty_name` holding HTML; `metadata` not an object; `external_references` not a list, an item's `system` (`external_references[i].system`) with characters other than letters, digits, `_`, `-` and `.`, or its `id` (`external_references[i].id`) with an emoji or another 4-byte character; `parent_document_id` not text; `relation_type` not `amendment`, `renewal` or `termination`; `term` not a whole number from 1; `reason` not text. On the list: a filter sent as a list, a `status` not one of the four, `ending_within_days` not a whole number. | | `TooSmall`, `TooBig` | the field | `value` below 0 or above 9999999999999.99; `renewal_term_months` outside 1 to 600; `notice_period_days` (and the list's `ending_within_days`) outside 0 to 3650. | | `TooLong` | the field | `counterparty_name` over 255 characters, counting each emoji as stored (several characters); `counterparty_taxpayer_id` over 20; `reason` over 500; `external_references[i].system` over 64 or `external_references[i].id` over 255. | | `TooMany` | `external_references` | More than 20 items. | | `TooManyDecimals` | `value` | More than two decimal places. | | `InvalidDate` | `start_date`, `end_date`, `updated_at`; the list's `end_date_from`, `end_date_to` | Not a date as `YYYY-MM-DD` (an impossible one such as `2026-02-30` included); `updated_at` not a date and time as the API writes it (`2026-10-23T12:00:00Z`, or with an offset). | | `DateTooEarly` | `start_date`, `end_date` | Before the year 1000. | | `DateTooLate` | `end_date` | A renewal by the term would pass 9999-12-31. | | `EndBeforeStart` | `end_date` | Before `start_date`. | | `InvalidTaxpayerId` | `counterparty_taxpayer_id` | Not a valid CPF or CNPJ (formatted or not). | | `NotAMember` | `owner_id` | Not an active member of the workspace. | | `TooManyKeys` | `metadata` | More than 50 keys. | | `InvalidKey` | `metadata` | A key that is not 1 to 40 letters, digits, `_`, `-` or `.`. | | `InvalidValue` | `metadata` | A value that is not plain text of at most 500 characters. | | `NumberUnderDateKey` | `metadata` | A number under a key ending in `_at`, or `stuck_since`: those keys hold text only. | | `ListKeys` | `metadata` | Keys `0`, `1`, `2`…, which would read back as a list. | | `DuplicateReference` | `external_references` | Two items the database takes for one (accents, `ß` and `ss`); items equal case aside are merged, not refused. | | `StatusNotSettable` | `status` | A tracked contract sent `expired` or `terminated`, or a closed one sent `draft` or `active`: a contract is closed by terminating it and reopened by renewing it. | | `CannotReturnToDraft` | `status` | An `active` contract sent `draft`. | | `ExpiredNeedsPastEndDate` | `end_date` | New terms with status `expired` and no `end_date` before today. | | `TerminatedNeedsEndDate` | `end_date` | New terms with status `terminated` and no `end_date`. | | `UnsignableDocument` | — | New terms, or a first link, on a cancelled, declined or expired document. Terms or a link already on one stay editable. | | `DocumentIsAmendment` | — | Terms of its own for a document linked as an amendment: its terms are the changes it makes. | | `DocumentHasOwnTerms` | — | A link for a document that tracks a contract of its own: a document is a contract or an amendment, never both. | | `ParentHasNoTerms` | `parent_document_id` | The parent named has no contract terms, nor amends a contract that has. | | `ParentTerminated` | `parent_document_id` | The parent contract is terminated. | | `NoTermChanged` | — | An `amendment` that changes no term, also by dropping its last one. A `renewal` or `termination` may change none. | | `TermNotAllowed` | the term | A term the relation type cannot change: a `renewal` changes only `end_date` and `value`, a `termination` only `end_date`. | | `AmendmentApplied` | — | The amendment applied when its document was signed and can no longer change. | | `TermOrEndDateRequired` | — | A renewal sends neither `term` nor `end_date`. | | `TermMismatch` | `term` | Not the contract's current term: the renewal already happened. | | `ContractTerminated` | — | A renewal of a terminated contract. | | `EndDateRequired` | `end_date` | A renewal by the term, or a `renewal` link without `end_date`, of a contract without an end date. | | `EndDateNotAfterCurrent` | `end_date` | A renewal, or a `renewal` link, to a date not after the current end date. | | `AlreadyTerminated` | — | A termination of a contract already terminated. | A body that is not valid JSON is refused before it reaches these endpoints, with the platform's `400` and no `errors`. A link is also checked against what applying it today would give the parent, so a delta the contract would refuse comes back with the contract's own codes.

```json
{
    "status": 400,
    "message": "value must be no less than 0.",
    "errors": [
        {
            "field": "value",
            "code": "TooSmall",
            "message": "value must be no less than 0."
        },
        {
            "field": "currency",
            "code": "Invalid",
            "message": "currency is invalid."
        }
    ]
}
```

##### 403 — Contract tracking is not available to the workspace (`PlanRestricted`): its current subscription lacks it (a custom contract that leaves it out, or an administrator's removal), or it is turned off for the whole service. It comes with every standard plan, the free plan too. A `read_only` member or another role refusal answers `403` too, without a `code`; a deactivated membership's carries `InactiveWorkspaceMember`, and an OAuth app's token without `documents:write` `InsufficientScope`.

```json
{
    "status": 403,
    "message": "Contract tracking is not available for your current plan.",
    "code": "PlanRestricted"
}
```

##### 409 — The write sent the `updated_at` it read the contract (or the amendment link) with, and the contract changed since: by another user, an integration or the hourly run. Nothing was written. Read it again, check the change still applies, and send it with the new `updated_at`.

```json
{
    "status": 409,
    "message": "The contract changed after it was read; read it again and resend the change.",
    "code": "ContractChanged"
}
```

##### 404 — The document is not in the workspace (`Document not found.`), or carries no contract terms (on a read: neither its own nor those of a contract it amends whose document still exists). Only the second has a `code`, `NoContractTerms`, so a document without terms can be told from one that is not there.

```json
{
    "status": 404,
    "message": "This document has no contract terms.",
    "code": "NoContractTerms"
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Terminate a contract

`POST /v1/accounts/{accountId}/documents/{documentId}/contract/terminate`

Closes the contract: its status becomes `terminated` and the lifecycle job stops alerting on it. Records a `document_contract_terminated` event carrying the `reason`. Contract tracking comes with every standard plan, the free plan too; `403` when the workspace's current subscription lacks it.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `documentId` | path | string | yes | Document ID. |

#### Request Body

Fields (`application/json`):

- `reason` (string or null) — Kept in the `document_contract_terminated` event; HTML is stripped.
- `updated_at` (string) — Optional precondition: the contract's `updated_at` as read. Changed since: `409`, nothing terminated.

Example — Terminate with a reason:

```json
{
    "reason": "Fornecedor substituído"
}
```

#### Responses

##### 200 — The terminated contract

**The terminated contract**

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "document_contract",
        "document_id": "example_id_34",
        "status": "terminated",
        "counterparty_name": "Acme Ltda",
        "counterparty_taxpayer_id": "00000000000",
        "value": 120000.5,
        "currency": "BRL",
        "start_date": "2026-11-01",
        "end_date": "2027-10-31",
        "auto_renew": true,
        "renewal_term_months": 12,
        "notice_period_days": 30,
        "term": 1,
        "owner_id": "example_id_35",
        "metadata": {
            "crm_stage": "won"
        },
        "external_references": [
            {
                "system": "hubspot",
                "id": "example_id_36"
            }
        ],
        "created_at": "2026-10-23T12:00:00Z",
        "updated_at": "2027-03-02T14:00:00Z"
    }
}
```

##### 400 — The request breaks a contract rule. `errors` has one entry per problem found: the `field` as sent (`null` when the request as a whole is refused), a stable `code` to translate, and the `message` in the platform's language; `message` at the top is the first entry's. The contract's own rules on the terms, and the external references' items, report every field that breaks one, an entry per field (its first problem); the other checks (the body, its fields, the contract's state, a renewal's or a link's conditions) stop at the first problem they find. | Code | Field | Refused when | |------|-------|--------------| | `InvalidBody` | — | The body is not a JSON object (a list, a bare value), or a `PUT` of contract terms sends no attribute. | | `UnknownField` | the attribute | The endpoint does not take the attribute; one entry per attribute. | | `NotSingleValue` | the attribute | On a `PUT` of contract terms, a list sent for a term that takes one value (every term but `metadata` and `external_references`). On a link, the same list answers the term's own code. | | `Required` | `parent_document_id`, `relation_type`, `external_references[i].system`, `external_references[i].id` | A first link without `parent_document_id` (a pending link that was removed meanwhile) or `relation_type`; an `external_references` item without `system` or `id` (`i` is its place in the list sent, from 0). | | `Invalid` | the field | The value is not of the field's type or form: `status` not one of the four; `currency` not three letters; `auto_renew` not a boolean; `owner_id` not a user id; `value` not a number; `counterparty_name` holding HTML; `metadata` not an object; `external_references` not a list, an item's `system` (`external_references[i].system`) with characters other than letters, digits, `_`, `-` and `.`, or its `id` (`external_references[i].id`) with an emoji or another 4-byte character; `parent_document_id` not text; `relation_type` not `amendment`, `renewal` or `termination`; `term` not a whole number from 1; `reason` not text. On the list: a filter sent as a list, a `status` not one of the four, `ending_within_days` not a whole number. | | `TooSmall`, `TooBig` | the field | `value` below 0 or above 9999999999999.99; `renewal_term_months` outside 1 to 600; `notice_period_days` (and the list's `ending_within_days`) outside 0 to 3650. | | `TooLong` | the field | `counterparty_name` over 255 characters, counting each emoji as stored (several characters); `counterparty_taxpayer_id` over 20; `reason` over 500; `external_references[i].system` over 64 or `external_references[i].id` over 255. | | `TooMany` | `external_references` | More than 20 items. | | `TooManyDecimals` | `value` | More than two decimal places. | | `InvalidDate` | `start_date`, `end_date`, `updated_at`; the list's `end_date_from`, `end_date_to` | Not a date as `YYYY-MM-DD` (an impossible one such as `2026-02-30` included); `updated_at` not a date and time as the API writes it (`2026-10-23T12:00:00Z`, or with an offset). | | `DateTooEarly` | `start_date`, `end_date` | Before the year 1000. | | `DateTooLate` | `end_date` | A renewal by the term would pass 9999-12-31. | | `EndBeforeStart` | `end_date` | Before `start_date`. | | `InvalidTaxpayerId` | `counterparty_taxpayer_id` | Not a valid CPF or CNPJ (formatted or not). | | `NotAMember` | `owner_id` | Not an active member of the workspace. | | `TooManyKeys` | `metadata` | More than 50 keys. | | `InvalidKey` | `metadata` | A key that is not 1 to 40 letters, digits, `_`, `-` or `.`. | | `InvalidValue` | `metadata` | A value that is not plain text of at most 500 characters. | | `NumberUnderDateKey` | `metadata` | A number under a key ending in `_at`, or `stuck_since`: those keys hold text only. | | `ListKeys` | `metadata` | Keys `0`, `1`, `2`…, which would read back as a list. | | `DuplicateReference` | `external_references` | Two items the database takes for one (accents, `ß` and `ss`); items equal case aside are merged, not refused. | | `StatusNotSettable` | `status` | A tracked contract sent `expired` or `terminated`, or a closed one sent `draft` or `active`: a contract is closed by terminating it and reopened by renewing it. | | `CannotReturnToDraft` | `status` | An `active` contract sent `draft`. | | `ExpiredNeedsPastEndDate` | `end_date` | New terms with status `expired` and no `end_date` before today. | | `TerminatedNeedsEndDate` | `end_date` | New terms with status `terminated` and no `end_date`. | | `UnsignableDocument` | — | New terms, or a first link, on a cancelled, declined or expired document. Terms or a link already on one stay editable. | | `DocumentIsAmendment` | — | Terms of its own for a document linked as an amendment: its terms are the changes it makes. | | `DocumentHasOwnTerms` | — | A link for a document that tracks a contract of its own: a document is a contract or an amendment, never both. | | `ParentHasNoTerms` | `parent_document_id` | The parent named has no contract terms, nor amends a contract that has. | | `ParentTerminated` | `parent_document_id` | The parent contract is terminated. | | `NoTermChanged` | — | An `amendment` that changes no term, also by dropping its last one. A `renewal` or `termination` may change none. | | `TermNotAllowed` | the term | A term the relation type cannot change: a `renewal` changes only `end_date` and `value`, a `termination` only `end_date`. | | `AmendmentApplied` | — | The amendment applied when its document was signed and can no longer change. | | `TermOrEndDateRequired` | — | A renewal sends neither `term` nor `end_date`. | | `TermMismatch` | `term` | Not the contract's current term: the renewal already happened. | | `ContractTerminated` | — | A renewal of a terminated contract. | | `EndDateRequired` | `end_date` | A renewal by the term, or a `renewal` link without `end_date`, of a contract without an end date. | | `EndDateNotAfterCurrent` | `end_date` | A renewal, or a `renewal` link, to a date not after the current end date. | | `AlreadyTerminated` | — | A termination of a contract already terminated. | A body that is not valid JSON is refused before it reaches these endpoints, with the platform's `400` and no `errors`. A link is also checked against what applying it today would give the parent, so a delta the contract would refuse comes back with the contract's own codes.

```json
{
    "status": 400,
    "message": "value must be no less than 0.",
    "errors": [
        {
            "field": "value",
            "code": "TooSmall",
            "message": "value must be no less than 0."
        },
        {
            "field": "currency",
            "code": "Invalid",
            "message": "currency is invalid."
        }
    ]
}
```

##### 403 — Contract tracking is not available to the workspace (`PlanRestricted`): its current subscription lacks it (a custom contract that leaves it out, or an administrator's removal), or it is turned off for the whole service. It comes with every standard plan, the free plan too. A `read_only` member or another role refusal answers `403` too, without a `code`; a deactivated membership's carries `InactiveWorkspaceMember`, and an OAuth app's token without `documents:write` `InsufficientScope`.

```json
{
    "status": 403,
    "message": "Contract tracking is not available for your current plan.",
    "code": "PlanRestricted"
}
```

##### 409 — The write sent the `updated_at` it read the contract (or the amendment link) with, and the contract changed since: by another user, an integration or the hourly run. Nothing was written. Read it again, check the change still applies, and send it with the new `updated_at`.

```json
{
    "status": 409,
    "message": "The contract changed after it was read; read it again and resend the change.",
    "code": "ContractChanged"
}
```

##### 404 — The document is not in the workspace (`Document not found.`), or carries no contract terms (on a read: neither its own nor those of a contract it amends whose document still exists). Only the second has a `code`, `NoContractTerms`, so a document without terms can be told from one that is not there.

```json
{
    "status": 404,
    "message": "This document has no contract terms.",
    "code": "NoContractTerms"
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

## Teams

### Move a document to a team

`PUT /v1/documents/{documentId}/team`

Files the document under a team (`team_id`), or under none (`null` or an empty string, owners only). An owner moves any document; its sender moves it into a team they belong to. A document of an envelope is not moved here (`400`): moving its envelope moves it.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `documentId` | path | string | yes | Document ID. |

#### Request Body (required)

Fields (`application/json`):

- `team_id` (string or null, required)

Example:

```json
{
    "team_id": null
}
```

#### Responses

##### 200 — The document

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "document",
        "id": "example_id_5",
        "account_id": "example_id_6",
        "template_id": null,
        "team_id": null,
        "name": "document.pdf",
        "status": "metadata_ready",
        "artifacts": {
            "original": "https://example.com/example-url-2"
        },
        "is_closed": false,
        "signing_url": "https://example.com/example-url-3",
        "verification_code": "example_secret",
        "verification_url": "https://example.com/example-url-4",
        "decline_reason": null,
        "declined_by": null,
        "tags": [
            {
                "id": "example_id_7",
                "name": "string",
                "color": "ff8800"
            }
        ],
        "assignment": null,
        "pages": [
            {
                "id": "example_id_8",
                "number": 1,
                "height": 2100,
                "width": 1275,
                "download_url": "https://example.com/example-url-5"
            }
        ],
        "envelope_id": null,
        "envelope": null,
        "has_contract": true,
        "created_at": "2026-06-03T03:54:16Z",
        "updated_at": "2026-06-03T03:54:16Z"
    }
}
```

##### 400 — `team_id` is not text, names no team of the workspace, or a team the sender does not belong to (in `errors`); or the document is in an envelope, or in a scheduled envelope send with other documents, and the team would change.

```json
{
    "status": 400,
    "message": "One or more fields failed validation.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 403 — Not an owner nor the document's sender, or a sender taking it out of its team; `team_id` names a team and the plan does not include Teams (`PlanRestricted`); or a role (a `read_only` member), a deactivated membership or an OAuth scope refuses it.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Move an envelope to a team

`PUT /v1/accounts/{accountId}/envelopes/{envelopeId}/team`

Files the envelope and its documents under a team (`team_id`), or under none (`null` or an empty string, owners only). An owner moves any envelope; its sender moves it into a team they belong to when every document it has held, taken-out ones included, is theirs (`403` otherwise).

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `envelopeId` | path | string | yes | The envelope ID. |

#### Request Body (required)

Fields (`application/json`):

- `team_id` (string or null, required)

Example:

```json
{
    "team_id": null
}
```

#### Responses

##### 200 — The envelope

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "envelope",
        "id": "example_id_39",
        "name": "Contrato de prestação de serviços",
        "team_id": null,
        "message": "Segue o contrato e seus anexos.",
        "documents": [
            {
                "id": "example_id_5",
                "position": 1,
                "name": "contrato.pdf",
                "status": "pending_signature",
                "artifacts": {
                    "original": "https://example.com/example-url-12",
                    "thumbnail": "https://example.com/example-url-13"
                },
                "signers": [
                    {
                        "id": "example_id_14",
                        "full_name": "Example User",
                        "email": "user11@example.com",
                        "whatsapp_phone_number": "+5500000000000",
                        "completed": false,
                        "signed_at": "2026-11-06T14:30:00Z"
                    }
                ]
            }
        ],
        "counts": {
            "certificated": 1,
            "pending_signature": 2
        },
        "signing_urls": [
            {
                "signer_id": "example_id_7",
                "url": "https://example.com/example-url-6",
                "embedded": false
            }
        ],
        "created_at": "2026-11-04T12:00:00Z"
    }
}
```

##### 400 — `team_id` is not text, names no team of the workspace, or a team the sender does not belong to (in `errors`).

```json
{
    "status": 400,
    "message": "One or more fields failed validation.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 403 — Not an owner nor the envelope's sender, a sender with another member's document in it, or a sender taking it out of its team; `team_id` names a team and the plan does not include Teams (`PlanRestricted`); or a role (a `read_only` member), a deactivated membership or an OAuth scope refuses it.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### List teams

`GET /v1/accounts/{accountId}/teams`

The workspace's teams, by name. A document or envelope filed under a team is seen by its members (or only by its sender, as the team is set up) and by owners; a template filed under a team by all its members, whatever the team's visibility, and by owners. Requires the `teams:read` OAuth scope.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `teams:read`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |

#### Responses

##### 200 — The teams

```json
{
    "status": 200,
    "message": "",
    "data": [
        {
            "resource": "team",
            "id": "example_id_40",
            "name": "Legal",
            "visibility": "team",
            "member_ids": [
                "example_id_7"
            ],
            "created_at": "2026-01-01T00:00:00Z",
            "updated_at": "2026-01-01T00:00:00Z"
        }
    ]
}
```

##### 403 — Not a member of the workspace.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Create team

`POST /v1/accounts/{accountId}/teams`

Owners only. Requires the `teams:write` OAuth scope.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `teams:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |

#### Request Body (required)

Fields (`application/json`):

- `name` (string, required)
- `visibility` (string) — `team` (default): its members see its documents; `sender`: each document is seen by its sender only (and by owners).

Example:

```json
{
    "name": "Legal",
    "visibility": "team"
}
```

#### Responses

##### 200 — The created team

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "team",
        "id": "example_id_40",
        "name": "Legal",
        "visibility": "team",
        "member_ids": [
            "example_id_7"
        ],
        "created_at": "2026-01-01T00:00:00Z",
        "updated_at": "2026-01-01T00:00:00Z"
    }
}
```

##### 400 — One or more fields failed validation.

```json
{
    "status": 400,
    "message": "One or more fields failed validation.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 403 — Not an owner, or the plan does not include Teams (`PlanRestricted`).

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Update team

`PUT /v1/accounts/{accountId}/teams/{teamId}`

Owners only. Requires the `teams:write` OAuth scope.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `teams:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `teamId` | path | string | yes |  |

#### Request Body (required)

Fields (`application/json`):

- `name` (string)
- `visibility` (string)

Example:

```json
{
    "name": "string",
    "visibility": "team"
}
```

#### Responses

##### 200 — The updated team

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "team",
        "id": "example_id_40",
        "name": "Legal",
        "visibility": "team",
        "member_ids": [
            "example_id_7"
        ],
        "created_at": "2026-01-01T00:00:00Z",
        "updated_at": "2026-01-01T00:00:00Z"
    }
}
```

##### 400 — One or more fields failed validation.

```json
{
    "status": 400,
    "message": "One or more fields failed validation.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 403 — Not an owner, or the plan does not include Teams (`PlanRestricted`).

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Delete team

`DELETE /v1/accounts/{accountId}/teams/{teamId}`

Owners only. A team that still has documents, envelopes or templates answers 409: move them first, or give `team_id` to move them in the same call. Requires the `teams:write` OAuth scope.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `teams:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `teamId` | path | string | yes |  |
| `team_id` | query | string | no | Where everything the team holds goes before it is deleted: another team's id, or empty for none (the whole workspace sees them). Moving into a team needs the plan's Teams. |

#### Responses

##### 200 — Team deleted

```json
{
    "status": 200,
    "message": "",
    "data": {
        "deleted": true
    }
}
```

##### 400 — `team_id` names no team of the workspace, or this team.

```json
{
    "status": 400,
    "message": "One or more fields failed validation.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 403 — Not an owner, or `team_id` names a team and the plan does not include Teams (`PlanRestricted`).

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 409 — The team still has documents, envelopes or templates, and no `team_id` was given.

```json
{
    "status": 409,
    "message": "This team still has documents, envelopes or templates: move them first.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Move everything a team holds

`PUT /v1/accounts/{accountId}/teams/{teamId}/move`

Owners only. Files every document, envelope and template of the team under another team (`team_id`), or under none (`null`, never an empty string), where the whole workspace sees them. Moving into a team needs the plan's Teams; taking them out does not. Scheduled sends of the moved documents still go at their time. Requires the `teams:write` OAuth scope.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `teams:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `teamId` | path | string | yes |  |

#### Request Body (required)

Fields (`application/json`):

- `team_id` (string or null, required)

Example:

```json
{
    "team_id": null
}
```

#### Responses

##### 200 — How many moved

```json
{
    "status": 200,
    "message": "",
    "data": {
        "documents": 12,
        "envelopes": 2,
        "templates": 3
    }
}
```

##### 400 — `team_id` missing, or naming no team of the workspace, or this team.

```json
{
    "status": 400,
    "message": "One or more fields failed validation.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 403 — Not an owner, or `team_id` names a team and the plan does not include Teams (`PlanRestricted`).

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Add team members

`POST /v1/accounts/{accountId}/teams/{teamId}/members`

Owners only. Answers the team and, for each member added, their credentials and whether each sees every team (their API key in this workspace, their integrations' OAuth grants to it), to widen or narrow with Set a member's credential reach. Requires the `teams:write` OAuth scope; an OAuth application gets an empty `credentials` list.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `teams:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `teamId` | path | string | yes |  |

#### Request Body (required)

Fields (`application/json`):

- `user_ids` (array, required) — Member ids, as the member list gives them.

Example:

```json
{
    "user_ids": [
        "example_id_7"
    ]
}
```

#### Responses

##### 200 — The team and the added members' credentials

```json
{
    "status": 200,
    "message": "",
    "data": {
        "team": {
            "resource": "team",
            "id": "example_id_40",
            "name": "Legal",
            "visibility": "team",
            "member_ids": [
                "example_id_7"
            ],
            "created_at": "2026-01-01T00:00:00Z",
            "updated_at": "2026-01-01T00:00:00Z"
        },
        "credentials": [
            {
                "user_id": "example_id_7",
                "api_key": true,
                "oauth_grants": [
                    {
                        "id": "example_id_7",
                        "client": null,
                        "workspace_wide": true
                    }
                ]
            }
        ]
    }
}
```

##### 400 — One or more fields failed validation.

```json
{
    "status": 400,
    "message": "One or more fields failed validation.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 403 — Not an owner, or the plan does not include Teams (`PlanRestricted`).

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Remove a team member

`DELETE /v1/accounts/{accountId}/teams/{teamId}/members/{userId}`

Owners only. Requires the `teams:write` OAuth scope.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `teams:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `teamId` | path | string | yes |  |
| `userId` | path | string | yes |  |

#### Responses

##### 200 — The team

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "team",
        "id": "example_id_40",
        "name": "Legal",
        "visibility": "team",
        "member_ids": [
            "example_id_7"
        ],
        "created_at": "2026-01-01T00:00:00Z",
        "updated_at": "2026-01-01T00:00:00Z"
    }
}
```

##### 403 — Not an owner.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Get a member's credential reach

`GET /v1/accounts/{accountId}/members/{userId}/credentials`

Owners only. The member's API key in this workspace and their integrations' active OAuth grants to it, each with whether it sees every team. Not available to OAuth applications (`403`), whatever their scopes.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `userId` | path | string | yes |  |

#### Responses

##### 200 — The reach

```json
{
    "status": 200,
    "message": "",
    "data": {
        "user_id": "example_id_7",
        "api_key": true,
        "oauth_grants": [
            {
                "id": "example_id_7",
                "client": null,
                "workspace_wide": true
            }
        ]
    }
}
```

##### 403 — Not an owner.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Set a member's credential reach

`PUT /v1/accounts/{accountId}/members/{userId}/credentials`

Owners only. `true` lets the credential see every team; `false` narrows it to what the member sees. An API key keeps its reach when its member rotates it; a member who leaves the workspace has their apps' grants narrowed again. Widening (`true`) needs the Teams plan feature; narrowing never does. Not available to OAuth applications (`403`), whatever their scopes.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `userId` | path | string | yes |  |

#### Request Body (required)

Fields (`application/json`):

- `api_key` (boolean)
- `oauth_grants` (object) — Grant id to `true` or `false`.

Example:

```json
{
    "api_key": true,
    "oauth_grants": {}
}
```

#### Responses

##### 200 — The reach

```json
{
    "status": 200,
    "message": "",
    "data": {
        "user_id": "example_id_7",
        "api_key": true,
        "oauth_grants": [
            {
                "id": "example_id_7",
                "client": null,
                "workspace_wide": true
            }
        ]
    }
}
```

##### 400 — One or more fields failed validation.

```json
{
    "status": 400,
    "message": "One or more fields failed validation.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 403 — Not an owner, or widening without the Teams plan feature (`PlanRestricted`).

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Move a template to a team

`PUT /v1/accounts/{accountId}/templates/{templateId}/team`

Files the template under a team (`team_id`), or under none (`null` or an empty string, owners only). An owner moves any template; its creator moves it into a team they belong to. Documents sent from it afterwards go under its new team; those already sent stay where they are. Requires the `templates:write` OAuth scope.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `templates:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `templateId` | path | string | yes | The template ID. |

#### Request Body (required)

Fields (`application/json`):

- `team_id` (string or null, required)

Example:

```json
{
    "team_id": null
}
```

#### Responses

##### 200 — The template

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "template",
        "id": "example_id_41",
        "team_id": null,
        "name": "template.pdf",
        "document_name": null,
        "message": null,
        "status": "Ready",
        "pages": [
            {
                "id": "example_id_7",
                "number": 1,
                "height": 2100,
                "width": 1275,
                "download_url": "https://example.com/example-url-14",
                "fields": [
                    {
                        "id": "example_id_7",
                        "field_id": "example_id_7",
                        "role_id": "example_id_7",
                        "label": "string",
                        "display_settings": null,
                        "created_at": "2026-01-01T00:00:00Z",
                        "updated_at": "2026-01-01T00:00:00Z"
                    }
                ]
            }
        ],
        "roles": [
            {
                "id": "example_id_7",
                "name": "Editor",
                "assignment_type": "Editor",
                "created_at": "2026-01-01T00:00:00Z",
                "updated_at": "2026-01-01T00:00:00Z"
            }
        ],
        "tags": [
            {
                "id": "example_id_7",
                "name": "string",
                "color": "ff8800"
            }
        ],
        "default_document_tags": [
            {
                "id": "example_id_7",
                "name": "string",
                "color": "ff8800"
            }
        ],
        "created_at": "2026-05-14T12:00:00Z",
        "updated_at": "2026-05-14T12:00:00Z"
    }
}
```

##### 400 — `team_id` missing, not text, naming no team of the workspace, or a team the creator does not belong to (in `errors`).

```json
{
    "status": 400,
    "message": "One or more fields failed validation.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 403 — Not an owner nor the template's creator, or its creator taking it out of its team; `team_id` names a team and the plan does not include Teams (`PlanRestricted`); or a role (a `read_only` member), a deactivated membership or an OAuth scope refuses it.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The template is not in the workspace, or is filed under a team the member does not see (`Template not found.`).

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

## Embedded Signing

### List embed origins

`GET /v1/accounts/{accountId}/embed-origins`

List the origins allowed to embed the workspace's signing pages, oldest first. Returns `403` with code `PlanRestricted` when the workspace's plan does not include embedded signing. Not available to OAuth applications.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |

#### Responses

##### 200 — The allowed origins

```json
{
    "status": 200,
    "message": "",
    "data": [
        {
            "id": "example_id_42",
            "origin": "https://example.com/example-url-15",
            "created_at": "2026-11-04T12:05:00Z"
        }
    ]
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Add embed origin

`POST /v1/accounts/{accountId}/embed-origins`

Allow one more origin to embed the workspace's signing pages. An origin is an exact `scheme://host[:port]`: `https` (or `http` for `localhost` and `192.0.2.1` only), with no path, query, fragment, credentials or wildcard. The host is lowercased and a trailing `/` and the default port are dropped. Returns `400` when the origin is invalid, already registered, or the workspace already has 10 origins. Returns `403` with code `PlanRestricted` when the workspace's plan does not include embedded signing. Not available to OAuth applications.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |

#### Request Body (required)

Fields (`application/json`):

- `origin` (string, required)

Example:

```json
{
    "origin": "https://example.com/example-url-15"
}
```

#### Responses

##### 200 — The origin added

```json
{
    "status": 200,
    "message": "",
    "data": {
        "id": "example_id_42",
        "origin": "https://example.com/example-url-15",
        "created_at": "2026-11-04T12:05:00Z"
    }
}
```

##### 400 — The origin is invalid or already registered, or the workspace has 10 origins.

```json
{
    "status": 400,
    "message": "One or more fields failed validation.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Update embed origin

`PUT /v1/accounts/{accountId}/embed-origins/{originId}`

Replace one allowed origin with another, keeping its `id`. The same rules as **Add embed origin** apply. Returns `400` when the new origin is invalid or another entry already has it. Returns `403` with code `PlanRestricted` when the workspace's plan does not include embedded signing. Not available to OAuth applications.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `originId` | path | string | yes | The embed origin ID. |

#### Request Body (required)

Fields (`application/json`):

- `origin` (string, required)

Example:

```json
{
    "origin": "https://example.com/example-url-15"
}
```

#### Responses

##### 200 — The updated origin

```json
{
    "status": 200,
    "message": "",
    "data": {
        "id": "example_id_42",
        "origin": "https://example.com/example-url-15",
        "created_at": "2026-11-04T12:05:00Z"
    }
}
```

##### 400 — The origin is invalid or already registered.

```json
{
    "status": 400,
    "message": "One or more fields failed validation.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Remove embed origin

`DELETE /v1/accounts/{accountId}/embed-origins/{originId}`

Stop allowing an origin to embed the workspace's signing pages. Removing the last origin disables embedding: new sessions return `409` with code `embed_origins_missing`. Returns `403` with code `PlanRestricted` when the workspace's plan does not include embedded signing. Not available to OAuth applications.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `originId` | path | string | yes | The embed origin ID. |

#### Responses

##### 200 — Origin removed

```json
{
    "status": 200,
    "message": "",
    "data": []
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Create an embed session

`POST /v1/documents/{documentId}/assignments/{assignmentId}/signers/{signerId}/embed-sessions`

Mint a single-use embed URL for a signer created with `embedded: true`. Load the URL in an iframe on one of the workspace's embed origins within 5 minutes; opening it spends the token, so mint a fresh one each time the signer opens the page. The signer's access code is never returned. Refused with `400` (`embed_not_enabled_for_signer`) for a signer that is not embedded, `409` when the signer already finished (`already_signed`), the document is still being uploaded or processed (`document_not_ready`: retry in a moment), the document can no longer be signed or the signer's step has not started (`document_unavailable`), or the workspace has no embed origin (`embed_origins_missing`), `403` with code `PlanRestricted` when the plan does not include embedded signing, and `429` after 30 sessions for one signer in an hour.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `documentId` | path | string | yes | Document ID. |
| `assignmentId` | path | string | yes | The assignment ID. |
| `signerId` | path | string | yes | The signer ID. |

#### Responses

##### 200 — The embed session

```json
{
    "status": 200,
    "message": "",
    "data": {
        "url": "https://example.com/example-url-16",
        "expires_at": "2026-11-04T12:05:00Z"
    }
}
```

##### 400 — The request was rejected because of its current state or invalid input.

```json
{
    "status": 400,
    "message": "The request could not be processed.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The document, assignment or signer was not found.

##### 409 — The signer can not sign right now (`already_signed`, `document_not_ready`, `document_unavailable`), or the workspace has no embed origin (`embed_origins_missing`).

##### 429 — More than 30 sessions for this signer in the last hour.

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Exchange an embed session

`POST /v1/embed/sessions/{token}/exchange`

Called by Assinafy's embed page, not by integrations. Public: the token is the credential. Trades a session token for the signer's access code, once; the token is spent even when the call is refused with `409`. An unknown, expired or already used token returns `410` with code `embed_session_invalid`. Returns `409` when the signer or document can no longer sign.

**Authentication:** none (public endpoint).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `token` | path | string | yes | The 64-character session token from the embed URL. |

#### Request Body

Fields (`application/json`):

- `parent_origin` (string) — The origin of the page hosting the iframe, recorded for audit.

Example:

```json
{
    "parent_origin": "https://example.com/example-url-15"
}
```

#### Responses

##### 200 — The signing session

```json
{
    "status": 200,
    "message": "",
    "data": {
        "signer_access_code": "example_secret",
        "signer_id": "example_id_42",
        "document_id": "example_id_43",
        "verification_method": "Email",
        "embed_origins": [
            "https://example.com/example-url-15"
        ]
    }
}
```

##### 409 — The signer or document can not sign right now (`already_signed`, `document_not_ready`, `document_unavailable`).

##### 410 — Unknown, expired or already used token (`embed_session_invalid`).

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

## Envelopes

### List envelopes

`GET /v1/accounts/{accountId}/envelopes`

The workspace's envelopes, the most recent first: each with its documents in order, their statuses and signers, and the counts by status.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:read`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `page` | query | integer | no | Page number. |
| `per-page` | query | integer | no | Records per page: 20 by default, at most 50; a larger value answers 50 a page. |
| `search` | query | string | no | Part of the envelope's name. |
| `status` | query | string | no | `open`: envelopes with a document still open; `closed`: every document signed, declined, cancelled, expired or failed. |

#### Responses

##### 200 — The workspace's envelopes

```json
{
    "status": 200,
    "message": "",
    "data": [
        {
            "resource": "envelope",
            "id": "example_id_39",
            "name": "Contrato de prestação de serviços",
            "team_id": null,
            "message": "Segue o contrato e seus anexos.",
            "documents": [
                {
                    "id": "example_id_5",
                    "position": 1,
                    "name": "contrato.pdf",
                    "status": "pending_signature",
                    "artifacts": {
                        "original": "https://example.com/example-url-12",
                        "thumbnail": "https://example.com/example-url-13"
                    },
                    "signers": [
                        {
                            "id": "example_id_14",
                            "full_name": "Example User",
                            "email": "user11@example.com",
                            "whatsapp_phone_number": "+5500000000000",
                            "completed": false,
                            "signed_at": "2026-11-06T14:30:00Z"
                        }
                    ]
                }
            ],
            "counts": {
                "certificated": 1,
                "pending_signature": 2
            },
            "signing_urls": [
                {
                    "signer_id": "example_id_7",
                    "url": "https://example.com/example-url-6",
                    "embedded": false
                }
            ],
            "created_at": "2026-11-04T12:00:00Z"
        }
    ]
}
```

##### 400 — A filter refused as sent, an entry of `errors` each: `search` (not text), `status` (other than `open` or `closed`).

```json
{
    "status": 400,
    "message": "Give status as open or closed.",
    "errors": [
        {
            "field": "status",
            "code": "Invalid",
            "message": "Give status as open or closed."
        }
    ]
}
```

##### 403 — An OAuth app's token lacks `documents:read` (`InsufficientScope`). Also a member deactivated in the workspace (`InactiveWorkspaceMember`), a workspace scheduled for deletion, or an OAuth token of another workspace.

```json
{
    "status": 403,
    "message": "Bad request.",
    "data": null,
    "code": "InsufficientScope",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The workspace does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Create envelope

`POST /v1/accounts/{accountId}/envelopes`

Send several documents to the same signers at once. Each document gets its own assignment and keeps its own status, certificate and downloads; one invitation goes to each signer, through the methods sent for them, for all the documents they are on, from the first of them. A send that fails is recorded on that signer's request (`notification_history`) and doesn't undo the envelope: `200` means the envelope was created, not that every invitation was delivered. The envelope is charged as one document, whatever its documents, each signer's notifications and identity check once for the whole envelope, and each digital-certificate signature on every document it is made on. Every document must be uploaded and processed (`metadata_ready`) with no assignment, and every listed signer must be on at least one document. Each document is signed on its virtual page or, with `collect`, on the fields placed on its pages, as on an assignment; a digital-certificate signer signs only virtual documents, alone on each. A signer's `sign_as` is the capacity they sign every document of the envelope in, as on an assignment: `Sign`, plain signing, when left out or `null`; any other value prints on their row of each document's certificate page and is read back per document with **Get signer capacities**. Needs the Envelopes feature on the workspace's plan (`403` with code `PlanRestricted` otherwise). Free workspaces can use up to three distinct signers across the envelope by default (`403 FreePlanSignerLimit` when the workspace exceeds its limit). A refused request creates and charges nothing; `errors` names every field at fault.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `Idempotency-Key` | header | string | no | Any text, case-sensitive and new for each envelope you mean to create (a UUID, say). Retrying with the same key after a lost response answers the envelope the first request created, and creates and charges nothing, whatever the body says. A key belongs to its workspace and doesn't expire; one used for another member's envelope you don't see answers `409` without a code. `409` with code `IdempotencyKeyInUse` if the first request is still running: try again. An empty value counts as no key, as on template documents. |

#### Request Body (required)

Fields (`application/json`):

- `name` (string, required) — What the invitation calls what is being signed, in place of a document's name. `<` is refused (`400`).
- `message` (string or null) — Optional message sent to every signer; their invitation adds the names of the documents they are on.
- `max_total_credits` (number) — Optional ceiling on what this request may spend, as on an assignment: refused with `409` and code `CreditCeilingExceeded`, nothing created or charged, when the envelope's total credits are above it. A value that is not a number of credits, zero or more, answers `400`; numeric text counts, as a form-encoded body sends it. The estimate ignores it.
- `reminder` (string or null) — Automatic e-mail reminders, as on an assignment, for the whole envelope: each signer gets one for all their documents of it still to sign, from their invitation, and stopping them stops the envelope's. A document added later takes the envelope's. Left out or `null`, none; anything else answers `400`, and any on the free plan `403` (`PlanRestricted`). The estimate checks it and prices nothing for it.
- `signers` (array, required) — Every signer of the envelope, once, by id: up to 20. They all sign at once: an envelope takes no `step`.
- `documents` (array, required) — The documents, in the order the envelope lists them: up to 20.

Example:

```json
{
    "name": "Contrato de prestação de serviços",
    "message": "Segue o contrato e seus anexos.",
    "max_total_credits": 1.5,
    "reminder": "weekly",
    "signers": [
        {
            "id": "example_id_14",
            "verification_method": "Email",
            "notification_methods": [
                "Email"
            ],
            "embedded": true,
            "sign_as": "Witness"
        }
    ],
    "documents": [
        {
            "id": "example_id_5",
            "method": "virtual",
            "entries": [
                {
                    "page_id": "example_id_7",
                    "fields": [
                        {
                            "signer_id": "example_id_7",
                            "field_id": "example_id_7",
                            "display_settings": {
                                "left": 69,
                                "top": 282,
                                "width": 421,
                                "height": 45.86,
                                "fontFamily": "Arial",
                                "fontSize": 22,
                                "backgroundColor": "#D5EBFF"
                            }
                        }
                    ]
                }
            ],
            "signer_ids": [
                "example_id_14"
            ],
            "expires_at": "2026-12-31T23:59:59Z",
            "copy_receiver_ids": [
                "example_id_44"
            ]
        }
    ]
}
```

#### Responses

##### 200 — The created envelope

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "envelope",
        "id": "example_id_39",
        "name": "Contrato de prestação de serviços",
        "team_id": null,
        "message": "Segue o contrato e seus anexos.",
        "documents": [
            {
                "id": "example_id_5",
                "position": 1,
                "name": "contrato.pdf",
                "status": "pending_signature",
                "artifacts": {
                    "original": "https://example.com/example-url-12",
                    "thumbnail": "https://example.com/example-url-13"
                },
                "signers": [
                    {
                        "id": "example_id_14",
                        "full_name": "Example User",
                        "email": "user11@example.com",
                        "whatsapp_phone_number": "+5500000000000",
                        "completed": false,
                        "signed_at": "2026-11-06T14:30:00Z"
                    }
                ]
            }
        ],
        "counts": {
            "certificated": 1,
            "pending_signature": 2
        },
        "signing_urls": [
            {
                "signer_id": "example_id_7",
                "url": "https://example.com/example-url-6",
                "embedded": false
            }
        ],
        "created_at": "2026-11-04T12:00:00Z"
    }
}
```

##### 400 — Refused as sent; nothing was created or charged. Each field at fault is an entry of `errors` (a list refused as a whole is not read item by item), an item of a list named by its index (`documents[1].signer_ids`): `name`; `message` (not text); `reminder` (other than `daily`, `weekly` or `null`); `signers` and `documents` (missing, empty, not a list, or more than 20 signers or 20 documents; `documents` also when its documents hold more than 2,000 fields between them, a virtual document's being one per signer, or more than 100 copy receivers); `signers[i].id` (missing, listed twice, not a signer of the workspace, or on no document); `signers[i].verification_method` (not a code); `signers[i].notification_methods` (not a list of codes); `signers[i].step` (sent at all); `signers[i].sign_as` (not one of the codes, matched exactly as on an assignment); `documents[i].id` (missing, listed twice, or a document that can't take the assignment: not found, not `metadata_ready`, or already assigned); `documents[i].method` (other than `virtual` or `collect`); `documents[i].entries` (missing for `collect`, or not a list of pages with fields naming their `signer_id`); `documents[i].expires_at` (not text, a number or null); `documents[i].signer_ids` (missing, not a list of ids, a signer not listed once in `signers`, for `collect` not exactly the signers on its fields, or a digital-certificate signer on a `collect` document or with another signer). A page or field the assignment doesn't find on a `collect` document, a method code the platform doesn't know, a verification and notification that don't pair, a signer without the e-mail or WhatsApp number their method needs, an `embedded` other than `true`, `false`, `1` or `0` (`null` reads as left out, as on an assignment) or set for a signer verified other than by Email or WhatsApp, a balance too low for the envelope, an `expires_at` or `copy_receiver_ids` the assignment refuses, and a document another request assigned or put back into processing meanwhile answer `400` with `message` only, as on an assignment.

```json
{
    "status": 400,
    "message": "This signer is on no document.",
    "errors": [
        {
            "field": "signers[1].id",
            "code": "Invalid",
            "message": "This signer is on no document."
        }
    ]
}
```

##### 403 — The workspace's plan lacks the Envelopes feature, a signer's method or embedded signing, or, for a `reminder` sent, automatic reminders (`PlanRestricted`); a free workspace exceeds its signer limit (`FreePlanSignerLimit`); or an OAuth app's token lacks `documents:write` (`InsufficientScope`). Also a `read_only` member, a member deactivated in the workspace (`InactiveWorkspaceMember`), a workspace scheduled for deletion, or an OAuth token of another workspace.

```json
{
    "status": 403,
    "message": "Bad request.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 409 — The envelope costs more than `max_total_credits` (`CreditCeilingExceeded`), or another request with this `Idempotency-Key` is still running (`IdempotencyKeyInUse`); or the key was used for another member's envelope the caller doesn't see (no `code`).

```json
{
    "status": 409,
    "message": "Bad request.",
    "data": null,
    "code": "CreditCeilingExceeded",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ],
    "total_credits": 1.5,
    "max_total_credits": 1
}
```

##### 429 — On the free plan, the invitations don't fit the daily signer email limit now (`FreePlanEmailLimit`, with `Retry-After` giving the seconds until they do), or they are more than the whole daily limit, which answers without a code: send to fewer signers at a time. Nothing is created or charged.

```json
{
    "status": 429,
    "data": null,
    "message": "The free plan has reached its daily signer email limit. Try again in 3 hours.",
    "code": "FreePlanEmailLimit"
}
```

##### 503 — On the free plan, the daily signer email limit could not be checked just now. Nothing is created or charged; try again in a moment.

```json
{
    "status": 503,
    "data": null,
    "message": "Could not reserve email sending capacity. Try again in a moment."
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Estimate envelope cost

`POST /v1/accounts/{accountId}/envelopes/estimate-cost`

What creating the envelope would cost, creating and charging nothing. Takes the creation body and checks it as creation does (`max_total_credits` aside); answers as an assignment's estimate: the envelope counts as one document (`documents` is 1, an extra one when the plan's allowance doesn't cover it), each signer's notifications and identity check count once for the whole envelope, and each digital-certificate signature on every document it is made on, as creation charges them.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |

#### Request Body (required)

Fields (`application/json`):

- `name` (string, required) — What the invitation calls what is being signed, in place of a document's name. `<` is refused (`400`).
- `message` (string or null) — Optional message sent to every signer; their invitation adds the names of the documents they are on.
- `max_total_credits` (number) — Optional ceiling on what this request may spend, as on an assignment: refused with `409` and code `CreditCeilingExceeded`, nothing created or charged, when the envelope's total credits are above it. A value that is not a number of credits, zero or more, answers `400`; numeric text counts, as a form-encoded body sends it. The estimate ignores it.
- `reminder` (string or null) — Automatic e-mail reminders, as on an assignment, for the whole envelope: each signer gets one for all their documents of it still to sign, from their invitation, and stopping them stops the envelope's. A document added later takes the envelope's. Left out or `null`, none; anything else answers `400`, and any on the free plan `403` (`PlanRestricted`). The estimate checks it and prices nothing for it.
- `signers` (array, required) — Every signer of the envelope, once, by id: up to 20. They all sign at once: an envelope takes no `step`.
- `documents` (array, required) — The documents, in the order the envelope lists them: up to 20.

Example:

```json
{
    "name": "Contrato de prestação de serviços",
    "message": "Segue o contrato e seus anexos.",
    "max_total_credits": 1.5,
    "reminder": "weekly",
    "signers": [
        {
            "id": "example_id_14",
            "verification_method": "Email",
            "notification_methods": [
                "Email"
            ],
            "embedded": true,
            "sign_as": "Witness"
        }
    ],
    "documents": [
        {
            "id": "example_id_5",
            "method": "virtual",
            "entries": [
                {
                    "page_id": "example_id_7",
                    "fields": [
                        {
                            "signer_id": "example_id_7",
                            "field_id": "example_id_7",
                            "display_settings": {
                                "left": 69,
                                "top": 282,
                                "width": 421,
                                "height": 45.86,
                                "fontFamily": "Arial",
                                "fontSize": 22,
                                "backgroundColor": "#D5EBFF"
                            }
                        }
                    ]
                }
            ],
            "signer_ids": [
                "example_id_14"
            ],
            "expires_at": "2026-12-31T23:59:59Z",
            "copy_receiver_ids": [
                "example_id_44"
            ]
        }
    ]
}
```

#### Responses

##### 200 — Cost estimate and balances

```json
{
    "status": 200,
    "message": "",
    "data": {
        "documents": 1,
        "credits": 0.9,
        "needs_extra_document": true,
        "extra_document_cost": 1,
        "total_credits": 1.9,
        "breakdown": [
            {
                "code": "NotificationWhatsapp",
                "name": "Whatsapp Notification",
                "cost": 0.9,
                "quantity": 2,
                "unit_cost": 0.45
            }
        ],
        "document_balance": 0,
        "credit_balance": 10,
        "has_sufficient_resources": true,
        "blocking_reason": null,
        "message": null
    }
}
```

##### 400 — Refused on the same fields as creation, in `errors`, and with `message` alone for a method the platform does not know or a pairing it refuses. What creation checks while it creates each document (a signer's missing contact, a page or field not found, the balance) is not checked here: `has_sufficient_resources` says what the balance allows.

```json
{
    "status": 400,
    "message": "Add at least one item to documents.",
    "errors": [
        {
            "field": "documents",
            "code": "Required",
            "message": "Add at least one item to documents."
        }
    ]
}
```

##### 403 — The workspace's plan lacks the Envelopes feature, a signer's method or embedded signing, or, for a `reminder` sent, automatic reminders (`PlanRestricted`); a free workspace exceeds its signer limit (`FreePlanSignerLimit`); or an OAuth app's token lacks `documents:write` (`InsufficientScope`). Also a `read_only` member, a member deactivated in the workspace (`InactiveWorkspaceMember`), a workspace scheduled for deletion, or an OAuth token of another workspace.

```json
{
    "status": 403,
    "message": "Bad request.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The workspace does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Get envelope

`GET /v1/accounts/{accountId}/envelopes/{envelopeId}`

One envelope of the workspace: its documents in order, each with its status and signers, and the counts by status.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:read`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `envelopeId` | path | string | yes | The envelope ID. |

#### Responses

##### 200 — The envelope

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "envelope",
        "id": "example_id_39",
        "name": "Contrato de prestação de serviços",
        "team_id": null,
        "message": "Segue o contrato e seus anexos.",
        "documents": [
            {
                "id": "example_id_5",
                "position": 1,
                "name": "contrato.pdf",
                "status": "pending_signature",
                "artifacts": {
                    "original": "https://example.com/example-url-12",
                    "thumbnail": "https://example.com/example-url-13"
                },
                "signers": [
                    {
                        "id": "example_id_14",
                        "full_name": "Example User",
                        "email": "user11@example.com",
                        "whatsapp_phone_number": "+5500000000000",
                        "completed": false,
                        "signed_at": "2026-11-06T14:30:00Z"
                    }
                ]
            }
        ],
        "counts": {
            "certificated": 1,
            "pending_signature": 2
        },
        "signing_urls": [
            {
                "signer_id": "example_id_7",
                "url": "https://example.com/example-url-6",
                "embedded": false
            }
        ],
        "created_at": "2026-11-04T12:00:00Z"
    }
}
```

##### 403 — An OAuth app's token lacks `documents:read` (`InsufficientScope`). Also a member deactivated in the workspace (`InactiveWorkspaceMember`), a workspace scheduled for deletion, or an OAuth token of another workspace.

```json
{
    "status": 403,
    "message": "Bad request.",
    "data": null,
    "code": "InsufficientScope",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Delete envelope

`DELETE /v1/accounts/{accountId}/envelopes/{envelopeId}`

Delete an envelope once every document of it is closed: certificated, declined, cancelled, expired or failed. Before that it answers `409` with code `EnvelopeOpen`: cancel it first. The envelope is gone: it is no longer listed and reads `404`, and a create retried with its `Idempotency-Key` no longer answers it. Its documents stay as ordinary documents, with their certificates, downloads and webhooks; `GET /v1/documents/{documentId}?expand=envelope_id` reads null for them.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `envelopeId` | path | string | yes | The envelope ID. |

#### Responses

##### 200 — Envelope deleted

```json
{
    "status": 200,
    "message": "",
    "data": []
}
```

##### 403 — An OAuth app's token lacks `documents:write` (`InsufficientScope`). Also a `read_only` member, a member deactivated in the workspace (`InactiveWorkspaceMember`), a workspace scheduled for deletion, or an OAuth token of another workspace.

```json
{
    "status": 403,
    "message": "Bad request.",
    "data": null,
    "code": "InsufficientScope",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 409 — A document of the envelope is still open (`EnvelopeOpen`).

```json
{
    "status": 409,
    "message": "Bad request.",
    "data": null,
    "code": "EnvelopeOpen",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Update envelope

`PATCH /v1/accounts/{accountId}/envelopes/{envelopeId}`

Rename the envelope, change its message or put its documents in a new order; send only what changes. Nothing is sent to anyone: the reads and every notice sent from then on (a reminder, a cancel, a document added) use the new name, message and order. The message is also each document's assignment `message`. Works on a closed envelope too. A refused request changes nothing; `errors` names every field at fault.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `envelopeId` | path | string | yes | The envelope ID. |

#### Request Body (required)

Fields (`application/json`):

- `name` (string) — What the invitation calls what is being signed. `<` is refused (`400`).
- `message` (string or null) — The message sent to every signer from now on; null for none.
- `document_ids` (array) — Every document of the envelope, each once, in the new order; `position` follows it. An envelope listing no document takes no order.

Example:

```json
{
    "name": "Contrato de prestação de serviços",
    "message": "Segue o contrato e seus anexos.",
    "document_ids": [
        "example_id_5",
        "example_id_45"
    ]
}
```

#### Responses

##### 200 — The envelope as changed

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "envelope",
        "id": "example_id_39",
        "name": "Contrato de prestação de serviços",
        "team_id": null,
        "message": "Segue o contrato e seus anexos.",
        "documents": [
            {
                "id": "example_id_5",
                "position": 1,
                "name": "contrato.pdf",
                "status": "pending_signature",
                "artifacts": {
                    "original": "https://example.com/example-url-12",
                    "thumbnail": "https://example.com/example-url-13"
                },
                "signers": [
                    {
                        "id": "example_id_14",
                        "full_name": "Example User",
                        "email": "user11@example.com",
                        "whatsapp_phone_number": "+5500000000000",
                        "completed": false,
                        "signed_at": "2026-11-06T14:30:00Z"
                    }
                ]
            }
        ],
        "counts": {
            "certificated": 1,
            "pending_signature": 2
        },
        "signing_urls": [
            {
                "signer_id": "example_id_7",
                "url": "https://example.com/example-url-6",
                "embedded": false
            }
        ],
        "created_at": "2026-11-04T12:00:00Z"
    }
}
```

##### 400 — Refused as sent; nothing changed. Each field at fault is an entry of `errors`: `name` (empty, not text, over 255 characters, or holding `<`), `message` (not text), `document_ids` (empty, or not a list of every document of the envelope, each once).

```json
{
    "status": 400,
    "message": "List each of the envelope's documents once, in their new order.",
    "errors": [
        {
            "field": "document_ids",
            "code": "Invalid",
            "message": "List each of the envelope's documents once, in their new order."
        }
    ]
}
```

##### 403 — An OAuth app's token lacks `documents:write` (`InsufficientScope`). Also a `read_only` member, a member deactivated in the workspace (`InactiveWorkspaceMember`), a workspace scheduled for deletion, or an OAuth token of another workspace.

```json
{
    "status": 403,
    "message": "Bad request.",
    "data": null,
    "code": "InsufficientScope",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### List envelope activities

`GET /v1/accounts/{accountId}/envelopes/{envelopeId}/activities`

The envelope's trail: the activities of every document it has had, one taken out included (not one deleted, whose own list answers 404), newest first (`sort=id` for oldest first), each naming its document (`document_id`, `document_name`). Each entry is otherwise a document activity, as `GET /v1/documents/{documentId}/activities` answers it, and the e-mail delivery events (`signature_request_delivered`, `signature_request_opened`) are left out as there. Paged: 20 per page by default; the `X-Pagination-Total-Count`, `X-Pagination-Page-Count`, `X-Pagination-Current-Page` and `X-Pagination-Per-Page` headers describe the full list, and a page past the end returns an empty `data`.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:read`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `envelopeId` | path | string | yes | The envelope ID. |
| `sort` | query | string | no | `-id` (default, newest first) or `id`; `event` or `-event` orders by event name. |
| `page` | query | integer | no | Page number. |
| `per-page` | query | integer | no | Records per page: 20 by default, at most 50; a larger value answers 50 a page. |

#### Responses

##### 200 — The envelope's activities

```json
{
    "status": 200,
    "message": "",
    "data": [
        {
            "id": 4,
            "event": "assignment_created",
            "message": "Assignment created by John Smith.",
            "payload": null,
            "origin": null,
            "created_at": "2022-07-19T19:28:13Z",
            "document_id": "example_id_46",
            "document_name": "Contrato.pdf"
        }
    ]
}
```

##### 403 — An OAuth app's token lacks `documents:read` (`InsufficientScope`). Also a member deactivated in the workspace (`InactiveWorkspaceMember`), a workspace scheduled for deletion, or an OAuth token of another workspace.

```json
{
    "status": 403,
    "message": "Bad request.",
    "data": null,
    "code": "InsufficientScope",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Download envelope artifacts

`GET /v1/accounts/{accountId}/envelopes/{envelopeId}/download/{artifactName}`

One zip, named after the envelope, of the chosen artifact of every document of it, in order. Each file is named after its document's position (`1 - contract.pdf`); `bundle` gives each document a folder of its bundle's files (`1 - contract/`). `certificated`, `certificate-page`, `pades` and `bundle` include only the documents certified so far, and `pades` only those that have one; `404` when no document has the artifact. The artifacts are those of `GET /v1/documents/{documentId}/download/{artifactName}`.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:read`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `envelopeId` | path | string | yes | The envelope ID. |
| `artifactName` | path | string | yes | Artifact type. |

#### Responses

##### 200 — The zip

##### 403 — An OAuth app's token lacks `documents:read` (`InsufficientScope`). Also a member deactivated in the workspace (`InactiveWorkspaceMember`), a workspace scheduled for deletion, or an OAuth token of another workspace.

```json
{
    "status": 403,
    "message": "Bad request.",
    "data": null,
    "code": "InsufficientScope",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Cancel envelope

`PUT /v1/accounts/{accountId}/envelopes/{envelopeId}/cancel`

Cancels every document of the envelope that can still be cancelled, the way deleting a pending document cancels it: the owner, its signers and its copy receivers are told. A document already closed, one every signer has signed (its certification queued), or one being certificated, is left as it is. A notice that fails doesn't stop the other documents. Safe to repeat: a second call cancels nothing and answers each document's status.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `envelopeId` | path | string | yes | The envelope ID. |

#### Responses

##### 200 — What happened to each document, in the envelope's order

```json
{
    "status": 200,
    "message": "",
    "data": [
        {
            "id": "example_id_5",
            "status": "rejected_by_user",
            "cancelled": true
        }
    ]
}
```

##### 403 — An OAuth app's token lacks `documents:write` (`InsufficientScope`). Also a `read_only` member, a member deactivated in the workspace (`InactiveWorkspaceMember`), a workspace scheduled for deletion, or an OAuth token of another workspace.

```json
{
    "status": 403,
    "message": "Bad request.",
    "data": null,
    "code": "InsufficientScope",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Remind envelope signer

`PUT /v1/accounts/{accountId}/envelopes/{envelopeId}/signers/{signerId}/resend`

Reminds a signer of the whole envelope at once: one message, the envelope's invitation sent again from their first link, listing the documents they still have to sign and, by e-mail, those they already signed. Paid notification methods are charged once for it, for each message that goes out. Each document they still have to sign records a `signature_requested` event, as the invitation does.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `envelopeId` | path | string | yes | The envelope ID. |
| `signerId` | path | string | yes | The signer ID. |

#### Responses

##### 200 — Reminder result

```json
{
    "status": 200,
    "message": "",
    "data": {
        "is_sent": true,
        "envelope_id": "example_id_7",
        "signer_id": "example_id_7"
    }
}
```

##### 400 — The signer has nothing left to sign in the envelope: every document of theirs is signed, closed or past its deadline; the signer was reminded less than 2 minutes ago, or is being reminded now, or the workspace already reminded them 10 times in the 24 hours since the first of those reminders (one that may have gone out counts; the signer asking for their link again doesn't; a reminder through any document of the envelope counts); or the account lacks credits for the reminder.

```json
{
    "status": 400,
    "message": "This signer has nothing left to sign in this envelope."
}
```

##### 403 — An OAuth app's token lacks `documents:write` (`InsufficientScope`). Also a `read_only` member, a member deactivated in the workspace (`InactiveWorkspaceMember`), a workspace scheduled for deletion, or an OAuth token of another workspace.

```json
{
    "status": 403,
    "message": "Bad request.",
    "data": null,
    "code": "InsufficientScope",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The envelope was not found, or the signer is not one of its signers.

```json
{
    "status": 404,
    "message": "Signer not found."
}
```

##### 409 — The envelope is closed: every document of it is signed, declined, cancelled, expired or failed (`EnvelopeClosed`).

```json
{
    "status": 409,
    "message": "Bad request.",
    "data": null,
    "code": "EnvelopeClosed",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Estimate envelope reminder cost

`POST /v1/accounts/{accountId}/envelopes/{envelopeId}/signers/{signerId}/estimate-resend-cost`

What reminding a signer of the whole envelope would cost, sending and charging nothing. The reminder is one message per notification method for all of the envelope's documents, so it costs what one document's reminder costs, whatever the number of documents, at the workspace's reminder prices: nothing by e-mail and the WhatsApp resend price by WhatsApp, unless its plan prices them otherwise. Answers as a document's reminder estimate. It does not check whether a reminder would be accepted now: the reminder itself refuses a closed envelope (`409`), and a signer with nothing left to sign or one reminded too recently or too often (`400`).

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `envelopeId` | path | string | yes | The envelope ID. |
| `signerId` | path | string | yes | The signer ID. |

#### Responses

##### 200 — Cost estimate

```json
{
    "status": 200,
    "message": "",
    "data": {
        "total": 0.45,
        "breakdown": [
            {
                "code": "NotificationWhatsappResend",
                "name": "Whatsapp Notification Resend",
                "cost": 0.45
            }
        ],
        "credit_balance": 10,
        "has_sufficient_credits": true
    }
}
```

##### 403 — An OAuth app's token lacks `documents:write` (`InsufficientScope`). Also a `read_only` member, a member deactivated in the workspace (`InactiveWorkspaceMember`), a workspace scheduled for deletion, or an OAuth token of another workspace.

```json
{
    "status": 403,
    "message": "Bad request.",
    "data": null,
    "code": "InsufficientScope",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The envelope was not found, or the signer is not one of its signers.

```json
{
    "status": 404,
    "message": "Signer not found."
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Add document to envelope

`POST /v1/accounts/{accountId}/envelopes/{envelopeId}/documents`

Add a document to an open envelope for some of its signers. The document is checked as on creation: a `metadata_ready` document of the workspace with no assignment, signed on its virtual page or, with `collect`, on the fields placed in `entries`, with its own `expires_at` and `copy_receiver_ids`. An envelope holds up to 20 documents, and 60 over its life, ones taken out included: past that, adding answers `400` and sends nothing. It charges only its digital-certificate signatures, the envelope having paid for its document and its signers' notifications and identity checks when it was sent, and goes last in the envelope's order; a signer whose identity check the envelope approved is verified on it too, and each signer signs it in the capacity (`sign_as`) the envelope gave them. Each chosen signer is sent the envelope's invitation again, through the methods and with the link of their first invitation, now listing the new document, even once the document that invitation was sent from is taken out; the other signers hear nothing. The signers are the envelope's own: no one new joins once it was sent. Needs the Envelopes feature on the workspace's plan, as creating does. A refused request creates and charges nothing; `errors` names every field at fault.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `envelopeId` | path | string | yes | The envelope ID. |

#### Request Body (required)

Fields (`application/json`):

- `id` (string, required) — A `metadata_ready` document of the workspace with no assignment.
- `method` (string) — As on an assignment: `virtual` (the default), signed on its virtual page, or `collect`, signed on the fields placed in `entries`.
- `entries` (array) — Required for `collect`, as on an assignment: the fields placed on each page of the document. Its signers are the ones on its fields, exactly its `signer_ids`.
- `signer_ids` (array, required) — The signers of this document, each listed once: on creation, signers listed in `signers`; when added, signers of the envelope's documents.
- `expires_at` (string or number or null) — This document's expiration, read as on an assignment, at least one hour in the future. Text is read as a date: ISO 8601 is the format to send (a UTC offset in the value is honored, a value without one is read as UTC, and a date alone means 23:59 UTC that day), and text that is a number is Unix time. A number is Unix time in seconds, its fraction dropped. Null, 0, an empty text or leaving it out means no expiration; a value that can't be read as a date answers `400`.
- `copy_receiver_ids` (array) — Signer IDs that only receive a copy of this document, as on an assignment.
- `max_total_credits` (number) — Optional ceiling on what this request may spend, as on an assignment: refused with `409` and code `CreditCeilingExceeded`, nothing created or charged, when the document costs more on its own. A value that is not a number of credits, zero or more, answers `400`; numeric text counts, as a form-encoded body sends it.

Example:

```json
{
    "id": "example_id_5",
    "method": "virtual",
    "entries": [
        {
            "page_id": "example_id_7",
            "fields": [
                {
                    "signer_id": "example_id_7",
                    "field_id": "example_id_7",
                    "display_settings": {
                        "left": 69,
                        "top": 282,
                        "width": 421,
                        "height": 45.86,
                        "fontFamily": "Arial",
                        "fontSize": 22,
                        "backgroundColor": "#D5EBFF"
                    }
                }
            ]
        }
    ],
    "signer_ids": [
        "example_id_14"
    ],
    "expires_at": "2026-12-31T23:59:59Z",
    "copy_receiver_ids": [
        "example_id_44"
    ],
    "max_total_credits": 1.5
}
```

#### Responses

##### 200 — The envelope with the document added

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "envelope",
        "id": "example_id_39",
        "name": "Contrato de prestação de serviços",
        "team_id": null,
        "message": "Segue o contrato e seus anexos.",
        "documents": [
            {
                "id": "example_id_5",
                "position": 1,
                "name": "contrato.pdf",
                "status": "pending_signature",
                "artifacts": {
                    "original": "https://example.com/example-url-12",
                    "thumbnail": "https://example.com/example-url-13"
                },
                "signers": [
                    {
                        "id": "example_id_14",
                        "full_name": "Example User",
                        "email": "user11@example.com",
                        "whatsapp_phone_number": "+5500000000000",
                        "completed": false,
                        "signed_at": "2026-11-06T14:30:00Z"
                    }
                ]
            }
        ],
        "counts": {
            "certificated": 1,
            "pending_signature": 2
        },
        "signing_urls": [
            {
                "signer_id": "example_id_7",
                "url": "https://example.com/example-url-6",
                "embedded": false
            }
        ],
        "created_at": "2026-11-04T12:00:00Z"
    }
}
```

##### 400 — Refused as sent; nothing was created or charged. Each field at fault is an entry of `errors`: `id` (missing, or a document that can't take the assignment: not found, not `metadata_ready`, or already assigned); `method` (other than `virtual` or `collect`); `entries` (missing for `collect`, or not a list of pages with fields naming their `signer_id`); `signer_ids` (missing, not a list of ids, listed twice, not a signer of the envelope's documents, for `collect` not exactly the signers on its fields, or a digital-certificate signer on a `collect` document or with another signer); `expires_at` (not text, a number or null); a null `field` when the envelope already has 20 documents or has had 60 in all, ones taken out included, or would hold more than 2,000 fields (a virtual document's being one per signer) or more than 100 copy receivers with this one. A page or field the assignment doesn't find on a `collect` document, a balance too low, an `expires_at` or `copy_receiver_ids` the assignment refuses, and a document another request assigned or put back into processing meanwhile answer `400` with `message` only, as on an assignment.

```json
{
    "status": 400,
    "message": "Each of a document's signers must be listed once in the envelope's signers.",
    "errors": [
        {
            "field": "signer_ids",
            "code": "Invalid",
            "message": "Each of a document's signers must be listed once in the envelope's signers."
        }
    ]
}
```

##### 403 — The workspace's plan lacks the Envelopes feature, a signer's method or embedded signing, or, for a `reminder` sent, automatic reminders (`PlanRestricted`); a free workspace exceeds its signer limit (`FreePlanSignerLimit`); or an OAuth app's token lacks `documents:write` (`InsufficientScope`). Also a `read_only` member, a member deactivated in the workspace (`InactiveWorkspaceMember`), a workspace scheduled for deletion, or an OAuth token of another workspace.

```json
{
    "status": 403,
    "message": "Bad request.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 409 — Every document of the envelope is closed (`EnvelopeClosed`), or the document costs more than `max_total_credits` on its own (`CreditCeilingExceeded`).

```json
{
    "status": 409,
    "message": "Bad request.",
    "data": null,
    "code": "EnvelopeClosed",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ],
    "total_credits": 1.5,
    "max_total_credits": 1
}
```

##### 429 — On the free plan, the document's invitations don't fit the daily signer email limit now (`FreePlanEmailLimit`, with `Retry-After` giving the seconds until they do), or they are more than the whole daily limit, which answers without a code. Nothing is added or charged.

```json
{
    "status": 429,
    "data": null,
    "message": "The free plan has reached its daily signer email limit. Try again in 3 hours.",
    "code": "FreePlanEmailLimit"
}
```

##### 503 — On the free plan, the daily signer email limit could not be checked just now. Nothing is added or charged; try again in a moment.

```json
{
    "status": 503,
    "data": null,
    "message": "Could not reserve email sending capacity. Try again in a moment."
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Take document out of envelope

`DELETE /v1/accounts/{accountId}/envelopes/{envelopeId}/documents/{documentId}`

Take an open document out of the envelope: it is cancelled as cancelling the envelope cancels it, its owner, signers and copy receivers told in a notice naming the envelope, and it is no longer listed; the other documents carry on. Out of the envelope, `GET /v1/documents/{documentId}?expand=envelope_id` reads null for it; a signer whose invitation link was sent from it keeps reaching the envelope's other documents with that link, so it can't be deleted on its own (`409` with code `EnvelopeOpen`) until every document of the envelope is closed. A document that is not in the envelope, or was taken out already, answers `404`.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `envelopeId` | path | string | yes | The envelope ID. |
| `documentId` | path | string | yes | Document ID. |

#### Responses

##### 200 — The envelope without the document

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "envelope",
        "id": "example_id_39",
        "name": "Contrato de prestação de serviços",
        "team_id": null,
        "message": "Segue o contrato e seus anexos.",
        "documents": [
            {
                "id": "example_id_5",
                "position": 1,
                "name": "contrato.pdf",
                "status": "pending_signature",
                "artifacts": {
                    "original": "https://example.com/example-url-12",
                    "thumbnail": "https://example.com/example-url-13"
                },
                "signers": [
                    {
                        "id": "example_id_14",
                        "full_name": "Example User",
                        "email": "user11@example.com",
                        "whatsapp_phone_number": "+5500000000000",
                        "completed": false,
                        "signed_at": "2026-11-06T14:30:00Z"
                    }
                ]
            }
        ],
        "counts": {
            "certificated": 1,
            "pending_signature": 2
        },
        "signing_urls": [
            {
                "signer_id": "example_id_7",
                "url": "https://example.com/example-url-6",
                "embedded": false
            }
        ],
        "created_at": "2026-11-04T12:00:00Z"
    }
}
```

##### 403 — An OAuth app's token lacks `documents:write` (`InsufficientScope`). Also a `read_only` member, a member deactivated in the workspace (`InactiveWorkspaceMember`), a workspace scheduled for deletion, or an OAuth token of another workspace.

```json
{
    "status": 403,
    "message": "Bad request.",
    "data": null,
    "code": "InsufficientScope",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 409 — The document is closed, signed by every signer (its certification queued) or being certificated, and can no longer be cancelled (`DocumentClosed`).

```json
{
    "status": 409,
    "message": "Bad request.",
    "data": null,
    "code": "DocumentClosed",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Schedule an envelope

`POST /v1/accounts/{accountId}/scheduled-sends`

Keeps a **Create envelope** request and makes it at `send_at`, as the member who scheduled it, through the same checks and charges as **Create envelope** then. Nothing is created, sent or charged now, and nothing changes for its documents: each can still be sent at once, and the scheduled send then fails when it goes. One of several moves to another team only with the others (moving everything its team holds), not alone. A document takes one pending scheduled send at a time, counting one being sent. The request is checked now as **Estimate envelope cost** checks it (`403 PlanRestricted` without the Envelopes feature, or automatic reminders for a `reminder` sent, `403 FreePlanSignerLimit` above the free workspace’s signer limit, `400` with `errors` on the same fields); the balance is checked when it is sent. A job checks every five minutes and makes the sends that are due; a send held back by the free plan's daily signer email limit, and a failed one, go as for **Schedule an assignment** (`pending` with `next_attempt_at`; or `failed` with the reason, nothing charged, the member who scheduled it e-mailed, or the workspace's active owners if that member has left). An `Idempotency-Key` is not read here: each call keeps one send. An assignment is scheduled on its document (**Schedule an assignment**). Only an active paid plan or a contract schedules, as for **Schedule an assignment**.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |

#### Request Body (required)

Fields (`application/json`):

- `name` (string, required) — What the invitation calls what is being signed, in place of a document's name. `<` is refused (`400`).
- `message` (string or null) — Optional message sent to every signer; their invitation adds the names of the documents they are on.
- `max_total_credits` (number) — Optional ceiling on what this request may spend, as on an assignment: refused with `409` and code `CreditCeilingExceeded`, nothing created or charged, when the envelope's total credits are above it. A value that is not a number of credits, zero or more, answers `400`; numeric text counts, as a form-encoded body sends it. The estimate ignores it.
- `reminder` (string or null) — Automatic e-mail reminders, as on an assignment, for the whole envelope: each signer gets one for all their documents of it still to sign, from their invitation, and stopping them stops the envelope's. A document added later takes the envelope's. Left out or `null`, none; anything else answers `400`, and any on the free plan `403` (`PlanRestricted`). The estimate checks it and prices nothing for it.
- `signers` (array, required) — Every signer of the envelope, once, by id: up to 20. They all sign at once: an envelope takes no `step`.
- `documents` (array, required) — The documents, in the order the envelope lists them: up to 20.
- `send_at` (string or integer, required) — When to send: ISO 8601 with its offset (none means UTC), or a Unix time. From one hour to 90 days ahead.

Example:

```json
{
    "name": "Contrato de prestação de serviços",
    "message": "Segue o contrato e seus anexos.",
    "max_total_credits": 1.5,
    "reminder": "weekly",
    "signers": [
        {
            "id": "example_id_14",
            "verification_method": "Email",
            "notification_methods": [
                "Email"
            ],
            "embedded": true,
            "sign_as": "Witness"
        }
    ],
    "documents": [
        {
            "id": "example_id_5",
            "method": "virtual",
            "entries": [
                {
                    "page_id": "example_id_7",
                    "fields": [
                        {
                            "signer_id": "example_id_7",
                            "field_id": "example_id_7",
                            "display_settings": {
                                "left": 69,
                                "top": 282,
                                "width": 421,
                                "height": 45.86,
                                "fontFamily": "Arial",
                                "fontSize": 22,
                                "backgroundColor": "#D5EBFF"
                            }
                        }
                    ]
                }
            ],
            "signer_ids": [
                "example_id_14"
            ],
            "expires_at": "2026-12-31T23:59:59Z",
            "copy_receiver_ids": [
                "example_id_44"
            ]
        }
    ],
    "send_at": "2026-11-20T09:00:00-03:00"
}
```

#### Responses

##### 200 — The scheduled send

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "scheduled_send",
        "id": "example_id_31",
        "type": "assignment",
        "document_ids": [
            "example_id_5"
        ],
        "status": "pending",
        "send_at": "2026-11-20T12:00:00Z",
        "next_attempt_at": null,
        "assignment_id": null,
        "envelope_id": null,
        "failure_reason": null,
        "created_at": "2026-11-14T18:00:00Z",
        "processed_at": null
    }
}
```

##### 400 — `send_at` missing, unreadable, less than an hour or more than 90 days ahead; a document's `expires_at` less than two hours after it; a document already assigned or in a scheduled send pending or being sent; or the request refused as **Estimate envelope cost** refuses it, in `errors`.

```json
{
    "status": 400,
    "message": "The scheduled send must be at least one hour ahead."
}
```

##### 403 — The workspace is on no active paid plan or contract, its plan lacks the Envelopes feature, or a signer's method or embedded signing the plan lacks (`PlanRestricted`); a free workspace exceeds its signer limit (`FreePlanSignerLimit`); or an OAuth app's token lacks `documents:write` (`InsufficientScope`). Also a member deactivated in the workspace (`InactiveWorkspaceMember`), a role, a workspace scheduled for deletion, or an OAuth token of another workspace.

```json
{
    "status": 403,
    "message": "Scheduled sends are not available for your current plan.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The workspace does not exist, or a document is filed under a team the member does not reach on their own though the app does: scheduling takes its member's own reach, regardless of the app's. Once scheduled, a send goes at its time whatever changes in teams since.

```json
{
    "status": 404,
    "message": "Document not found."
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

## Fields

### List fields

`GET /v1/accounts/{accountId}/fields`

List the field definitions of a workspace.

When `include_standard` is enabled, records of type `signature`, `initial` and `signatureDate` are also returned. Every workspace has one of each, created with it; they cannot be created, and a field can't be placed on the `Editor` role with them.

To find the fields a sender can place on a document or template, list with `include_standard=true`: the result is every active field definition, signature fields included, and each one's `id` is the `field_id` to place.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:read`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `include_inactive` | query | boolean | no | Include inactive field definitions. |
| `include_standard` | query | boolean | no | Include standard field types (signature, initial, signatureDate). |

#### Responses

##### 200 — Field definitions

```json
{
    "status": 200,
    "message": "",
    "data": [
        {
            "resource": "field_definition",
            "id": "example_id_22",
            "name": "Signature",
            "type": "signature",
            "choices": [
                "Mensal",
                "Anual"
            ],
            "display": "menu",
            "regex": null,
            "is_pre_defined": true,
            "is_active": true,
            "is_required": true,
            "is_standard": true,
            "is_read_only": true,
            "is_visible": true
        }
    ]
}
```

##### 403 — An OAuth app's token lacks `documents:read` (`InsufficientScope`). Also a member deactivated in the workspace (`InactiveWorkspaceMember`), a workspace scheduled for deletion, or an OAuth token of another workspace.

```json
{
    "status": 403,
    "message": "Bad request.",
    "data": null,
    "code": "InsufficientScope",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The workspace does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Create field

`POST /v1/accounts/{accountId}/fields`

Create a field definition in the workspace.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |

#### Request Body (required)

Fields (`application/json`):

- `name` (string, required)
- `type` (string, required) — One of the types `GET /v1/field-types` lists.
- `choices` (array) — A pick-one field's options (type `choice`): 2 to 20 different plain texts of up to 100 characters: no line break or other control character, `<`, `>` or HTML entity (`&amp;`), no space at either end, and only characters Windows-1252 has (the certificate prints them in it). Only a `choice` definition has them. Required for a `choice`; ignored for any other type.
- `display` (string or null) — How a `choice` is shown on the signing page: `menu` (a dropdown, also when left out or `null`) or `radio` (one button per choice, the box placed one line taller per choice). The certificate prints the chosen text either way. Ignored for any other type.
- `regex` (string or null)
- `is_required` (boolean) — `true` when left out. A required `checkbox` must be ticked.
- `is_active` (boolean) — `true` when left out.

Example:

```json
{
    "name": "Full name",
    "type": "text",
    "choices": [
        "Mensal",
        "Anual"
    ],
    "display": "radio",
    "regex": null,
    "is_required": true,
    "is_active": true
}
```

#### Responses

##### 200 — The created field

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "field_definition",
        "id": "example_id_22",
        "name": "Signature",
        "type": "signature",
        "choices": [
            "Mensal",
            "Anual"
        ],
        "display": "menu",
        "regex": null,
        "is_pre_defined": true,
        "is_active": true,
        "is_required": true,
        "is_standard": true,
        "is_read_only": true,
        "is_visible": true
    }
}
```

##### 400 — A body that isn't an object; a standard type (`signature`, `initial`, `signatureDate`); or, in `errors`, `name` or `type` missing (`Required`), an unknown type, a `name` or `regex` over 255 characters, an invalid `regex`, a `choice` without valid `choices`, or a non-null `display` other than `menu` or `radio` on a `choice` (`Invalid`).

```json
{
    "status": 400,
    "message": "Give choices as a list of 2 to 20 different texts of up to 100 characters, without line breaks or < and >.",
    "errors": [
        {
            "field": "choices",
            "code": "Invalid",
            "message": "Give choices as a list of 2 to 20 different texts of up to 100 characters, without line breaks or < and >."
        }
    ]
}
```

##### 403 — Not an owner, or an OAuth app's token lacks `documents:write` (`InsufficientScope`); also a deactivated membership or the workspace's deletion pending.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The workspace does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Get field

`GET /v1/accounts/{accountId}/fields/{fieldId}`

Retrieve a single field definition.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:read`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `fieldId` | path | string | yes | The field ID. |

#### Responses

##### 200 — The field

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "field_definition",
        "id": "example_id_22",
        "name": "Signature",
        "type": "signature",
        "choices": [
            "Mensal",
            "Anual"
        ],
        "display": "menu",
        "regex": null,
        "is_pre_defined": true,
        "is_active": true,
        "is_required": true,
        "is_standard": true,
        "is_read_only": true,
        "is_visible": true
    }
}
```

##### 403 — An OAuth app's token lacks `documents:read` (`InsufficientScope`). Also a member deactivated in the workspace (`InactiveWorkspaceMember`), a workspace scheduled for deletion, or an OAuth token of another workspace.

```json
{
    "status": 403,
    "message": "Bad request.",
    "data": null,
    "code": "InsufficientScope",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Update field

`PUT /v1/accounts/{accountId}/fields/{fieldId}`

Update a field definition: only the keys sent change. A standard field cannot be updated; any other pre-defined field (`is_pre_defined`) changes only `is_active` and `is_required`. A field placed on a document or template cannot become or stop being a `checkbox` or a `choice`.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `fieldId` | path | string | yes | The field ID. |

#### Request Body (required)

Fields (`application/json`):

- `name` (string)
- `type` (string) — One of the types `GET /v1/field-types` lists.
- `is_required` (boolean) — A required `checkbox` must be ticked.
- `choices` (array) — A `choice` definition's new options, under the same rules as when created; ignored for any other type.
- `display` (string or null) — A `choice` definition's look on the signing page: `menu` or `radio` (`null` is `menu`); ignored for any other type.
- `regex` (string or null)
- `is_active` (boolean) — Whether the field is offered for new placements: the field list leaves an inactive one out unless `include_inactive` is set. Documents and templates already using an inactive field keep working: its values are still validated and signed.

Example:

```json
{
    "name": "string",
    "type": "text",
    "is_required": true,
    "choices": [
        "Mensal",
        "Anual"
    ],
    "display": "menu",
    "regex": null,
    "is_active": true
}
```

#### Responses

##### 200 — The updated field

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "field_definition",
        "id": "example_id_22",
        "name": "Signature",
        "type": "signature",
        "choices": [
            "Mensal",
            "Anual"
        ],
        "display": "menu",
        "regex": null,
        "is_pre_defined": true,
        "is_active": true,
        "is_required": true,
        "is_standard": true,
        "is_read_only": true,
        "is_visible": true
    }
}
```

##### 400 — A body that is JSON text, a number or a boolean (`Invalid input.`; a list changes nothing, as an empty object); a standard field (`Standard fields cannot be updated.`); a standard `type` (`A standard field type cannot be assigned.`), or one `GET /v1/field-types` doesn't list (`Invalid field type.`); a field in use turned into or out of a `checkbox` or `choice` (`A field in use cannot become or stop being a checkbox or a choice.`); or, in `errors`, a value refused as when created.

```json
{
    "status": 400,
    "message": "A field in use cannot become or stop being a checkbox or a choice."
}
```

##### 403 — Not an owner, or an OAuth app's token lacks `documents:write` (`InsufficientScope`); also a deactivated membership or the workspace's deletion pending.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Delete field

`DELETE /v1/accounts/{accountId}/fields/{fieldId}`

Delete a field definition.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `fieldId` | path | string | yes | The field ID. |

#### Responses

##### 200 — Field deleted

```json
{
    "status": 200,
    "message": "",
    "data": []
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Validate field value

`POST /v1/accounts/{accountId}/fields/{fieldId}/validate`

Validate an input value against a field definition. Typically called with a signer access code during the signing flow; with one, a `choice` field is checked against the choices that signer's items were sent with, on any of their documents. Signing checks each item against its own.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or signer access code (`signer-access-code` query or body parameter) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `fieldId` | path | string | yes | The field ID. |

#### Request Body (required)

Fields (`application/json`):

- `value` (object, required) — The input value to validate. Zero, as a number or as text, is a value; null, `false`, empty text and an empty list are none. A `checkbox` takes only `true`, `false` or null; a `choice` one of its `choices`, null or empty text.

Example:

```json
{
    "value": "400.676.228-36"
}
```

#### Responses

##### 200 — Validation result

```json
{
    "status": 200,
    "message": "",
    "data": {
        "type": "cpf",
        "success": true,
        "error_message": ""
    }
}
```

##### 400 — `value` is missing, or the signer's step has not started yet (sequential signing).

```json
{
    "status": 400,
    "message": "The request could not be processed.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 403 — With a user's token or key, a deactivated membership, a role or an OAuth scope refuses it.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The field is not one of the workspace, or the workspace does not exist.

```json
{
    "status": 404,
    "message": "Field 63488ffb7adf435aba319787 was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 410 — With a signer's access code: the code is closed.

```json
{
    "status": 410,
    "message": "This signing link is closed. The signed document can be sent again from the signing page.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Validate multiple field values

`POST /v1/accounts/{accountId}/fields/validate-multiple`

Validate multiple input values at once. The request body is a JSON array of `{field_id, value}` objects. With a signer's access code, a `choice` field is checked against the choices that signer's items were sent with, on any of their documents. Signing checks each item against its own.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or signer access code (`signer-access-code` query or body parameter) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |

#### Request Body (required)

Example:

```json
[
    {
        "field_id": "example_id_47",
        "value": "1111111111111"
    }
]
```

#### Responses

##### 200 — Validation results

```json
{
    "status": 200,
    "message": "",
    "data": [
        {
            "field_id": "example_id_47",
            "type": "cpf",
            "success": false,
            "error_message": "Invalid CPF."
        }
    ]
}
```

##### 400 — `value` is missing, or the signer's step has not started yet (sequential signing).

```json
{
    "status": 400,
    "message": "The request could not be processed.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 403 — With a user's token or key, a deactivated membership, a role or an OAuth scope refuses it.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The field is not one of the workspace, or the workspace does not exist.

```json
{
    "status": 404,
    "message": "Field 63488ffb7adf435aba319787 was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 410 — With a signer's access code: the code is closed.

```json
{
    "status": 410,
    "message": "This signing link is closed. The signed document can be sent again from the signing page.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### List field types

`GET /v1/field-types`

List the types a workspace can create field definitions with (`POST /v1/accounts/{accountId}/fields`). The built-in `signature`, `initial` and `signatureDate` types are not listed: they can't be created, and their definitions come from `GET /v1/accounts/{accountId}/fields?include_standard=true`. `cpf` expects 11 digits; `cnpj` accepts 14-char values (letters A-Z allowed in positions 1–12 per the CNPJ Alfanumérico rule; check digits 13–14 stay numeric). Punctuation is ignored during validation.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:read`.

#### Responses

##### 200 — Field types

```json
{
    "status": 200,
    "message": "",
    "data": [
        {
            "type": "cpf",
            "name": "CPF"
        }
    ]
}
```

##### 403 — An OAuth app's token lacks `documents:read` (`InsufficientScope`). Also a member deactivated in the workspace (`InactiveWorkspaceMember`), a workspace scheduled for deletion, or an OAuth token of another workspace.

```json
{
    "status": 403,
    "message": "Bad request.",
    "data": null,
    "code": "InsufficientScope",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

## Users

### Get my notification preferences

`GET /v1/users/self/notification-preferences`

Which owner-facing document notifications the authenticated user receives by e-mail. All thirteen keys are always returned; everything defaults to `true`. Account and security e-mail (welcome, password reset, invitations, account deletion) is not configurable and never appears here. Not available to third-party OAuth applications (`403`), whatever their scopes: these are the user's personal settings. Assinafy's own apps can reach it.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header).

#### Responses

##### 200 — The current preferences

```json
{
    "status": 200,
    "message": "",
    "data": {
        "DocumentCompleted": true,
        "SignerDeclined": true,
        "DocumentCancelled": true,
        "DocumentAboutToExpire": true,
        "DocumentExpired": true,
        "DocumentExpirationReset": true,
        "DocumentProcessingFailed": true,
        "TemplateProcessingFailed": true,
        "SignerWhatsappFailed": true,
        "ContractRenewalNotice": true,
        "ContractExpiring": true,
        "ContractExpired": true,
        "ContractRenewed": true
    }
}
```

##### 403 — A third-party OAuth application's token cannot reach it, whatever its scopes; the tokens of Assinafy's own apps can, unless the user is deactivated in the token's workspace (`InactiveWorkspaceMember`). Also once the user's deletion is scheduled, until they cancel it (`PUT /v1/users/self/cancel-delete`), or, with an app's token, once its workspace is scheduled for deletion.

```json
{
    "status": 403,
    "data": null,
    "message": "This endpoint cannot be accessed with an OAuth application token."
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Update my notification preferences

`PUT /v1/users/self/notification-preferences`

Merges the supplied map into the authenticated user's preferences. Send only the keys you want to change — omitted keys keep their current value. Setting a key to `false` stops that e-mail for this user in every account they belong to. Returns the full map. An unknown code, a non-boolean value, or an empty body is rejected with 400 and nothing is written. Not available to third-party OAuth applications (`403`), whatever their scopes: these are the user's personal settings. Assinafy's own apps can reach it.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header).

#### Request Body (required)

Fields (`application/json`):

- `DocumentCompleted` (boolean) — Every signer has signed and the document is certified.
- `SignerDeclined` (boolean) — A signer declined to sign.
- `DocumentCancelled` (boolean) — The document was cancelled.
- `DocumentAboutToExpire` (boolean) — The signature deadline is approaching.
- `DocumentExpired` (boolean) — The signature deadline passed.
- `DocumentExpirationReset` (boolean) — The signature deadline was extended.
- `DocumentProcessingFailed` (boolean) — An uploaded document could not be processed.
- `TemplateProcessingFailed` (boolean) — A template could not be processed.
- `SignerWhatsappFailed` (boolean) — A WhatsApp notification to a signer could not be delivered.
- `ContractRenewalNotice` (boolean) — A tracked contract entered its notice period: it is about to end or to renew.
- `ContractExpiring` (boolean) — A tracked contract ends in 45 or in 30 days.
- `ContractExpired` (boolean) — A tracked contract ended without renewal.
- `ContractRenewed` (boolean) — A tracked contract was auto-renewed into its next term.

Example:

```json
{
    "DocumentCompleted": true,
    "SignerDeclined": true,
    "DocumentCancelled": true,
    "DocumentAboutToExpire": true,
    "DocumentExpired": true,
    "DocumentExpirationReset": true,
    "DocumentProcessingFailed": true,
    "TemplateProcessingFailed": true,
    "SignerWhatsappFailed": true,
    "ContractRenewalNotice": true,
    "ContractExpiring": true,
    "ContractExpired": true,
    "ContractRenewed": true
}
```

#### Responses

##### 200 — The updated preferences

```json
{
    "status": 200,
    "message": "",
    "data": {
        "DocumentCompleted": true,
        "SignerDeclined": true,
        "DocumentCancelled": true,
        "DocumentAboutToExpire": true,
        "DocumentExpired": true,
        "DocumentExpirationReset": true,
        "DocumentProcessingFailed": true,
        "TemplateProcessingFailed": true,
        "SignerWhatsappFailed": true,
        "ContractRenewalNotice": true,
        "ContractExpiring": true,
        "ContractExpired": true,
        "ContractRenewed": true
    }
}
```

##### 400 — One or more fields failed validation.

```json
{
    "status": 400,
    "message": "One or more fields failed validation.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 403 — A third-party OAuth application's token cannot reach it, whatever its scopes; the tokens of Assinafy's own apps can, unless the user is deactivated in the token's workspace (`InactiveWorkspaceMember`). Also once the user's deletion is scheduled, until they cancel it (`PUT /v1/users/self/cancel-delete`), or, with an app's token, once its workspace is scheduled for deletion.

```json
{
    "status": 403,
    "data": null,
    "message": "This endpoint cannot be accessed with an OAuth application token."
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Get my push notification preferences

`GET /v1/users/self/push-preferences`

Which document alerts the authenticated user receives as push notifications on their phones, separate from the e-mail preferences. Every key is always returned; everything defaults to `true`. New keys may be added. Not available to third-party OAuth applications (`403`), whatever their scopes: these are the user's personal settings. Assinafy's own apps can reach it.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header).

#### Responses

##### 200 — The current preferences

```json
{
    "status": 200,
    "message": "",
    "data": {
        "SignerViewed": true,
        "SignerSigned": true,
        "DocumentCompleted": true,
        "SignerDeclined": true,
        "DocumentAboutToExpire": true,
        "DocumentExpired": true,
        "SignerIdentityReviewRequired": true,
        "SignerWhatsappFailed": true
    }
}
```

##### 403 — A third-party OAuth application's token cannot reach it, whatever its scopes; the tokens of Assinafy's own apps can, unless the user is deactivated in the token's workspace (`InactiveWorkspaceMember`). Also once the user's deletion is scheduled, until they cancel it (`PUT /v1/users/self/cancel-delete`), or, with an app's token, once its workspace is scheduled for deletion.

```json
{
    "status": 403,
    "data": null,
    "message": "This endpoint cannot be accessed with an OAuth application token."
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Update my push notification preferences

`PUT /v1/users/self/push-preferences`

Merges the supplied map into the authenticated user's push preferences. Send only the keys you want to change — omitted keys keep their current value. Setting a key to `false` stops that push for this user in every account they belong to; e-mail is not affected. Returns the full map. An unknown code, a non-boolean value, or an empty body is rejected with 400 and nothing is written. Not available to third-party OAuth applications (`403`), whatever their scopes: these are the user's personal settings. Assinafy's own apps can reach it.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header).

#### Request Body (required)

Fields (`application/json`):

- `SignerViewed` (boolean) — A signer opened the document for the first time.
- `SignerSigned` (boolean) — A signer signed the document.
- `DocumentCompleted` (boolean) — Every signer has signed and the document is certified.
- `SignerDeclined` (boolean) — A signer declined to sign.
- `DocumentAboutToExpire` (boolean) — The signature deadline is approaching.
- `DocumentExpired` (boolean) — The signature deadline passed.
- `SignerIdentityReviewRequired` (boolean) — A signer's identity awaits the sender's review. The e-mail for this is always sent.
- `SignerWhatsappFailed` (boolean) — A WhatsApp notification to a signer could not be delivered.

Example:

```json
{
    "SignerViewed": true,
    "SignerSigned": true,
    "DocumentCompleted": true,
    "SignerDeclined": true,
    "DocumentAboutToExpire": true,
    "DocumentExpired": true,
    "SignerIdentityReviewRequired": true,
    "SignerWhatsappFailed": true
}
```

#### Responses

##### 200 — The updated preferences

```json
{
    "status": 200,
    "message": "",
    "data": {
        "SignerViewed": true,
        "SignerSigned": true,
        "DocumentCompleted": true,
        "SignerDeclined": true,
        "DocumentAboutToExpire": true,
        "DocumentExpired": true,
        "SignerIdentityReviewRequired": true,
        "SignerWhatsappFailed": true
    }
}
```

##### 400 — One or more fields failed validation.

```json
{
    "status": 400,
    "message": "One or more fields failed validation.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 403 — A third-party OAuth application's token cannot reach it, whatever its scopes; the tokens of Assinafy's own apps can, unless the user is deactivated in the token's workspace (`InactiveWorkspaceMember`). Also once the user's deletion is scheduled, until they cancel it (`PUT /v1/users/self/cancel-delete`), or, with an app's token, once its workspace is scheduled for deletion.

```json
{
    "status": 403,
    "data": null,
    "message": "This endpoint cannot be accessed with an OAuth application token."
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### My cross-account document KPIs

`GET /v1/users/self/stats`

The authenticated user's document-funnel KPIs summed across all accounts they currently belong to, but those with teams where they do not see every team. `granularity=monthly` (default) returns the last 12 months, most recent first; `granularity=daily` with `month=YYYY-MM` returns that month's days. Series are zero-filled. Not available to OAuth access tokens (`403`): a token is bound to one workspace, so an OAuth app reads that workspace's figures from **Account document KPIs** instead.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `granularity` | query | string | no | `monthly` (default) or `daily`. |
| `month` | query | string | no | Target month `YYYY-MM` (required when `granularity=daily`). |

#### Responses

##### 200 — KPI series

```json
{
    "status": 200,
    "message": "",
    "data": [
        {
            "period": "2026-06",
            "documents_uploaded": 42,
            "documents_sent": 37,
            "signature_requests": 61,
            "signature_requests_notification_email": 55,
            "signature_requests_notification_whatsapp": 18,
            "signature_requests_verification_email": 48,
            "signature_requests_verification_whatsapp": 6,
            "signature_requests_verification_digital_certificate": 4,
            "signature_requests_viewed": 44,
            "signature_requests_completed": 52,
            "documents_certified": 30
        }
    ]
}
```

##### 400 — Invalid month

```json
{
    "status": 400,
    "message": "One or more fields failed validation.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 403 — An OAuth access token.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Get the authenticated user

`GET /v1/users/self`

Returns the profile of the user owning the access token. Not available to OAuth access tokens (`403`); an OAuth app reads the user's identity from `GET /v1/oauth/userinfo`.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header).

#### Responses

##### 200 — The current user and their workspaces

```json
{
    "status": 200,
    "message": "",
    "data": {
        "user": {
            "id": "example_id_33",
            "name": "John Smith",
            "email": "user10@example.com",
            "telephone": "+5500000000000",
            "government_id": "00000000000",
            "is_email_verified": false,
            "has_accepted_terms": true,
            "language": "en",
            "is_password_set": true,
            "is_mfa_enabled": false,
            "created_at": "2023-03-03T11:51:34Z",
            "to_be_deleted_at": null
        },
        "accounts": [
            {
                "resource": "account",
                "id": "example_id_1",
                "name": "JS",
                "primary_color": null,
                "secondary_color": null,
                "notification_sender_type": "User",
                "require_mfa": false,
                "roles": [
                    "owner"
                ],
                "is_delete_allowed": true,
                "created_at": "2023-03-03T11:51:34Z"
            }
        ]
    }
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

## OAuth

### Exchange a code, refresh token, or subject token for an access token

`POST /v1/oauth/token`

Implements the RFC 6749 §5.1/§5.2 token-endpoint body contract in
     *         both directions: a successful exchange returns a flat JSON object with
     *         `access_token` at the top level, and a failure returns a flat
     *         `{error, error_description}` object — neither is wrapped in this API's
     *         usual response envelope, since no standard OAuth client library (or MCP
     *         connector) would find `access_token` or `error` inside a `data` key.
     *
     *         The third grant, `urn:ietf:params:oauth:grant-type:token-exchange` (RFC 8693),
     *         is restricted to a confidential internal-service client (see `/oauth/introspect`)
     *         and trades a front-end resource's access token (the `subject_token`) for one
     *         minted for THIS API — the crossing an MCP server makes after a user consents,
     *         since its own token can never be forwarded here directly. The issued token is
     *         never wider than the subject: `scope`, when sent, must be a subset of the
     *         subject's own scopes, and `resource` must equal this API's own resource
     *         identifier exactly. No refresh token is issued; the caller re-exchanges from
     *         the user's own token instead of holding unattended API access.

Replaying a refresh token already rotated ends the whole authorization. For Assinafy's own apps it ends that device's session.

**Authentication:** none (public endpoint).

#### Request Body (required)

Fields (`application/x-www-form-urlencoded`):

- `grant_type` (string, required) — `urn:ietf:params:oauth:grant-type:token-exchange` is for internal service clients only (Assinafy's own MCP server) — an ordinary confidential or public client authenticates with it and always gets `invalid_client`, exactly as an unrecognized client would. Everyday integrators use `authorization_code` and `refresh_token`.
- `code` (string)
- `redirect_uri` (string)
- `code_verifier` (string) — RFC 7636: 43-128 characters from [A-Za-z0-9-._~]. Shorter values are rejected with `invalid_grant`.
- `refresh_token` (string)
- `client_id` (string, required)
- `client_secret` (string) — Confidential clients only. Public clients authenticate with PKCE and are never issued a secret; the token-exchange grant requires a confidential, internal-service client and therefore always requires this.
- `resource` (string) — RFC 8707 resource indicator. For `authorization_code`/`refresh_token`, optional; when present it must be the `resource` value published by /.well-known/oauth-protected-resource and must match the one sent to /authorize, otherwise `invalid_target`. For the token-exchange grant it is REQUIRED and must equal this API's own resource identifier exactly (never a front-end resource such as the MCP server), otherwise `invalid_target`.
- `subject_token` (string) — Token-exchange grant only. The front-end resource's access token being traded in. Must be a live, original (never itself exchanged) token minted for a resource this server issues tokens for, other than this API's own audience.
- `subject_token_type` (string) — Token-exchange grant only. Required; only `urn:ietf:params:oauth:token-type:access_token` is supported.
- `requested_token_type` (string) — Token-exchange grant only. Optional; when present it must agree with the only type this server issues.

Example:

```json
{
    "grant_type": "authorization_code",
    "code": "string",
    "redirect_uri": "https://example.com/example-url-14",
    "code_verifier": "string",
    "refresh_token": "example_secret",
    "client_id": "example_id_7",
    "client_secret": "example_secret",
    "resource": "string",
    "subject_token": "example_secret",
    "subject_token_type": "urn:ietf:params:oauth:token-type:access_token",
    "requested_token_type": "urn:ietf:params:oauth:token-type:access_token"
}
```

#### Responses

##### 200 — The token response

```json
{
    "access_token": "example_credential",
    "issued_token_type": "urn:ietf:params:oauth:token-type:access_token",
    "token_type": "Bearer",
    "expires_in": 3600,
    "refresh_token": null,
    "scope": "documents:read",
    "id_token": null
}
```

##### 400 — `invalid_grant` (bad, expired, replayed, or wrong-client authorization code; a `code_verifier` outside the RFC 7636 grammar of 43-128 unreserved characters; redirect_uri mismatch; a refresh token whose authorization no longer includes `offline_access`; for token-exchange, a `subject_token` that is unusable, itself an exchanged token, not visible to service clients, or expired), `invalid_target` (a `resource` this server does not issue tokens for, one disagreeing with the authorized value, or — for token-exchange — one other than this API's own resource identifier), `invalid_scope` (token-exchange only: the requested `scope` is not a subset of the subject token's own scopes), `invalid_request` (token-exchange only: an unsupported `subject_token_type`/`requested_token_type`), or `unsupported_grant_type`

```json
{
    "error": "invalid_grant",
    "error_description": "string"
}
```

##### 401 — `invalid_client` — unknown/disabled client or failed client authentication. The description never reveals whether client_id exists.

```json
{
    "error": "invalid_client",
    "error_description": "Client authentication failed."
}
```

##### 429 — Rate limit exceeded; wait the `Retry-After` seconds. Limited per caller IP.

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Revoke a token

`POST /v1/oauth/revoke`

Revokes an access or refresh token. A refresh token ends the whole authorization; for Assinafy's own apps, it ends that device's session, and the authorization stays. Every token outcome always returns 200 — including a token that does not exist, is already revoked, or is malformed — so the endpoint can never be used to probe whether a token exists. The one exception is failed client authentication, which returns 401.

**Authentication:** none (public endpoint).

#### Request Body (required)

Fields (`application/x-www-form-urlencoded`):

- `token` (string, required)
- `token_type_hint` (string)
- `client_id` (string, required)
- `client_secret` (string)

Example:

```json
{
    "token": "example_secret",
    "token_type_hint": "access_token",
    "client_id": "example_id_7",
    "client_secret": "example_secret"
}
```

#### Responses

##### 200 — Revoked

```json
{
    "status": 200,
    "message": "",
    "data": []
}
```

##### 401 — `invalid_client` — the only case that is not reported as success. Every token outcome (revoked, already revoked, unknown, malformed) always returns 200; only failed client authentication returns 401.

```json
{
    "error": "invalid_client",
    "error_description": "Client authentication failed."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### OpenID Connect userinfo

`GET /v1/oauth/userinfo`

Claims about the user who authorized this token. Requires the openid scope; name requires profile and email requires email. Per OIDC Core §5.3.2, the response is a flat JSON object of claims — never this API's usual `{status, data, message}` envelope.

**Authentication:** an OAuth app's token with `openid`.

#### Responses

##### 200 — The user's claims

```json
{
    "sub": "example_id_35",
    "name": "Maria Silva",
    "email": null,
    "email_verified": null
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### OAuth 2.0 protected resource metadata

`GET /.well-known/oauth-protected-resource`

RFC 9728. Identifies this API as a protected resource, the
     *         authorization server(s) that can issue tokens for it, and the scopes it
     *         accepts. `scopes_supported` deliberately excludes `offline_access` — per the
     *         MCP specification, requesting a refresh token is a client concern, not
     *         something a resource is protected by. Also referenced from the
     *         `WWW-Authenticate: Bearer resource_metadata="..."` challenge on a 401/403.
     *         Per RFC 8615, the response is the bare metadata object itself — never this
     *         API's usual `{status, data, message}` envelope. The `authorization_servers` entry names the host that owns the browser-facing flow — start every integration by fetching `{authorization_servers[0]}/.well-known/oauth-authorization-server` (RFC 8414) from there, not from this API.

**Authentication:** none (public endpoint).

#### Responses

##### 200 — The protected resource metadata

```json
{
    "resource": "string",
    "authorization_servers": [
        "string"
    ],
    "scopes_supported": [
        "string"
    ],
    "bearer_methods_supported": [
        "header"
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

## Signing

### View public document

`GET /v1/public/documents/{documentId}`

Retrieve a publicly shared document by ID. Public endpoint.

**Authentication:** none (public endpoint).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `documentId` | path | string | yes | The document ID. |

#### Responses

##### 200 — The public document

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "document",
        "id": "example_id_5",
        "account_id": "example_id_6",
        "template_id": null,
        "team_id": null,
        "name": "document.pdf",
        "status": "metadata_ready",
        "artifacts": {
            "original": "https://example.com/example-url-2"
        },
        "is_closed": false,
        "signing_url": "https://example.com/example-url-3",
        "verification_code": "example_secret",
        "verification_url": "https://example.com/example-url-4",
        "decline_reason": null,
        "declined_by": null,
        "tags": [
            {
                "id": "example_id_7",
                "name": "string",
                "color": "ff8800"
            }
        ],
        "assignment": null,
        "pages": [
            {
                "id": "example_id_8",
                "number": 1,
                "height": 2100,
                "width": 1275,
                "download_url": "https://example.com/example-url-5"
            }
        ],
        "envelope_id": null,
        "envelope": null,
        "has_contract": true,
        "created_at": "2026-06-03T03:54:16Z",
        "updated_at": "2026-06-03T03:54:16Z"
    }
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Send access token for public document

`PUT /v1/public/documents/{documentId}/send-token`

Sends the signer this document's signature request again, by e-mail, with its existing link, and its verification code when the signer's verification method uses one: nothing is renewed. A `200` means the request was accepted, not that the e-mail was delivered. The document must be pending signature and within its deadline, and `recipient` must be the e-mail address of a signer of the document who has not signed yet and whose turn has come. A signer gets it through this route at most once every two minutes, whoever asks; an envelope's documents share the signer's one interval. A send that failed may still have gone out, so it counts, unless it was refused before sending. Public endpoint.

**Authentication:** none (public endpoint).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `documentId` | path | string | yes | The document ID. |

#### Request Body (required)

Fields (`application/json`):

- `channel` (string, required) — Where to send the token. Only `email` is supported.
- `recipient` (string, required) — The signer's e-mail address, as text.

Example:

```json
{
    "channel": "email",
    "recipient": "user3@example.com"
}
```

#### Responses

##### 200 — Token sent

```json
{
    "status": 200,
    "message": "",
    "data": {
        "document": {
            "resource": "document",
            "id": "example_id_48",
            "name": "Contract.pdf",
            "page_count": 3,
            "created_by": "Jane Doe"
        },
        "channel": "email",
        "recipient": "user3@example.com"
    }
}
```

##### 400 — The document is not pending signature, or its deadline has passed; `channel` or `recipient` is missing or not text; `channel` is not `email`; or the signer already signed, their step has not started (sequential signing), or they are not notified by e-mail.

```json
{
    "status": 400,
    "message": "recipient must be a non-empty string.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The document doesn't exist, or `recipient` is not one of its signers.

```json
{
    "status": 404,
    "message": "Signer not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 429 — The signer was sent their invitation through this route less than two minutes ago; `Retry-After` gives the seconds left.

```json
{
    "status": 429,
    "message": "The signing link was just sent. Wait a couple of minutes before asking again.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Get current signer

`GET /v1/signers/self`

Return the signer identified by the signer access code, including the `has_signature`/`has_initial`/`is_signature_reusable` flags and the `verification_method` of this signature request. Available before verification, so the signing page can pick the right first step.

**Authentication:** signer access code (`signer-access-code` query or body parameter).

#### Responses

##### 410 — With a signer access code: the code is closed, because its signer finished (for a document of an envelope, every document of it they are on) more than 30 minutes ago. It still shows the signer's status and asks for the certified copy (`GET /v1/sign`).

```json
{
    "status": 410,
    "message": "This signing link is closed. The signed document can be sent again from the signing page.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 200 — The signer

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "signer",
        "id": "example_id_12",
        "full_name": "Example User",
        "email": "user2@example.com",
        "whatsapp_phone_number": "+5500000000000",
        "government_id": "00000000000",
        "has_accepted_terms": false,
        "language": null,
        "has_signature": true,
        "has_initial": false,
        "is_signature_reusable": false,
        "verification_method": "Email"
    }
}
```

##### 400 — The signer's step has not started yet (sequential signing).

```json
{
    "status": 400,
    "message": "This signer is in a pending step and has not been notified yet.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 403 — Called with an OAuth application token instead of the access code.

```json
{
    "status": 403,
    "message": "This endpoint cannot be accessed with an OAuth application token.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Workspace brand for the signing page

`GET /v1/sign/theme`

The brand of the workspace that sent the document: its name, its colors (`primary_color` is the button background, `secondary_color` the button text, 6-digit hex without `#`) and the address of its logo, or `null` when it has none. The logo address carries no access code: append `signer-access-code` to it, as to every signer call. Available before verification and after the document is deleted, so every screen of the signing page can carry the brand. Uses the signer access code.

**Authentication:** signer access code (`signer-access-code` query or body parameter).

#### Responses

##### 200 — The brand

```json
{
    "status": 200,
    "message": "",
    "data": {
        "account_name": "Account Name",
        "primary_color": "aabbcc",
        "secondary_color": "ffffff",
        "logo": "https://example.com/example-url-1"
    }
}
```

##### 400 — The signer's step has not started yet (sequential signing).

```json
{
    "status": 400,
    "message": "This signer is in a pending step and has not been notified yet.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — The access code is missing or unknown.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Workspace logo for the signing page

`GET /v1/sign/logo`

The logo image of the workspace that sent the document. Available before verification and after the document is deleted. Uses the signer access code.

**Authentication:** signer access code (`signer-access-code` query or body parameter).

#### Responses

##### 200 — The logo image

##### 400 — The signer's step has not started yet (sequential signing).

```json
{
    "status": 400,
    "message": "This signer is in a pending step and has not been notified yet.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — The access code is missing or unknown.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 404 — The workspace has no logo.

```json
{
    "status": 404,
    "message": "Logo does not exist.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Identity document verification status

`GET /v1/signers/identity-verification`

Current state of the signer's identity document verification. Backfills a pending decision from the provider. Uses the signer access code.

**One live session per signer:** `can_start` is true before a provider session exists, and again once that session is Expired -- the capture link lapsed before anything was submitted, so the signer may open a new one. Once a session is Pending, In Review, Approved, Declined or Abandoned it is false. A signer who reaches Declined or Abandoned cannot restart here; the account must start a whole new process (new document, new assignment). With the code of a document of an envelope, this is the signer's one check for the whole envelope, whichever of their codes of it asks.

**In review:** the signer continues -- views, confirms their data and signs -- while the account reviews the result. The document is certificated only after the account approves every signer under review; if it rejects one, the document is cancelled and every signer receives the cancellation notice.

**Authentication:** signer access code (`signer-access-code` query or body parameter).

#### Responses

##### 410 — With a signer access code: the code is closed, because its signer finished (for a document of an envelope, every document of it they are on) more than 30 minutes ago. It still shows the signer's status and asks for the certified copy (`GET /v1/sign`).

```json
{
    "status": 410,
    "message": "This signing link is closed. The signed document can be sent again from the signing page.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 200 — Verification state

```json
{
    "status": 200,
    "message": "",
    "data": {
        "can_start": false,
        "status": "Pending",
        "url": "https://example.com/example-url-17",
        "expires_at": "2026-10-07T21:18:47Z",
        "completed_at": "2026-08-10T20:32:00Z"
    }
}
```

##### 400 — The signer's step has not started yet (sequential signing).

```json
{
    "status": 400,
    "message": "This signer is in a pending step and has not been notified yet.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Start identity document verification

`POST /v1/signers/identity-verification`

Records the signer's biometric-processing consent and opens a provider session. Returns the hosted verification URL to redirect to. Uses the signer access code.

**One live session per signer:** this succeeds when no session exists yet, or when the last one Expired (the capture link lapsed before anything was submitted); the expired session is replaced by a new one. Otherwise -- Pending, In Review, Approved, Declined or Abandoned -- it returns `400`. A resend never destroys or replaces a live provider session, and the account is billed once per signer at assignment creation, never again on a restart. Recovering from a Declined or Abandoned verification means the account must start a whole new process (new document, new assignment). With the code of a document of an envelope, it starts the signer's one check for the whole envelope: one session, whichever of their codes of it is used, billed once with the envelope.

**Authentication:** signer access code (`signer-access-code` query or body parameter).

#### Request Body (required)

Fields (`application/json`):

- `consent` (boolean, required) — Must be true. Explicit consent to biometric processing.

Example:

```json
{
    "consent": true
}
```

#### Responses

##### 410 — With a signer access code: the code is closed, because its signer finished (for a document of an envelope, every document of it they are on) more than 30 minutes ago. It still shows the signer's status and asks for the certified copy (`GET /v1/sign`).

```json
{
    "status": 410,
    "message": "This signing link is closed. The signed document can be sent again from the signing page.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 200 — Session created

```json
{
    "status": 200,
    "message": "",
    "data": {
        "id": "example_id_22",
        "url": "https://example.com/example-url-17",
        "expires_at": "2026-10-07T21:18:47Z"
    }
}
```

##### 400 — Consent missing, this signer already has a verification session that is not Expired (with the code of a document of an envelope, on any of their documents of it) or can no longer verify (with the code of a document of an envelope, also once no document of it, not taken out, awaits their signature), another start of the signer's envelope check is still running (`Identity verification is already being started for this signer. Try again shortly.`), the signer has no full name, or the signer's step has not started yet (sequential signing).

```json
{
    "status": 400,
    "message": "Consent is required to start identity verification.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Get signer's document

`GET /v1/signers/{signerId}/document`

Return the document and the signer's assignment items, scoped to the signer access code. The response adds `current_signer`: this signer, with their `verification_method`, `notification_methods` and `completed` (whether they have already signed). Once the signer is done (signed, or the document was declined, cancelled, expired or failed; for a document of an envelope, with every document of the envelope they are on) for more than 30 minutes, or the workspace was deleted, the code is closed: this returns only `id`, `name`, `status`, `current_signer` and `certified_copy`, with `is_signer_access_closed: true` (and `envelope`, when asked for), and the signer's other endpoints answer `410`. `certified_copy` says whether the signer can ask for the certified copy again (`POST /v1/sign/certified-copy`): `available`, the `notification_method` it goes on and, for WhatsApp, `resends_left`. Unlike `GET /v1/sign`, this answers before a certificate or identity-check signer confirms their data, so their link learns its envelope here.

**Authentication:** signer access code (`signer-access-code` query or body parameter).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `signerId` | path | string | yes | The signer ID. |
| `expand` | query | array | no | `envelope` adds the envelope the code belongs to, its id and name, also once the code is closed and when the code's own document was taken out (the code still reaches the rest); `null` for a link outside an envelope or whose envelope was deleted. Without it the document reads as it always has. |

#### Responses

##### 200 — The document with the signer's items

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "document",
        "id": "example_id_5",
        "account_id": "example_id_6",
        "template_id": null,
        "team_id": null,
        "name": "document.pdf",
        "status": "metadata_ready",
        "artifacts": {
            "original": "https://example.com/example-url-2"
        },
        "is_closed": false,
        "signing_url": "https://example.com/example-url-3",
        "verification_code": "example_secret",
        "verification_url": "https://example.com/example-url-4",
        "decline_reason": null,
        "declined_by": null,
        "tags": [
            {
                "id": "example_id_7",
                "name": "string",
                "color": "ff8800"
            }
        ],
        "assignment": null,
        "pages": [
            {
                "id": "example_id_8",
                "number": 1,
                "height": 2100,
                "width": 1275,
                "download_url": "https://example.com/example-url-5"
            }
        ],
        "envelope_id": null,
        "envelope": null,
        "has_contract": true,
        "created_at": "2026-06-03T03:54:16Z",
        "updated_at": "2026-06-03T03:54:16Z",
        "current_signer": {
            "resource": "signer",
            "id": "example_id_12",
            "full_name": "Example User",
            "email": "user2@example.com",
            "whatsapp_phone_number": "+5500000000000",
            "government_id": "00000000000",
            "has_accepted_terms": false,
            "language": null,
            "verification_method": "Email",
            "notification_methods": [
                "Email"
            ],
            "completed": false
        },
        "is_signer_access_closed": false,
        "require_scroll_to_end": false,
        "certified_copy": {
            "available": false,
            "notification_method": "Email",
            "resends_left": null
        }
    }
}
```

##### 404 — The signer is not the code's, or the document was deleted.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 400 — The signer's step has not started yet (sequential signing).

```json
{
    "status": 400,
    "message": "This signer is in a pending step and has not been notified yet.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### View document to sign

`GET /v1/sign`

Retrieve the document a signer has been invited to sign, using the signer access code. Marks the document as viewed. The assignment carries only this signer's items, and leaves out the other signers, their signing links (`signing_urls`), the copy receivers and the signing `summary`. The response adds `current_signer`: this signer, with their `verification_method`, `notification_methods` and `completed` (whether they have already signed). Returns 409 `DocumentNotReady` while the document is still being prepared (retry with backoff), and 409 `DocumentClosed` once it was declined, cancelled, expired or failed, until the code closes (don't retry). Once the signer is done (signed, or the document was declined, cancelled, expired or failed; for a document of an envelope, with every document of the envelope they are on) for more than 30 minutes, or the workspace was deleted, the code is closed: this returns only `id`, `name`, `status`, `current_signer` and `certified_copy`, with `is_signer_access_closed: true` (and `envelope`, when asked for), and the signer's other endpoints answer `410`. `certified_copy` says whether the signer can ask for the certified copy again (`POST /v1/sign/certified-copy`): `available`, the `notification_method` it goes on and, for WhatsApp, `resends_left`.

**Signers whose verification method is `DigitalCertificate`** must have confirmed their data *and* accepted the terms before this returns the document; otherwise it is `400`. Both are satisfied in one call to `PUT /v1/documents/{documentId}/signers/confirm-data` with `has_accepted_terms: true`, so send that before this endpoint — the `has_accepted_terms` query parameter here is too late to open the gate. `PUT /v1/signers/accept-terms` also works and is never gated.

**Authentication:** signer access code (`signer-access-code` query or body parameter).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `has_accepted_terms` | query | boolean | no | Set true to record terms acceptance. |
| `expand` | query | array | no | `envelope` adds the envelope the code belongs to, its id and name, also once the code is closed and when the code's own document was taken out (the code still reaches the rest); `null` for a link outside an envelope or whose envelope was deleted. `require_scroll_to_end` adds whether the document was sent asking the signer to scroll it to its end before signing (not once the code is closed). Without them the document reads as it always has. |
| `document_id` | query | string | no | With the code of a document of an envelope: another document of that envelope the signer is on, to open in place of the code's own; the code's e-mail or WhatsApp verification is carried there, once. A value that is no document id (a list, or empty) answers `400`. Ignored with any other code. |

#### Responses

##### 200 — The document with the signer's assignment

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "document",
        "id": "example_id_5",
        "account_id": "example_id_6",
        "template_id": null,
        "team_id": null,
        "name": "document.pdf",
        "status": "metadata_ready",
        "artifacts": {
            "original": "https://example.com/example-url-2"
        },
        "is_closed": false,
        "signing_url": "https://example.com/example-url-3",
        "verification_code": "example_secret",
        "verification_url": "https://example.com/example-url-4",
        "decline_reason": null,
        "declined_by": null,
        "tags": [
            {
                "id": "example_id_7",
                "name": "string",
                "color": "ff8800"
            }
        ],
        "assignment": null,
        "pages": [
            {
                "id": "example_id_8",
                "number": 1,
                "height": 2100,
                "width": 1275,
                "download_url": "https://example.com/example-url-5"
            }
        ],
        "envelope_id": null,
        "envelope": null,
        "has_contract": true,
        "created_at": "2026-06-03T03:54:16Z",
        "updated_at": "2026-06-03T03:54:16Z",
        "current_signer": {
            "resource": "signer",
            "id": "example_id_12",
            "full_name": "Example User",
            "email": "user2@example.com",
            "whatsapp_phone_number": "+5500000000000",
            "government_id": "00000000000",
            "has_accepted_terms": false,
            "language": null,
            "verification_method": "Email",
            "notification_methods": [
                "Email"
            ],
            "completed": false
        },
        "is_signer_access_closed": false,
        "require_scroll_to_end": false,
        "certified_copy": {
            "available": false,
            "notification_method": "Email",
            "resends_left": null
        }
    }
}
```

##### 400 — A digital-certificate signer has not yet confirmed their data (`SignerDataUnconfirmed`) or accepted the terms (`TermsNotAccepted`), the signer's code or identity check is not done yet (`EmailVerificationRequired`, `WhatsappVerificationRequired`, `IdentityVerificationRequired`), the signer's step has not started yet (sequential signing), or, with the code of a document of an envelope, `document_id` is no document id.

```json
{
    "status": 400,
    "message": "Signer data must be confirmed before viewing the document.",
    "data": null,
    "code": "SignerDataUnconfirmed",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — `document_id` names a document outside the code's envelope, or one the signer is not on; or the workspace deleted the document while the code is still open.

```json
{
    "status": 404,
    "message": "The requested document has been deleted.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 409 — `DocumentNotReady`: the document is still being prepared, retry with backoff. `DocumentClosed`: it closed (declined, cancelled, expired or failed) and won't open again, don't retry; the message names its status.

```json
{
    "status": 409,
    "message": "The document is not ready to be viewed yet.",
    "data": null,
    "code": "DocumentNotReady",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Sign assignment items

`POST /v1/documents/{documentId}/assignments/{assignmentId}`

Sign a document with input fields (collect method): submit the signer's item values, completing their items. An item left out is filled when it can be: a read-only field (the signature date) takes its own value and an optional one stays empty; one the signer must give is refused. Signing again after the signer has signed changes nothing and returns `200` with the current assignment, even once that signature closed the document. For **virtual** assignments the signer must first confirm their data via `PUT /v1/documents/{documentId}/signers/confirm-data`, otherwise this returns `400` (Signer data must be confirmed before signing). On a `collect` assignment the signer must have both a `signature` and an `initial` image stored (`POST /v1/signature`), even when the document has no `initial` field; otherwise this returns `400`. Signers whose verification method is `DigitalCertificate` cannot use this endpoint — their signature must be produced through `POST /v1/signers/certificate/start` + `/complete`, and this returns `400`. The request body is a JSON array of item entries; on a `virtual` assignment it is ignored, so send an empty array. Uses the signer access code. With the code of a document of an envelope, it acts on the signer's request on the document the route names, if that document is in the same envelope, carrying the code's e-mail or WhatsApp verification there.

**Authentication:** signer access code (`signer-access-code` query or body parameter).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `documentId` | path | string | yes | Document ID. |
| `assignmentId` | path | string | yes | The assignment ID. |
| `scrolled_to_end` | query | boolean | no | `true`, `1` or `yes`, in any letter case: the signing page states, with the signature, that the signer scrolled the document to its end; any other value is no statement. A document sent with `require_scroll_to_end` (**Create assignment**) is signed only with it: without it the signature answers `400` with code `ScrollToEndRequired` and nothing is signed. On such a document, its time is kept on the signer's request and the signer's row of the certificate page reads "O signatário declarou ter percorrido o documento até o fim"; on any other it is ignored. It is the page's statement, not a proof: any client can send it. |

#### Request Body (required)

Example:

```json
[
    {
        "itemId": "example_id_29",
        "fieldId": "example_id_22",
        "pageId": "example_id_21",
        "value": "Signed by Sonny Bayer"
    }
]
```

#### Responses

##### 410 — With a signer access code: the code is closed, because its signer finished (for a document of an envelope, every document of it they are on) more than 30 minutes ago. It still shows the signer's status and asks for the certified copy (`GET /v1/sign`).

```json
{
    "status": 410,
    "message": "This signing link is closed. The signed document can be sent again from the signing page.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 200 — Signing result: the assignment as the signer reads it in their list of documents, with no `signing_urls`, only their own `items`, and the other parties' contact details and ID number null.

```json
{
    "status": 200,
    "message": "",
    "data": {}
}
```

##### 400 — Signer data must be confirmed before signing (virtual assignments; `SignerDataUnconfirmed`), the signer's code was not verified (`EmailVerificationRequired`, `WhatsappVerificationRequired`, `IdentityVerificationRequired`), a digital-certificate signer has not accepted the terms (`TermsNotAccepted`), the signer has no stored `signature` or `initial` image (collect assignments; `SignatureMissing`, `InitialsMissing`), the signer must sign with a digital certificate through the digital certificate endpoints (`DigitalCertificateRequired`), an entry names a page, field or item that is not one of this signer's, an entry's `value` its field refuses (the message says why), the entries leave out a field the signer must give (named in the message), the document was sent with `require_scroll_to_end` and the request has no `scrolled_to_end=true` (`ScrollToEndRequired`), or the signer's step has not started yet (sequential signing). Nothing is signed when an entry is refused.

```json
{
    "status": 400,
    "message": "Signer data confirmation is required.",
    "data": null,
    "code": "SignerDataUnconfirmed",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The assignment is not the one of the signer's request: the access code's own or, with the code of a document of an envelope, the one on the document the route names; or the route names a document outside the code's envelope, or one the signer is not on.

```json
{
    "status": 404,
    "message": "Assignment not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 409 — `DocumentNotReady`: the document can't be signed now: still being prepared (retry with backoff), held for an identity review, or being certificated. `DocumentClosed`: it closed (declined, cancelled, expired or failed, or certificated) and won't open again, don't retry; the message names its status.

```json
{
    "status": 409,
    "message": "The document is not ready to be signed yet.",
    "data": null,
    "code": "DocumentNotReady",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Reject (decline) assignment

`PUT /v1/documents/{documentId}/assignments/{assignmentId}/reject`

The signer declines to sign the document, giving a reason. Uses the signer access code. With the code of a document of an envelope, it acts on the signer's request on the document the route names, if that document is in the same envelope, carrying the code's e-mail or WhatsApp verification there.

**Authentication:** signer access code (`signer-access-code` query or body parameter).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `documentId` | path | string | yes | Document ID. |
| `assignmentId` | path | string | yes | The assignment ID. |

#### Request Body (required)

Fields (`application/json`):

- `decline_reason` (string, required) — Descriptive reason for declining. Up to 2000 characters; longer values return 400.

Example:

```json
{
    "decline_reason": "I do not agree with clause 2."
}
```

#### Responses

##### 410 — With a signer access code: the code is closed, because its signer finished (for a document of an envelope, every document of it they are on) more than 30 minutes ago. It still shows the signer's status and asks for the certified copy (`GET /v1/sign`).

```json
{
    "status": 410,
    "message": "This signing link is closed. The signed document can be sent again from the signing page.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 200 — Assignment declined

```json
{
    "status": 200,
    "message": "",
    "data": []
}
```

##### 400 — `decline_reason` is missing or longer than 2000 characters, the assignment or the document is no longer pending, the signer's code or identity check is not done yet (`EmailVerificationRequired`, `WhatsappVerificationRequired`, `IdentityVerificationRequired`), a digital-certificate signer has not confirmed their data (`SignerDataUnconfirmed`) or accepted the terms (`TermsNotAccepted`), or the signer's step has not started yet (sequential signing).

```json
{
    "status": 400,
    "message": "The attribute decline_reason is required.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The assignment is not the one of the signer's request: the access code's own or, with the code of a document of an envelope, the one on the document the route names; or the route names a document outside the code's envelope, or one the signer is not on.

```json
{
    "status": 404,
    "message": "Assignment not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Sign multiple documents

`PUT /v1/signers/documents/sign-multiple`

Sign several documents in one request, for a signer with multiple pending documents. Each document must be prepared for the **virtual** signature method. A listed document the signer already signed is left as it is. `scrolled_to_end=true` states it for every listed document. Uses the signer access code.

**Authentication:** signer access code (`signer-access-code` query or body parameter).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `scrolled_to_end` | query | boolean | no | `true`, `1` or `yes`, in any letter case: the signing page states, with the signature, that the signer scrolled the document to its end; any other value is no statement. A document sent with `require_scroll_to_end` (**Create assignment**) is signed only with it: without it the signature answers `400` with code `ScrollToEndRequired` and nothing is signed. On such a document, its time is kept on the signer's request and the signer's row of the certificate page reads "O signatário declarou ter percorrido o documento até o fim"; on any other it is ignored. It is the page's statement, not a proof: any client can send it. |

#### Request Body (required)

Fields (`application/json`):

- `document_ids` (array, required) — IDs of the documents to sign.

Example:

```json
{
    "document_ids": [
        "example_id_49",
        "example_id_50"
    ]
}
```

#### Responses

##### 410 — With a signer access code: the code is closed, because its signer finished (for a document of an envelope, every document of it they are on) more than 30 minutes ago. It still shows the signer's status and asks for the certified copy (`GET /v1/sign`).

```json
{
    "status": 410,
    "message": "This signing link is closed. The signed document can be sent again from the signing page.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 200 — Signing result

```json
{
    "status": 200,
    "message": "",
    "data": []
}
```

##### 400 — A listed document is not a virtual document of this signer, is not pending signature, waits for an earlier signing step, or, for the code of a document of an envelope, is not part of that envelope; the signer must first confirm their data (`SignerDataUnconfirmed`); the signer's code or identity check is not done yet (`EmailVerificationRequired`, `WhatsappVerificationRequired`, `IdentityVerificationRequired`); a digital-certificate signer has not accepted the terms (`TermsNotAccepted`); the signer signs with a digital certificate (`DigitalCertificateRequired`); or a listed document was sent with `require_scroll_to_end` and the request has no `scrolled_to_end=true` (`ScrollToEndRequired`, checked for every listed document before any is signed; the message names it and says to sign it from its own link, and one the signer already signed is left as it is). Nothing is signed.

```json
{
    "status": 400,
    "message": "The document doc1 is not pending signature.",
    "data": null,
    "code": "SignerDataUnconfirmed",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — A listed document ID does not exist in the workspace. The message names the unknown IDs.

```json
{
    "status": 404,
    "message": "Documents not found: doc1, doc2.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Decline multiple documents

`PUT /v1/signers/documents/decline-multiple`

Decline several documents in one request. Uses the signer access code.

**Authentication:** signer access code (`signer-access-code` query or body parameter).

#### Request Body (required)

Fields (`application/json`):

- `document_ids` (array, required) — IDs of the documents to decline.
- `decline_reason` (string, required) — Reason for declining. Up to 2000 characters; longer values return 400.

Example:

```json
{
    "document_ids": [
        "example_id_49",
        "example_id_50"
    ],
    "decline_reason": "Unfavorable terms."
}
```

#### Responses

##### 410 — With a signer access code: the code is closed, because its signer finished (for a document of an envelope, every document of it they are on) more than 30 minutes ago. It still shows the signer's status and asks for the certified copy (`GET /v1/sign`).

```json
{
    "status": 410,
    "message": "This signing link is closed. The signed document can be sent again from the signing page.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 200 — Decline result

```json
{
    "status": 200,
    "message": "",
    "data": []
}
```

##### 400 — A listed document is not this signer's, is not pending signature, waits for an earlier signing step, or, for the code of a document of an envelope, is not part of that envelope; or the signer's code or identity check is not done yet (`EmailVerificationRequired`, `WhatsappVerificationRequired`, `IdentityVerificationRequired`), a digital-certificate signer has not confirmed their data (`SignerDataUnconfirmed`) or accepted the terms (`TermsNotAccepted`). Nothing is declined.

```json
{
    "status": 400,
    "message": "Signer is not associated to document doc1.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — A listed document ID does not exist in the workspace. The message names the unknown IDs.

```json
{
    "status": 404,
    "message": "Documents not found: doc1, doc2.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Verify signer code (OTP)

`POST /v1/verify`

Submit the verification code (OTP) sent to the signer to unlock the signing flow. Uses the signer access code. 5 wrong codes within 15 minutes of the first one lock the request until those 15 minutes end: every attempt, the right code included, returns `429`. A right code clears the count. With the code of a document of an envelope, the code of the signer's envelope invitation is accepted too, and wrong codes on any of their documents of the envelope count together.

**Authentication:** signer access code (`signer-access-code` query or body parameter).

#### Request Body (required)

Fields (`application/json`):

- `verification-code` (string, required)

Example:

```json
{
    "verification-code": "example_secret"
}
```

#### Responses

##### 410 — With a signer access code: the code is closed, because its signer finished (for a document of an envelope, every document of it they are on) more than 30 minutes ago. It still shows the signer's status and asks for the certified copy (`GET /v1/sign`).

```json
{
    "status": 410,
    "message": "This signing link is closed. The signed document can be sent again from the signing page.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 200 — Code verified. `data` is an empty list.

```json
{
    "status": 200,
    "message": "",
    "data": []
}
```

##### 400 — The code is wrong, or the signer's step has not started yet (sequential signing).

```json
{
    "status": 400,
    "message": "Invalid verification code.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 429 — Too many wrong codes. Try again once 15 minutes have passed since the first one.

```json
{
    "status": 429,
    "message": "Too many invalid verification codes. Try again later.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Confirm signer data

`PUT /v1/documents/{documentId}/signers/confirm-data`

The signer confirms or updates their data before signing. Only `email`, `whatsapp_phone_number` and `has_accepted_terms` are read; other keys are ignored. Uses the signer access code. With the code of a document of an envelope, it acts on the signer's request on the document the route names, if that document is in the same envelope, carrying the code's e-mail or WhatsApp verification there. The code's own document, taken out of its envelope, takes the confirmation too while a document of the envelope still awaits signatures: it signs nothing (that document stays cancelled) and opens the reads a certificate or identity-check signer's method gates, so the signer reaches the documents left.

**Authentication:** signer access code (`signer-access-code` query or body parameter).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `documentId` | path | string | yes | Document ID. |

#### Request Body (required)

Fields (`application/json`):

- `email` (string) — Required when the signer is verified or notified by e-mail. Saved when the signer has none; otherwise it must be theirs.
- `whatsapp_phone_number` (string) — Required when the signer is verified or notified by WhatsApp. Saved when the signer has none; otherwise it must be theirs.
- `has_accepted_terms` (boolean) — `true` also records that the signer accepted the terms of use.

Example:

```json
{
    "email": "user12@example.com",
    "whatsapp_phone_number": "+5500000000000",
    "has_accepted_terms": true
}
```

#### Responses

##### 410 — With a signer access code: the code is closed, because its signer finished (for a document of an envelope, every document of it they are on) more than 30 minutes ago. It still shows the signer's status and asks for the certified copy (`GET /v1/sign`).

```json
{
    "status": 410,
    "message": "This signing link is closed. The signed document can be sent again from the signing page.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The route names a document the code doesn't reach: outside the code's envelope, or one the signer is not on.

```json
{
    "status": 404,
    "message": "Document not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 200 — Data confirmed. `data` is an empty list.

```json
{
    "status": 200,
    "message": "",
    "data": []
}
```

##### 400 — An e-mail or WhatsApp number the signer's methods need is missing, invalid or not theirs, or the signer's step has not started yet (sequential signing). A newly supplied undeliverable e-mail returns code `InvalidEmail`.

```json
{
    "status": 400,
    "message": "The provided email does not match the signer's email.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Accept terms (signer)

`PUT /v1/signers/accept-terms`

Record that the signer accepted the terms of use. Uses the signer access code.

**Authentication:** signer access code (`signer-access-code` query or body parameter).

#### Responses

##### 410 — With a signer access code: the code is closed, because its signer finished (for a document of an envelope, every document of it they are on) more than 30 minutes ago. It still shows the signer's status and asks for the certified copy (`GET /v1/sign`).

```json
{
    "status": 410,
    "message": "This signing link is closed. The signed document can be sent again from the signing page.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 200 — Terms accepted

```json
{
    "status": 200,
    "message": "",
    "data": {
        "full_name": "Example User",
        "email": "user2@example.com",
        "has_accepted_terms": true
    }
}
```

##### 400 — The signer's code or identity check is not done yet (`EmailVerificationRequired`, `WhatsappVerificationRequired`, `IdentityVerificationRequired`), a digital-certificate signer has not confirmed their data (`SignerDataUnconfirmed`), or the signer's step has not started yet (sequential signing).

```json
{
    "status": 400,
    "message": "Email verification is required.",
    "data": null,
    "code": "SignerDataUnconfirmed",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Choose the signer's language

`PUT /v1/signers/language`

Save the language the signer reads the signing page and their messages in. It stays on the signer, so their later signature requests in the same workspace use it too. Uses the signer access code. Available before verification, so the signer can choose it on the first screen.

**Authentication:** signer access code (`signer-access-code` query or body parameter).

#### Request Body (required)

Fields (`application/json`):

- `language` (string, required) — Regional variants are accepted (`en-US` is saved as `en`).

Example:

```json
{
    "language": "en"
}
```

#### Responses

##### 410 — With a signer access code: the code is closed, because its signer finished (for a document of an envelope, every document of it they are on) more than 30 minutes ago. It still shows the signer's status and asks for the certified copy (`GET /v1/sign`).

```json
{
    "status": 410,
    "message": "This signing link is closed. The signed document can be sent again from the signing page.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 200 — The saved language

```json
{
    "status": 200,
    "message": "",
    "data": {
        "language": "en"
    }
}
```

##### 400 — One or more fields failed validation.

```json
{
    "status": 400,
    "message": "One or more fields failed validation.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Stop automatic reminders (signer)

`PUT /v1/signers/stop-reminders`

The signer stops the automatic reminders of their request (Create assignment's `reminder`): for a document of an envelope, those of the whole envelope. Manual reminders and the notice before the deadline still go out. Uses the signer access code, the one in the reminder's link, and needs no verification code first. Calling it again changes nothing.

**Authentication:** signer access code (`signer-access-code` query or body parameter).

#### Responses

##### 410 — With a signer access code: the code is closed, because its signer finished (for a document of an envelope, every document of it they are on) more than 30 minutes ago. It still shows the signer's status and asks for the certified copy (`GET /v1/sign`).

```json
{
    "status": 410,
    "message": "This signing link is closed. The signed document can be sent again from the signing page.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 200 — Automatic reminders stopped. `data` is an empty list.

```json
{
    "status": 200,
    "message": "",
    "data": []
}
```

##### 400 — The signer's step has not started yet (sequential signing), or a user's token or key was sent without an access code.

```json
{
    "status": 400,
    "message": "Bad request.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — No access code nor other credential was sent, or no request has this access code.

```json
{
    "status": 401,
    "message": "Bad request.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Upload signature image

`POST /v1/signature`

Upload the signer's signature (or initials) image as the raw request body, a PNG or JPEG file. Uses the signer access code. The image is stored on the signer, one per `type`, and serves all of their documents: an upload replaces the previous image of its type for what is signed next. A signature keeps the images stored when it is completed, and its document is stamped with those, so a later upload does not change documents already signed (signatures completed before this behaviour use the image stored when their document is certificated). An image larger than 1000 px on a side is scaled down to fit; transparency is kept.

**Authentication:** signer access code (`signer-access-code` query or body parameter).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `type` | query | string | no | Image type, e.g. `signature` or `initial`. |
| `reuse` | query | boolean | no | Whether the signer opted to reuse this signature in future processes. When set, updates the signer's `is_signature_reusable` flag; when omitted, the flag is left unchanged. |

#### Request Body (required)

Example:

```json
"string"
```

#### Responses

##### 410 — With a signer access code: the code is closed, because its signer finished (for a document of an envelope, every document of it they are on) more than 30 minutes ago. It still shows the signer's status and asks for the certified copy (`GET /v1/sign`).

```json
{
    "status": 410,
    "message": "This signing link is closed. The signed document can be sent again from the signing page.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 200 — Signature stored. `data` is an empty list.

```json
{
    "status": 200,
    "message": "",
    "data": []
}
```

##### 400 — The image is not a PNG or JPEG file (`code` `SignatureImageInvalid`), or it is blank (`SignatureImageBlank`); the signer's code or identity check is not done yet (`EmailVerificationRequired`, `WhatsappVerificationRequired`, `IdentityVerificationRequired`), a digital-certificate signer has not confirmed their data (`SignerDataUnconfirmed`) or accepted the terms (`TermsNotAccepted`); or the signer's step has not started yet (sequential signing).

```json
{
    "status": 400,
    "message": "The signature image must be a PNG or JPEG file.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Download signature image

`GET /v1/signature/{signatureType}`

Download the signer's stored signature/initials image. Uses the signer access code.

**Authentication:** signer access code (`signer-access-code` query or body parameter).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `signatureType` | path | string | yes | Image type (e.g. `signature`, `initial`). |

#### Responses

##### 410 — With a signer access code: the code is closed, because its signer finished (for a document of an envelope, every document of it they are on) more than 30 minutes ago. It still shows the signer's status and asks for the certified copy (`GET /v1/sign`).

```json
{
    "status": 410,
    "message": "This signing link is closed. The signed document can be sent again from the signing page.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 200 — The signature image

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 400 — The signer's step has not started yet (sequential signing), or the signer's code or identity check is not done yet (`EmailVerificationRequired`, `WhatsappVerificationRequired`, `IdentityVerificationRequired`), a digital-certificate signer has not confirmed their data (`SignerDataUnconfirmed`) or accepted the terms (`TermsNotAccepted`).

```json
{
    "status": 400,
    "message": "This signer is in a pending step and has not been notified yet.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### List signer's documents

`GET /v1/signers/{signerId}/documents`

List the documents a signer is party to. Accepts either the signer access code or the account's own credentials (API key or bearer token) — with account credentials, the signer must belong to that account's workspace. With the signer access code, `signerId` must be the code's own signer (otherwise `403`), only documents whose signing step has been reached are listed (for the code of a document of an envelope, only that envelope's documents), and each assignment leaves out `signing_urls`, has only the signer's own `items`, and gives every other signer and copy receiver, in `signers`, `copy_receivers` and `summary.signers`, with `email`, `whatsapp_phone_number` and `government_id` null, `notification_history` empty, and `identity_verification_status` null where present.

**Authentication:** signer access code (`signer-access-code` query or body parameter) or Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `signerId` | path | string | yes | The signer ID. |
| `envelope_id` | query | string | no | Only the members of this envelope. Anything but text answers `400`. |
| `page` | query | integer | no | Page number. |
| `per-page` | query | integer | no | Records per page: 20 by default, at most 50; a larger value answers 50 a page. |

#### Responses

##### 410 — With a signer access code: the code is closed, because its signer finished (for a document of an envelope, every document of it they are on) more than 30 minutes ago. It still shows the signer's status and asks for the certified copy (`GET /v1/sign`).

```json
{
    "status": 410,
    "message": "This signing link is closed. The signed document can be sent again from the signing page.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 200 — The signer's documents

```json
{
    "status": 200,
    "message": "",
    "data": [
        {
            "resource": "document",
            "id": "example_id_5",
            "account_id": "example_id_6",
            "template_id": null,
            "team_id": null,
            "name": "document.pdf",
            "status": "metadata_ready",
            "artifacts": {
                "original": "https://example.com/example-url-2"
            },
            "is_closed": false,
            "signing_url": "https://example.com/example-url-3",
            "verification_code": "example_secret",
            "verification_url": "https://example.com/example-url-4",
            "decline_reason": null,
            "declined_by": null,
            "tags": [
                {
                    "id": "example_id_7",
                    "name": "string",
                    "color": "ff8800"
                }
            ],
            "assignment": null,
            "pages": [
                {
                    "id": "example_id_8",
                    "number": 1,
                    "height": 2100,
                    "width": 1275,
                    "download_url": "https://example.com/example-url-5"
                }
            ],
            "envelope_id": null,
            "envelope": null,
            "has_contract": true,
            "created_at": "2026-06-03T03:54:16Z",
            "updated_at": "2026-06-03T03:54:16Z"
        }
    ]
}
```

##### 403 — The access code belongs to another signer; or, with a user's token or key, a role, a membership or an OAuth scope refuses it.

```json
{
    "status": 403,
    "message": "The access code does not belong to this signer.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The signer is not in the caller's workspace.

```json
{
    "status": 404,
    "message": "Signer not found",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 400 — With a signer access code, the signer's step has not started yet (sequential signing), the signer's code or identity check is not done yet (`EmailVerificationRequired`, `WhatsappVerificationRequired`, `IdentityVerificationRequired`), or a digital-certificate signer has not yet confirmed their data (`SignerDataUnconfirmed`) or accepted the terms (`TermsNotAccepted`); or `envelope_id` is not text, an entry of `errors`.

```json
{
    "status": 400,
    "message": "This signer is in a pending step and has not been notified yet."
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Search signer's documents

`GET /v1/signers/{signerId}/documents/search`

Search the documents a signer is party to (compact representation). Accepts either the signer access code or the account's own credentials (API key or bearer token) — with account credentials, the signer must belong to that account's workspace. With the signer access code, `signerId` must be the code's own signer (otherwise `403`), only documents whose signing step has been reached are listed (for the code of a document of an envelope, only that envelope's documents), and each assignment leaves out `signing_urls`.

**Authentication:** signer access code (`signer-access-code` query or body parameter) or Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `signerId` | path | string | yes | The signer ID. |
| `envelope_id` | query | string | no | Only the members of this envelope. Anything but text answers `400`. |
| `search` | query | string | no | Search term. |

#### Responses

##### 410 — With a signer access code: the code is closed, because its signer finished (for a document of an envelope, every document of it they are on) more than 30 minutes ago. It still shows the signer's status and asks for the certified copy (`GET /v1/sign`).

```json
{
    "status": 410,
    "message": "This signing link is closed. The signed document can be sent again from the signing page.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 200 — Matching documents

```json
{
    "status": 200,
    "message": "",
    "data": [
        {
            "resource": "document",
            "id": "example_id_5",
            "account_id": "example_id_6",
            "template_id": null,
            "team_id": null,
            "name": "document.pdf",
            "status": "metadata_ready",
            "artifacts": {
                "original": "https://example.com/example-url-2"
            },
            "is_closed": false,
            "signing_url": "https://example.com/example-url-3",
            "verification_code": "example_secret",
            "verification_url": "https://example.com/example-url-4",
            "decline_reason": null,
            "declined_by": null,
            "tags": [
                {
                    "id": "example_id_7",
                    "name": "string",
                    "color": "ff8800"
                }
            ],
            "assignment": null,
            "pages": [
                {
                    "id": "example_id_8",
                    "number": 1,
                    "height": 2100,
                    "width": 1275,
                    "download_url": "https://example.com/example-url-5"
                }
            ],
            "envelope_id": null,
            "envelope": null,
            "has_contract": true,
            "created_at": "2026-06-03T03:54:16Z",
            "updated_at": "2026-06-03T03:54:16Z"
        }
    ]
}
```

##### 403 — The access code belongs to another signer; or, with a user's token or key, a role, a membership or an OAuth scope refuses it.

```json
{
    "status": 403,
    "message": "The access code does not belong to this signer.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The signer is not in the caller's workspace.

```json
{
    "status": 404,
    "message": "Signer not found",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 400 — With a signer access code, the signer's step has not started yet (sequential signing), the signer's code or identity check is not done yet (`EmailVerificationRequired`, `WhatsappVerificationRequired`, `IdentityVerificationRequired`), or a digital-certificate signer has not yet confirmed their data (`SignerDataUnconfirmed`) or accepted the terms (`TermsNotAccepted`); or `envelope_id` is not text, an entry of `errors`.

```json
{
    "status": 400,
    "message": "This signer is in a pending step and has not been notified yet."
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Download the document to sign

`GET /v1/signers/{signerId}/documents/{documentId}/download/{artifactName}`

The original of a document the signer still has to sign, with their access code (`signer-access-code`). Only `original` is available (`403` otherwise): the certified copy is sent to the signer by e-mail or WhatsApp. A request without an access code, such as a link from an older completion e-mail, is redirected (`302`) to the expired-link page, with a `?token=` the page can ask for the certified copy with when the signer and document match a completed signature request.

**Authentication:** signer access code (`signer-access-code` query or body parameter).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `signerId` | path | string | yes | The signer ID. |
| `documentId` | path | string | yes | Document ID. |
| `artifactName` | path | string | yes | Artifact type. Only `original`. |

#### Responses

##### 200 — The artifact binary

##### 302 — No access code: redirected to the expired-link page.

##### 403 — An artifact other than `original`.

```json
{
    "status": 403,
    "message": "The signed document is sent to the signer by e-mail or WhatsApp.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The signer or the document is not the code's, or the code doesn't reach the document.

```json
{
    "status": 404,
    "message": "Document not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 410 — The signer finished (for a document of an envelope, every document of it they are on) more than 30 minutes ago; the code no longer opens the document.

```json
{
    "status": 410,
    "message": "This signing link is closed. The signed document can be sent again from the signing page.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 400 — The signer's step has not started yet (sequential signing).

```json
{
    "status": 400,
    "message": "This signer is in a pending step and has not been notified yet.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Send the certified copy again

`POST /v1/sign/certified-copy`

Sends the signer their certified document again, with a download link valid for 30 minutes. It goes on the channel of the signature request (e-mail when the request used e-mail, otherwise WhatsApp) and only to the e-mail or number the signing messages went to, never to a changed signer record. Works with the signer's access code after they signed, including once the code is closed and after the workspace is deleted. E-mail: once every 2 minutes and 10 times in 24 hours. WhatsApp: once per signature request; after that the signer must ask the sender. `certified_copy` on `GET /v1/sign` says whether it is available.

**Authentication:** signer access code (`signer-access-code` query or body parameter).

#### Request Body

Fields (`application/json`):

- `document_id` (string) — With the code of a document of an envelope: another document of that envelope the signer is on, whose certified copy to send, in place of the code's own. A value that is no document id (a list, or empty) answers `400`. Ignored with any other code.

Example:

```json
{
    "document_id": "example_id_5"
}
```

#### Responses

##### 200 — Sent

```json
{
    "status": 200,
    "message": "",
    "data": {
        "available": true,
        "notification_method": "Email",
        "resends_left": null,
        "sent_to": "j***@example.com"
    }
}
```

##### 404 — `document_id` names a document outside the code's envelope, or one the signer is not on.

```json
{
    "status": 404,
    "message": "Document not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 409 — The signer has not signed, the document is not certified yet, or the request has no e-mail or WhatsApp to send to (ask the sender).

```json
{
    "status": 409,
    "message": "The signed document is not ready yet.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 429 — E-mail: asked again within 2 minutes or more than 10 times in 24 hours. WhatsApp: already re-sent once (ask the sender).

```json
{
    "status": 429,
    "message": "The signed document was just sent. Wait a couple of minutes before asking again.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — The message could not be sent; nothing was used up, so it can be asked again.

```json
{
    "status": 500,
    "message": "The message could not be sent.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 400 — The signer's step has not started yet (sequential signing), the signer's code or identity check is not done yet (`EmailVerificationRequired`, `WhatsappVerificationRequired`, `IdentityVerificationRequired`), a digital-certificate signer has not confirmed their data (`SignerDataUnconfirmed`) or accepted the terms (`TermsNotAccepted`), or, with the code of a document of an envelope, `document_id` is no document id.

```json
{
    "status": 400,
    "message": "Bad request.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

### Download the certified copy from a sent link

`GET /v1/signers/downloads/{token}`

The link in the completion and re-send messages. Valid 7 days in the completion message and 30 minutes when re-sent. Add `/pades` for the PAdES version on documents that have one. An expired or unknown link is redirected (`302`) to the expired-link page; for a known link the redirect carries `?token=`, with which the page can ask for a new one (`POST /v1/signers/downloads/{token}/resend`).

**Authentication:** none (public endpoint).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `token` | path | string | yes | The link token: 64 lowercase hexadecimal characters. |

#### Responses

##### 200 — The certified PDF

##### 302 — Expired or unknown link, or a document not certified yet: redirected to the expired-link page.

##### 404 — The certified PDF is not in storage, or an `artifactName` query parameter names another artifact than `certificated` or `pades` (`Artifact is not available.`): the link gives only the certified copy.

```json
{
    "status": 404,
    "data": null,
    "message": "Artifact 'certificated' does not exist."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Download the PAdES version from a sent link

`GET /v1/signers/downloads/{token}/pades`

The PAdES version of the document behind a completion or re-send link, on documents that have one. The link is valid as for **Download the certified copy from a sent link**, and an expired or unknown one is redirected the same way.

**Authentication:** none (public endpoint).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `token` | path | string | yes | The link token: 64 lowercase hexadecimal characters. |

#### Responses

##### 200 — The PAdES PDF

##### 302 — Expired or unknown link, or a document not certified yet: redirected to the expired-link page.

##### 404 — The document has no PAdES version.

```json
{
    "status": 404,
    "data": null,
    "message": "Artifact 'pades' does not exist."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Send the certified copy again from an expired link

`POST /v1/signers/downloads/{token}/resend`

Used by the page an expired download link leads to. Works with the link's token even after it expired, and on the same terms as `POST /v1/sign/certified-copy`: the request's channel, only the e-mail or number of the signing, the same limits. Copy receivers' links have no signature request (`409`).

**Authentication:** none (public endpoint).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `token` | path | string | yes | The link token. |

#### Responses

##### 200 — Sent

```json
{
    "status": 200,
    "message": "",
    "data": {
        "available": true,
        "notification_method": "Email",
        "resends_left": null,
        "sent_to": "j***@example.com"
    }
}
```

##### 404 — Unknown link.

##### 409 — Nothing can be sent from here (copy receiver, no recorded contact, or the document is not certified): ask the sender.

##### 429 — E-mail: asked again within 2 minutes or more than 10 times in 24 hours. WhatsApp: already re-sent once.

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

## Signers

### List signers

`GET /v1/accounts/{accountId}/signers`

List the signers of a workspace.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:read`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `search` | query | string | no | Filter by full_name or email. |
| `page` | query | integer | no | Page number. |
| `per-page` | query | integer | no | Records per page: 20 by default, at most 50; a larger value answers 50 a page. |

#### Responses

##### 200 — A page of signers

```json
{
    "status": 200,
    "message": "",
    "data": [
        {
            "resource": "signer",
            "id": "example_id_12",
            "full_name": "Example User",
            "email": "user2@example.com",
            "whatsapp_phone_number": "+5500000000000",
            "government_id": "00000000000",
            "has_accepted_terms": false,
            "language": null
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Create signer

`POST /v1/accounts/{accountId}/signers`

Create a signer in the workspace. An undeliverable e-mail returns `400` with code `InvalidEmail`.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |

#### Request Body (required)

Fields (`application/json`):

- `full_name` (string, required)
- `email` (string)
- `whatsapp_phone_number` (string) — E.164; normalized on save. A number written with `+` is read with the country code it names first, and as Brazilian if it isn't valid there; one without `+` is read as a Brazilian area code and number first.
- `government_id` (string) — Signer's CPF (11 digits) or CNPJ (14 characters; may be alphanumeric). Formatting is accepted and the value is normalized on save. Required before the signer can use a verification method that identifies them by CPF.

Example:

```json
{
    "full_name": "Example User",
    "email": "user2@example.com",
    "whatsapp_phone_number": "+5500000000000",
    "government_id": "00000000000"
}
```

#### Responses

##### 200 — The created signer

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "signer",
        "id": "example_id_12",
        "full_name": "Example User",
        "email": "user2@example.com",
        "whatsapp_phone_number": "+5500000000000",
        "government_id": "00000000000",
        "has_accepted_terms": false,
        "language": null
    }
}
```

##### 400 — One or more fields failed validation.

```json
{
    "status": 400,
    "message": "One or more fields failed validation.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Get signer

`GET /v1/accounts/{accountId}/signers/{signerId}`

Retrieve a signer's information.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:read`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `signerId` | path | string | yes | The signer ID. |

#### Responses

##### 200 — The signer

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "signer",
        "id": "example_id_12",
        "full_name": "Example User",
        "email": "user2@example.com",
        "whatsapp_phone_number": "+5500000000000",
        "government_id": "00000000000",
        "has_accepted_terms": false,
        "language": null
    }
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Update signer

`PUT /v1/accounts/{accountId}/signers/{signerId}`

Update a signer's information. Only the fields sent change; send just the ones you are changing. An undeliverable new e-mail returns `400` with code `InvalidEmail`.

**Clearing a field:** `null` or `"` clears `email`, `whatsapp_phone_number` and `government_id` (`whatsapp_phone_number` is stored as `null` either way; the other two keep the value sent). `full_name` cannot be cleared.

**Verification integrity:** `email` / `whatsapp_phone_number` cannot be changed while the signer has verified that channel on an in-flight (not yet certificated) document — the response is `400` naming the offending document(s). Already-certificated documents do not block updates, except a document of an envelope while another of the signer's documents of it is in flight. Changing a channel that has *unverified* in-flight requests, or unverified requests on a document of an envelope while another of the signer's documents of it is in flight, rotates their access/verification codes (invalidating previously sent links/OTPs); use the resend endpoint to redeliver. `full_name` can always be updated.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `signerId` | path | string | yes | The signer ID. |

#### Request Body (required)

Fields (`application/json`):

- `full_name` (string)
- `email` (string) — Can't be changed or cleared while the signer has verified it on an in-flight document, or on a document of an envelope while another of their documents of it is in flight (`400`).
- `whatsapp_phone_number` (string) — E.164; normalized on save, and compared after normalizing, so the same number in another format is not a change. A number written with `+` is read with the country code it names first, and as Brazilian if it isn't valid there; one without `+` is read as a Brazilian area code and number first. Can't be changed or cleared while the signer has verified it on an in-flight document, or on a document of an envelope while another of their documents of it is in flight (`400`).
- `government_id` (string) — Signer's CPF (11 digits) or CNPJ (14 characters; may be alphanumeric). Formatting is accepted and the value is normalized on save.

Example:

```json
{
    "full_name": "Example User",
    "email": "user2@example.com",
    "whatsapp_phone_number": "+5500000000000",
    "government_id": "00000000000"
}
```

#### Responses

##### 200 — The updated signer

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "signer",
        "id": "example_id_12",
        "full_name": "Example User",
        "email": "user2@example.com",
        "whatsapp_phone_number": "+5500000000000",
        "government_id": "00000000000",
        "has_accepted_terms": false,
        "language": null
    }
}
```

##### 400 — A field is invalid (with `errors`, e.g. `Full Name cannot be blank.`), or the change would replace an e-mail or WhatsApp number the signer has verified on an active document.

```json
{
    "status": 400,
    "message": "The request could not be processed.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 403 — With a user's token or key, a deactivated membership, a role or an OAuth scope refuses it.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Delete signer

`DELETE /v1/accounts/{accountId}/signers/{signerId}`

Delete a signer.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `signerId` | path | string | yes | The signer ID. |

#### Responses

##### 200 — Signer deleted

```json
{
    "status": 200,
    "message": "",
    "data": []
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

## Tags

### List tags

`GET /v1/accounts/{accountId}/tags`

List the tags of a workspace.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:read`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `search` | query | string | no | Search term. |

#### Responses

##### 200 — The workspace tags

```json
{
    "status": 200,
    "message": "",
    "data": [
        {
            "resource": "tag",
            "id": "example_id_11",
            "name": "Contracts",
            "color": "ff8800",
            "created_at": "2026-05-14T12:00:00Z",
            "updated_at": "2026-05-14T12:00:00Z",
            "in_use": true,
            "documents_count": 0,
            "templates_count": 0,
            "default_for_templates_count": 0
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Create tag

`POST /v1/accounts/{accountId}/tags`

Create a tag in the workspace. Names are unique per workspace (case-insensitive); a collision returns 409.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |

#### Request Body (required)

Fields (`application/json`):

- `name` (string, required) — Trimmed; whitespace collapsed; max 64 chars.
- `color` (string or null) — 6-char hex (with or without leading #).

Example:

```json
{
    "name": "Contracts",
    "color": "ff8800"
}
```

#### Responses

##### 200 — The created tag

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "tag",
        "id": "example_id_11",
        "name": "Contracts",
        "color": "ff8800",
        "created_at": "2026-05-14T12:00:00Z",
        "updated_at": "2026-05-14T12:00:00Z",
        "in_use": true,
        "documents_count": 0,
        "templates_count": 0,
        "default_for_templates_count": 0
    }
}
```

##### 400 — One or more fields failed validation.

```json
{
    "status": 400,
    "message": "One or more fields failed validation.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 409 — A tag with the same name already exists.

```json
{
    "status": 409,
    "message": "Bad request.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Update tag

`PUT /v1/accounts/{accountId}/tags/{tagId}`

Update a tag's name or color.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `tagId` | path | string | yes | The tag ID. |

#### Request Body (required)

Fields (`application/json`):

- `name` (string)
- `color` (string or null)

Example:

```json
{
    "name": "Signed Contracts",
    "color": "00aa55"
}
```

#### Responses

##### 200 — The updated tag

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "tag",
        "id": "example_id_11",
        "name": "Contracts",
        "color": "ff8800",
        "created_at": "2026-05-14T12:00:00Z",
        "updated_at": "2026-05-14T12:00:00Z",
        "in_use": true,
        "documents_count": 0,
        "templates_count": 0,
        "default_for_templates_count": 0
    }
}
```

##### 400 — One or more fields failed validation.

```json
{
    "status": 400,
    "message": "One or more fields failed validation.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Delete tag

`DELETE /v1/accounts/{accountId}/tags/{tagId}`

Delete a tag. Pass `?force=true` to detach it from any documents/templates it is attached to. In a workspace with teams, only a member who sees every team deletes a tag (`403` otherwise); a tag's `documents_count` and `in_use` (`expand`) are read the same way on every tag route.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `tagId` | path | string | yes | The tag ID. |
| `force` | query | boolean | no | Detach from resources before deleting. |

#### Responses

##### 200 — Tag deleted

```json
{
    "status": 200,
    "message": "",
    "data": {
        "deleted": true
    }
}
```

##### 403 — A workspace with teams, for a member who does not see every team; or a role refuses it.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

## Templates

### List templates

`GET /v1/accounts/{accountId}/templates`

List the templates of a workspace.

The `status` field of a template is one of:

| Status | Description |
|--------|-------------|
| `New` | The template is created, before its file is stored. |
| `Uploading` | The template is being uploaded. |
| `Uploaded` | The template has been uploaded. |
| `Processing` | The template is being processed. |
| `Ready` | The template is ready to use. |
| `Failed` | The template processing has failed. |

In a workspace with teams, a template filed under a team the member does not belong to is left out unless they created it (a team's templates are seen by all its members, whatever its visibility), as are documents out of their sight.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `templates:read`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `search` | query | string | no | Search term. |
| `status` | query | string | no | Comma-separated statuses, as `status` spells them (the first letter's case is free), e.g. `Ready`; a status that does not exist answers `400`. A number is read as the status's number: `1` `Uploading`, `2` `Uploaded`, `3` `Processing`, `4` `Ready`, `5` `Failed` (another number matches none), and `0` `New` within a list (`0,4`); `0` alone, like an empty value, filters nothing. |
| `tags` | query | string | no | Comma-separated tag IDs; returns the templates having ALL listed tags, none when one is not a tag of the workspace. |
| `sort` | query | string | no | `name` or `updated_at`, ascending; prefix with `-` for descending (`-updated_at`, the default). Other values are ignored. |
| `page` | query | integer | no | Page number. |
| `per-page` | query | integer | no | Records per page: 20 by default, at most 50; a larger value answers 50 a page. |

#### Responses

##### 200 — A page of templates (default_document_tags omitted in the list)

```json
{
    "status": 200,
    "message": "",
    "data": [
        {
            "resource": "template",
            "id": "example_id_41",
            "team_id": null,
            "name": "template.pdf",
            "document_name": null,
            "message": null,
            "status": "Ready",
            "pages": [
                {
                    "id": "example_id_7",
                    "number": 1,
                    "height": 2100,
                    "width": 1275,
                    "download_url": "https://example.com/example-url-14",
                    "fields": [
                        {
                            "id": "example_id_7",
                            "field_id": "example_id_7",
                            "role_id": "example_id_7",
                            "label": "string",
                            "display_settings": null,
                            "created_at": "2026-01-01T00:00:00Z",
                            "updated_at": "2026-01-01T00:00:00Z"
                        }
                    ]
                }
            ],
            "roles": [
                {
                    "id": "example_id_7",
                    "name": "Editor",
                    "assignment_type": "Editor",
                    "created_at": "2026-01-01T00:00:00Z",
                    "updated_at": "2026-01-01T00:00:00Z"
                }
            ],
            "tags": [
                {
                    "id": "example_id_7",
                    "name": "string",
                    "color": "ff8800"
                }
            ],
            "default_document_tags": [
                {
                    "id": "example_id_7",
                    "name": "string",
                    "color": "ff8800"
                }
            ],
            "created_at": "2026-05-14T12:00:00Z",
            "updated_at": "2026-05-14T12:00:00Z"
        }
    ]
}
```

##### 400 — A `status` that does not exist.

```json
{
    "status": 400,
    "message": "common\\\\resources\\\\TemplateStatus: the code 'Archived' does not exist.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

## Webhooks

### Get webhook subscription

`GET /v1/accounts/{accountId}/webhooks/subscriptions`

Retrieve the account's oldest webhook endpoint — which events it is subscribed to and the delivery configuration. Accounts with several endpoints should use **List webhook endpoints**. Requires the `account:read` OAuth scope.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `account:read`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |

#### Responses

##### 200 — The subscription

```json
{
    "status": 200,
    "message": "",
    "data": {
        "events": [
            "document_ready",
            "document_prepared"
        ],
        "is_active": true,
        "is_held": false,
        "held_since": null,
        "url": "https://example.com/example-url-18",
        "email": "user13@example.com",
        "updated_at": "2023-05-10T14:58:24Z"
    }
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Update webhook subscription

`PUT /v1/accounts/{accountId}/webhooks/subscriptions`

Update the account's oldest webhook endpoint (creating it if the account has none) — which events are monitored, whether delivery is enabled, and the delivery/contact details. Accounts with several endpoints should use **Update webhook endpoint**. Requires the `webhooks:write` OAuth scope.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `webhooks:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |

#### Request Body (required)

Fields (`application/json`):

- `events` (array, required) — Event type codes to subscribe to (see `GET /v1/webhooks/event-types`).
- `is_active` (boolean, required) — Whether events should be delivered to the webhook.
- `url` (string, required) — The URL that will receive events: `https` for a new or changed URL (a URL stored before keeps working). Its host must resolve to a public address (`400` otherwise), and redirects are not followed.
- `email` (string, required) — Email that receives important webhook-communication notices.

Example:

```json
{
    "events": [
        "document_ready",
        "document_prepared"
    ],
    "is_active": true,
    "url": "https://example.com/example-url-18",
    "email": "user13@example.com"
}
```

#### Responses

##### 200 — The updated subscription

```json
{
    "status": 200,
    "message": "",
    "data": {
        "events": [
            "document_ready",
            "document_prepared"
        ],
        "is_active": true,
        "is_held": false,
        "held_since": null,
        "url": "https://example.com/example-url-18",
        "email": "user13@example.com",
        "updated_at": "2023-05-10T14:58:24Z"
    }
}
```

##### 400 — One or more fields failed validation.

```json
{
    "status": 400,
    "message": "One or more fields failed validation.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Inactivate webhook subscription

`PUT /v1/accounts/{accountId}/webhooks/inactivate`

Deactivate the account's oldest webhook endpoint. While inactive, no events are sent to it; other endpoints are unaffected. Requires the `webhooks:write` OAuth scope.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `webhooks:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |

#### Responses

##### 200 — The inactivated subscription

```json
{
    "status": 200,
    "message": "",
    "data": {
        "events": [
            "document_ready",
            "document_prepared"
        ],
        "is_active": true,
        "is_held": false,
        "held_since": null,
        "url": "https://example.com/example-url-18",
        "email": "user13@example.com",
        "updated_at": "2023-05-10T14:58:24Z"
    }
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### List webhook event types

`GET /v1/webhooks/event-types`

List all available event types that can be subscribed to via webhooks. Requires the `documents:read` OAuth scope.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:read`.

#### Responses

##### 200 — Event types

```json
{
    "status": 200,
    "message": "",
    "data": [
        {
            "id": "document_ready",
            "description": "Triggered when the last Signer of the assignment signs the Document."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### List webhook deliveries

`GET /v1/accounts/{accountId}/webhooks`

Retrieve the delivery history for webhooks sent to the account's endpoints — use it to monitor status, debug failures, and verify payloads. Pagination is returned in the `X-Pagination-*` response headers. Requires the `documents:read` OAuth scope.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `documents:read`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `endpoint_id` | query | string | no | Only deliveries to this webhook endpoint. |
| `event` | query | string | no | Filter by event type (e.g. `document_ready`). |
| `delivered` | query | string | no | Filter by delivery status: `true` or `false`. |
| `from` | query | integer | no | Unix timestamp — only entries after this time. |
| `to` | query | integer | no | Unix timestamp — only entries before this time. |
| `page` | query | integer | no | Page number. |
| `per-page` | query | integer | no | Records per page: 20 by default, at most 50; a larger value answers 50 a page. |

#### Responses

##### 200 — Delivery history

```json
{
    "status": 200,
    "message": "",
    "data": [
        {
            "resource": "activity_dispatching_history",
            "id": "example_id_51",
            "event": "document_ready",
            "activity_id": 456,
            "endpoint_id": "example_id_52",
            "endpoint": "https://example.com/example-url-19",
            "payload": null,
            "delivered": true,
            "webhook_id": "example_id_53",
            "attempt": 2,
            "kind": "scheduled",
            "will_retry": true,
            "duration_ms": 184,
            "http_status": 200,
            "response_body": "OK",
            "error": null,
            "created_at": "2024-01-15T10:30:00Z",
            "updated_at": "2024-01-15T10:30:00Z"
        }
    ]
}
```

##### 403 — A workspace with teams, for a member who does not see every team; or a role refuses it.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Retry webhook delivery

`POST /v1/accounts/{accountId}/webhooks/{historyId}/retry`

Sends the entry's event to the entry's endpoint once, now, even while the endpoint is paused, and returns the dispatch entry of that attempt; a delivery that gets through lifts the pause. Requires the `webhooks:write` OAuth scope.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `webhooks:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `historyId` | path | string | yes | The webhook dispatch entry ID to retry. |

#### Responses

##### 200 — The new dispatch entry

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "activity_dispatching_history",
        "id": "example_id_51",
        "event": "document_ready",
        "activity_id": 456,
        "endpoint_id": "example_id_52",
        "endpoint": "https://example.com/example-url-19",
        "payload": null,
        "delivered": true,
        "webhook_id": "example_id_53",
        "attempt": 2,
        "kind": "scheduled",
        "will_retry": true,
        "duration_ms": 184,
        "http_status": 200,
        "response_body": "OK",
        "error": null,
        "created_at": "2024-01-15T10:30:00Z",
        "updated_at": "2024-01-15T10:30:00Z"
    }
}
```

##### 400 — The webhook subscription is inactive or the event type is not subscribed; a failed `webhook_test` entry is never retried: send another test.

```json
{
    "status": 400,
    "message": "One or more fields failed validation.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The webhook entry was not found or does not belong to this account.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### List webhook endpoints

`GET /v1/accounts/{accountId}/webhooks/endpoints`

List the account's webhook endpoints, oldest first. Requires the `account:read` OAuth scope.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `account:read`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `url` | query | string | no | Only the endpoint registered with exactly this URL. |

#### Responses

##### 200 — The endpoints

```json
{
    "status": 200,
    "message": "",
    "data": [
        {
            "resource": "activity_event_subscription",
            "id": "example_id_52",
            "name": "ERP",
            "url": "https://example.com/example-url-20",
            "email": "user14@example.com",
            "events": [
                "document_ready",
                "signer_signed_document"
            ],
            "is_active": true,
            "is_held": false,
            "held_since": null,
            "signing_enabled": true,
            "created_at": "2026-10-01T12:00:00Z",
            "updated_at": "2026-10-01T12:00:00Z"
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Create webhook endpoint

`POST /v1/accounts/{accountId}/webhooks/endpoints`

Register a URL to receive the account's webhook events. An account can have 1 endpoint, or up to 3 on paid plans; creating one past the limit returns `403`. Each endpoint of a workspace must have a different `url` (`400` otherwise). When `signing_enabled` is `true`, a signing secret is generated and returned once, as `secret` in this response — store it, since it is never shown in list or view responses. It can be read again later with **Get webhook endpoint signing secret**, except by OAuth applications: an OAuth application that loses the secret gets a new one with **Rotate webhook endpoint signing secret**. Requires the `webhooks:write` OAuth scope.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `webhooks:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |

#### Request Body (required)

Fields (`application/json`):

- `url` (string, required) — URL that receives the events: `https` for a new or changed URL (a URL stored before keeps working). Its host must resolve to a public address; private, loopback, link-local and other reserved addresses are refused with `400`. Deliveries don't follow redirects: a `3xx` answer counts as a failed delivery.
- `email` (string, required) — Contact email for delivery-failure notices.
- `events` (array, required) — Event types to deliver (see `GET /v1/webhooks/event-types`).
- `name` (string) — Label to tell endpoints apart.
- `is_active` (boolean) — Whether events are delivered. Defaults to `true`.
- `signing_enabled` (boolean) — Sign deliveries with a Standard Webhooks signature. Defaults to `false`.

Example:

```json
{
    "url": "https://example.com/example-url-20",
    "email": "user14@example.com",
    "events": [
        "document_ready",
        "signer_signed_document"
    ],
    "name": "ERP",
    "is_active": true,
    "signing_enabled": true
}
```

#### Responses

##### 200 — The created endpoint

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "activity_event_subscription",
        "id": "example_id_52",
        "name": "ERP",
        "url": "https://example.com/example-url-20",
        "email": "user14@example.com",
        "events": [
            "document_ready",
            "signer_signed_document"
        ],
        "is_active": true,
        "is_held": false,
        "held_since": null,
        "signing_enabled": true,
        "created_at": "2026-10-01T12:00:00Z",
        "updated_at": "2026-10-01T12:00:00Z",
        "secret": "example_secret"
    }
}
```

##### 400 — One or more fields failed validation.

```json
{
    "status": 400,
    "message": "One or more fields failed validation.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 403 — Not an owner, or the account already has as many endpoints as its plan allows.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Delete webhook endpoint by URL

`DELETE /v1/accounts/{accountId}/webhooks/endpoints`

Stop delivering events to the endpoint registered with `url` and free its slot, for integrations that keep the URL they registered rather than the endpoint ID. The URL must match exactly as it was registered. Returns `404` when no endpoint of the workspace uses it. Requires the `webhooks:write` OAuth scope.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `webhooks:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `url` | query | string | yes | The endpoint's URL. |

#### Responses

##### 200 — Endpoint deleted

```json
{
    "status": 200,
    "message": "",
    "data": []
}
```

##### 400 — `url` is missing.

```json
{
    "status": 400,
    "message": "One or more fields failed validation.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Get webhook endpoint

`GET /v1/accounts/{accountId}/webhooks/endpoints/{endpointId}`

Retrieve one webhook endpoint. Requires the `account:read` OAuth scope.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `account:read`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `endpointId` | path | string | yes | The webhook endpoint ID. |

#### Responses

##### 200 — The endpoint

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "activity_event_subscription",
        "id": "example_id_52",
        "name": "ERP",
        "url": "https://example.com/example-url-20",
        "email": "user14@example.com",
        "events": [
            "document_ready",
            "signer_signed_document"
        ],
        "is_active": true,
        "is_held": false,
        "held_since": null,
        "signing_enabled": true,
        "created_at": "2026-10-01T12:00:00Z",
        "updated_at": "2026-10-01T12:00:00Z"
    }
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Update webhook endpoint

`PUT /v1/accounts/{accountId}/webhooks/endpoints/{endpointId}`

Change a webhook endpoint. Only the fields sent are updated; `url` cannot be one another endpoint of the workspace already uses, nor point to a private or reserved address (`400`). Setting `signing_enabled` to `true` generates a secret if the endpoint has none and keeps the current one otherwise; setting it to `false` discards the secret. When this request turns signing on, the new secret is returned once, as `secret` in this response, as on create; otherwise `secret` is absent. Requires the `webhooks:write` OAuth scope.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `webhooks:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `endpointId` | path | string | yes | The webhook endpoint ID. |

#### Request Body (required)

Fields (`application/json`):

- `url` (string)
- `email` (string)
- `events` (array)
- `name` (string)
- `is_active` (boolean)
- `signing_enabled` (boolean)

Example:

```json
{
    "url": "https://example.com/example-url-20",
    "email": "user14@example.com",
    "events": [
        "document_ready"
    ],
    "name": "ERP",
    "is_active": false,
    "signing_enabled": true
}
```

#### Responses

##### 200 — The updated endpoint

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "activity_event_subscription",
        "id": "example_id_52",
        "name": "ERP",
        "url": "https://example.com/example-url-20",
        "email": "user14@example.com",
        "events": [
            "document_ready",
            "signer_signed_document"
        ],
        "is_active": true,
        "is_held": false,
        "held_since": null,
        "signing_enabled": true,
        "created_at": "2026-10-01T12:00:00Z",
        "updated_at": "2026-10-01T12:00:00Z",
        "secret": "example_secret"
    }
}
```

##### 400 — One or more fields failed validation.

```json
{
    "status": 400,
    "message": "One or more fields failed validation.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Delete webhook endpoint

`DELETE /v1/accounts/{accountId}/webhooks/endpoints/{endpointId}`

Stop delivering events to an endpoint and free its slot. Requires the `webhooks:write` OAuth scope.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `webhooks:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `endpointId` | path | string | yes | The webhook endpoint ID. |

#### Responses

##### 200 — Endpoint deleted

```json
{
    "status": 200,
    "message": "",
    "data": []
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Get webhook endpoint signing secret

`GET /v1/accounts/{accountId}/webhooks/endpoints/{endpointId}/secret`

Return the secret used to sign deliveries to this endpoint (see **Webhook Payloads → Verifying signatures**). Returns `400` when signing is disabled. Not available to OAuth applications: they receive a secret only when one is generated, in the **Create webhook endpoint** or **Update webhook endpoint** response (when that request turns signing on) or from **Rotate webhook endpoint signing secret**.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header).

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `endpointId` | path | string | yes | The webhook endpoint ID. |

#### Responses

##### 200 — The secret

```json
{
    "status": 200,
    "message": "",
    "data": {
        "secret": "example_secret"
    }
}
```

##### 400 — Signing is not enabled for this endpoint.

```json
{
    "status": 400,
    "message": "One or more fields failed validation.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Rotate webhook endpoint signing secret

`POST /v1/accounts/{accountId}/webhooks/endpoints/{endpointId}/secret/rotate`

Replace the endpoint's signing secret and return the new one. The old secret stops working immediately, so update your receiver right away; or send `keep_previous: true` to keep it signing deliveries beside the new one for 24 hours (`previous_secret_expires_at`): during that time `webhook-signature` carries both signatures, so your receiver can switch to the new secret without failing verification. Only the secret just replaced is kept: rotating again within those 24 hours stops the one kept before. Two rotations sent at once take effect one after the other, each answering the secret it set. Returns `400` when signing is disabled or `keep_previous` is not a boolean. Requires the `webhooks:write` OAuth scope.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `webhooks:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `endpointId` | path | string | yes | The webhook endpoint ID. |

#### Request Body

Fields (`application/json`):

- `keep_previous` (boolean) — `true`: the replaced secret keeps signing for 24 hours. Default `false`: it stops at once.

Example:

```json
{
    "keep_previous": false
}
```

#### Responses

##### 200 — The new secret

```json
{
    "status": 200,
    "message": "",
    "data": {
        "secret": "example_secret",
        "previous_secret_expires_at": "2026-10-30T15:00:00Z"
    }
}
```

##### 400 — Signing is not enabled for this endpoint, or `keep_previous` is not a boolean.

```json
{
    "status": 400,
    "message": "One or more fields failed validation.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

### Send a test delivery

`POST /v1/accounts/{accountId}/webhooks/endpoints/{endpointId}/test`

Sends the endpoint one `webhook_test` event now, signed and sent like any delivery, and returns the entry of that attempt (`kind: manual`, also listed in the delivery history). It goes to this endpoint only, whatever events it subscribes to, and also while the endpoint is paused or inactive; it neither lifts a pause nor counts toward one. The endpoint has 10 seconds to answer. Its `payload` and `origin` are `null`; the endpoint object carries its id, name, url, events and status, never its secret. No endpoint can subscribe to `webhook_test`, and it is not listed in `GET /webhooks/event-types`. Its `payload` and `origin` are `null`; the endpoint object carries its id, name, url, events and status, never its secret. No endpoint can subscribe to `webhook_test`, and it is not listed in `GET /webhooks/event-types`. The event names the endpoint as its `subject` and `object` and carries nothing about the workspace beyond `account_id`: no billing and no members. Up to 10 tests per user every 10 minutes. Requires the `webhooks:write` OAuth scope.

**Authentication:** Bearer access token (`Authorization: Bearer ...`) or API key (`X-Api-Key` header) or an OAuth app's token with `webhooks:write`.

#### Parameters

| Name | In | Type | Required | Description |
|---|---|---|---|---|
| `accountId` | path | string | yes | Workspace account ID. |
| `endpointId` | path | string | yes | The webhook endpoint ID. |

#### Responses

##### 200 — The entry of the test delivery

```json
{
    "status": 200,
    "message": "",
    "data": {
        "resource": "activity_dispatching_history",
        "id": "example_id_51",
        "event": "document_ready",
        "activity_id": 456,
        "endpoint_id": "example_id_52",
        "endpoint": "https://example.com/example-url-19",
        "payload": null,
        "delivered": true,
        "webhook_id": "example_id_53",
        "attempt": 2,
        "kind": "scheduled",
        "will_retry": true,
        "duration_ms": 184,
        "http_status": 200,
        "response_body": "OK",
        "error": null,
        "created_at": "2024-01-15T10:30:00Z",
        "updated_at": "2024-01-15T10:30:00Z"
    }
}
```

##### 404 — The requested resource does not exist.

```json
{
    "status": 404,
    "message": "The requested resource was not found.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 429 — Rate limit exceeded.

##### 401 — Missing or invalid credentials.

```json
{
    "status": 401,
    "data": null,
    "message": "Your request was made with invalid credentials."
}
```

##### 403 — Authenticated but not allowed to perform this action: for example, the member's role does not reach it (an owner's route, or most changes for a `read_only` member), the membership is deactivated, or an OAuth app's token lacks the scope (`InsufficientScope`) or may not reach the route.

```json
{
    "status": 403,
    "message": "You are not allowed to perform this action.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```

##### 500 — Unexpected server error.

```json
{
    "status": 500,
    "message": "An unexpected error occurred.",
    "data": null,
    "code": "PlanRestricted",
    "errors": [
        {
            "field": "full_name",
            "code": "Required",
            "message": "Full Name cannot be blank."
        }
    ]
}
```
