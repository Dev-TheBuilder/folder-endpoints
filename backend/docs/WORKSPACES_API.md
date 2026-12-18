# Workspace endpoints

Mounted under `/api/v1`. Every endpoint requires a valid `docstack_session`
cookie (see `AUTHENTICATION.md`); state-changing requests must come from the
configured `FRONTEND_ORIGIN` (CSRF check). Membership is checked on the server
on every request; the client never supplies its own user ID or role.

Members (`/workspaces/:workspaceId/members`) and invitations
(`/workspaces/:workspaceId/invitations`) are documented separately.

## Workspace object

```json
{
  "id": "1b9c7f0e-…",
  "name": "Team Docs",
  "ownerId": "5d2a…",
  "role": "OWNER",
  "createdAt": "2026-12-18T10:00:00.000Z",
  "joinedAt": "2026-12-18T10:00:00.000Z"
}
```

`role` is the signed-in user's role in that workspace (`OWNER`, `EDITOR` or
`VIEWER`), and `joinedAt` is when they joined it.

## Endpoints

| Method | Path | Who | Result |
| --- | --- | --- | --- |
| POST | `/workspaces` | Any signed-in user | `201` workspace object; the creator becomes its `OWNER` member |
| GET | `/workspaces` | Any signed-in user | `200` array of the workspaces the user belongs to, most recently joined first |
| GET | `/workspaces/:workspaceId` | Workspace member | `200` workspace object plus `memberCount` |

### POST /workspaces

Body:

```json
{ "name": "Team Docs" }
```

`name` is trimmed and must be 1–100 characters. Unknown fields are rejected.
The workspace and the owner's membership are created in one transaction.

## Errors

Errors use the same shape as the rest of the API:

```json
{ "message": "Invalid workspace data", "errors": [{ "field": "name", "message": "Workspace name is required" }] }
```

| Status | When |
| --- | --- |
| `400` | Invalid body (`errors` lists the fields) or invalid JSON |
| `401` | Missing, invalid or expired session |
| `403` | `GET /workspaces/:workspaceId` by a user who is not a member |
| `404` | Workspace does not exist |

## Tests

`tests/workspace.integration.test.ts` runs against the `docstack_test`
database (see `LOCAL_SETUP.md`):

```sh
DATABASE_URL=postgresql://…/docstack_test bunx tsx --test tests/workspace.integration.test.ts
```
