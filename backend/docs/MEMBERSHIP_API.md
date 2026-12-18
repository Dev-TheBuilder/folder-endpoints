# Membership endpoints

These endpoints follow `DocStack-Peeyush-Aastha.pdf` and are mounted under
`/api/v1/workspaces/:workspaceId/members`.

The routes use the application's verified session middleware and its configured
credentialed CORS and CSRF protection. Browsers must send the session cookie
and use the configured `FRONTEND_ORIGIN`. Removal revokes workspace access only
when all workspace-protected endpoints check current membership on every
request; it does not log a user out globally.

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
Removing a member also revokes their pending invitations for that workspace;
an owner may issue a fresh invitation if they wish to add the person again.

The service serializes these membership operations by locking the workspace
row. Other features that change membership or workspace ownership must use
the same locking convention (or equivalent database constraints/transactions).

To run the integration test, point `DATABASE_URL` at an isolated database named
`docstack_test`, initialized as described in `docs/LOCAL_SETUP.md`. The test
uses actual sessions and creates and removes uniquely named test records:

```sh
npm run test:membership
```

The server validates the real session cookie; it does not accept a user ID in
a request header or body as proof of identity.
