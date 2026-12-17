# Membership endpoints

These endpoints follow `DocStack-Peeyush-Aastha.pdf` and are mounted under
`/api/v1/workspaces/:workspaceId/members`.

**Integration required:** this checkout does not yet contain session
authentication. The routes reject requests with `401` until the real session
middleware runs before the membership router and sets `req.user.id` to the
verified signed-in user ID. Never take that ID from a request header or body.
The session, credentialed CORS, and CSRF protection agreed in the proposal must
also be mounted before enabling the write routes for browser clients. Removal
revokes workspace access only when all workspace-protected endpoints check the
current membership on every request; it does not log a user out globally.

| Method | Path | Who | Result |
| --- | --- | --- | --- |
| GET | `/` | Workspace member | `200` array of `{ id, name, role, joinedAt }` |
| PATCH | `/:userId` | Workspace owner | Body `{ "role": "EDITOR" }` or `{ "role": "VIEWER" }`; `200` with `{ userId, workspaceId, role }` |
| DELETE | `/:userId` | Workspace owner | Remove a non-owner; `204` |

The owner cannot be changed or removed. Unauthorized users get `401`, users
without the required role get `403`, missing members/workspaces get `404`,
and invalid roles get `400`. Successful role changes and removals write an
activity record in the same database transaction. Repeating a role that is
already set returns success without writing a duplicate change record.

The service serializes these membership operations by locking the workspace
row. Other features that change membership or workspace ownership must use
the same locking convention (or equivalent database constraints/transactions).

To run the integration test against a development database configured in
`.env` (it creates and removes uniquely named test records):

```sh
MEMBERSHIP_TEST_DATABASE=1 npm run test:membership
```

On PowerShell, use `$env:MEMBERSHIP_TEST_DATABASE = "1"` before running
`npm run test:membership`. The test-only identity header is used solely inside
the test server; the application does not accept it as authentication.
