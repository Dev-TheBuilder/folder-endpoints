# Backend setup for your laptop

This guide gets the backend running on your own computer. Each teammate gets
their own local PostgreSQL database, so experiments won't change anyone else's
data. You only need to do the first-time setup once.

The backend is an Express server. Prisma connects it to PostgreSQL. The project
currently uses Prisma 8, which is a release candidate, so its commands differ
from older Prisma tutorials.

## 1. Install the tools

- Install [Git](https://git-scm.com/install/) to download the project.
- Install [Node.js](https://nodejs.org/en/download/) (includes npm).
  Follow the Node.js version recommended by the backend team.
- Install [Docker Desktop](https://docs.docker.com/desktop/) and start it.
  This guide uses Docker to run PostgreSQL. On Linux you can use Docker
  Engine instead. Windows users may need to enable WSL 2 during setup.

Open a new terminal (Windows: PowerShell; macOS/Linux: Terminal) and check:

```sh
git --version
node --version
npm --version
docker --version
docker info
```

`docker info` should show information about the Docker server. If it cannot
connect, start Docker Desktop or the Docker service, then try again. On Linux,
Docker commands may require your system's configured permissions.

## 2. Download the project

Copy the repository URL from the **Code** button on GitHub. In a terminal,
choose where to put the project and run:

```sh
git clone https://github.com/appledevgroup/DocStack.git
cd DocStack/backend
```

If you already cloned the repository, open its `backend` folder instead.

Run all remaining project commands from `backend/` unless otherwise specified.

## 3. Install project packages

```sh
npm ci
```

This installs the exact package versions in `package-lock.json`. It may take a
few minutes. Repeat it after pulling changes if the lockfile changes.

The Phase 1 authentication module uses Express, Prisma, PostgreSQL and Zod.

Password hashing, password-hashing concurrency protection and automated
testing use built-in Node.js modules.

No additional manual package installation is required.

Request rate limiting is deferred to Phase 2.

## 4. Start a local PostgreSQL database

Run this **one-line command** in your terminal for first-time setup:

```sh
docker run --name docstack-postgres -e POSTGRES_USER=docstack -e POSTGRES_PASSWORD=docstacklocal -e POSTGRES_DB=docstack -p 127.0.0.1:5432:5432 -v docstack-postgres-data:/var/lib/postgresql/data -d postgres:15
```

Docker downloads PostgreSQL the first time. It creates a database named
`docstack`, a user named `docstack`, and a local data volume.

The password above is only for this local development database. Do not use
it for a shared or production database.

Wait a few seconds for PostgreSQL to finish starting.

Check that it is running:

```sh
docker ps
```

You should see `docstack-postgres` in the list.

In future, start the same database with:

```sh
docker start docstack-postgres
```

Stop it with:

```sh
docker stop docstack-postgres
```

Stopping the container keeps the data in the volume.

Already have PostgreSQL? You can use a new, empty PostgreSQL database
instead. Create a database and user, make that user the database owner,
and use your own connection details in the next step.

The project's Prisma configuration requires PostgreSQL 15 or newer.

## 5. Configure environment variables

In `backend/`, create a file named `.env` by copying `.env.example`
in your editor.

On Windows, make sure it is not accidentally named `.env.txt`.

If you used the Docker command above, configure:

```env
DATABASE_URL="postgresql://docstack:docstacklocal@localhost:5432/docstack?schema=public"
FRONTEND_ORIGIN=http://localhost:5173
```

| Variable | Purpose |
| --- | --- |
| DATABASE_URL | PostgreSQL connection URL |
| FRONTEND_ORIGIN | Approved frontend origin for CORS and CSRF protection |
| NODE_ENV | Set to production in production deployments |

The default Vite frontend origin is `http://localhost:5173`.

If the frontend uses another port or deployment URL, update
`FRONTEND_ORIGIN` accordingly.

The origin must match exactly, including the protocol and port.
Do not include a trailing slash.

For production deployments, use HTTPS and set `NODE_ENV=production`
to enable Secure authentication cookies.

If you use your own PostgreSQL setup, change the username, password,
port and database name to match.

Special characters in passwords must be URL-encoded.

Keep `.env` private. Git ignores it. Do not share real credentials
or database connection URLs.

## 6. Initialize or migrate the database

Prisma's authoritative model is in `prisma/contract.prisma`.
The older `schema.prisma` is kept for reference.

### 6.1 First-time setup with a new, empty database

Run:

```sh
npm run contract:emit
npx prisma db init --no-advance-ref
npx prisma db verify
```

The first command prepares Prisma's generated contract artifacts.

The second creates the application tables in the empty database.

The final command verifies that the database matches the contract.

The `--no-advance-ref` option prevents local initialization from
changing the repository's migration reference.

The authentication schema includes the `sessions` table for persistent
server-side authentication.

### 6.2 Updating an existing development database

If you already initialized your database before the authentication
schema was added, do not recreate the database or delete its data.

After obtaining the updated source code and migration files, run:

```sh
npm ci
npm run contract:emit
npx prisma migration check
npx prisma migration status
```

Review the pending migrations.

The authentication migration is named `add_sessions_table` and adds:

- The sessions table.
- A unique token hash index.
- A user ID index.
- An expiration timestamp index.
- A foreign key referencing users.

A baseline migration is also included to represent the original schema.

For an existing database matching the original contract, the expected
migration path contains only the Session migration as a pending change.

Confirm the actual migration status before proceeding.

If the migration status is as expected, apply the reviewed pending
migration using Prisma's suggested command.

For example:

```sh
npx prisma db migrate
```

If Prisma provides a specific target contract in its status output,
follow the suggested `db migrate --to` command after reviewing it.

Then run:

```sh
npx prisma db verify
```

Do not approve unexpected destructive operations.

If the database schema differs from the expected starting contract,
coordinate with the backend team before applying migrations.

The Session migration is additive and does not remove existing
application tables or columns.

### 6.3 Migration reference considerations

The migration reference is stored in:

`migrations/app/refs/db.json`

Some migration operations may advance this reference.

Do not commit changes to the shared migration reference solely because
a migration was applied to your personal development database.

Coordinate reference updates with the backend team.

### 6.4 Verify the database

```sh
npx prisma db verify
```

Expected result:

```text
The database's contract signature and schema match the contract
```

To check migration integrity:

```sh
npx prisma migration check
```

Expected result:

```text
All checks passed
```

## 7. Start the backend

```sh
npm run dev
```

Open [http://localhost:5000/health](http://localhost:5000/health)
in a browser.

You should see:

```json
{"status":"ok"}
```

The health page checks that Express is running. It does not check
the database connection.

Use `npx prisma db verify` for the database check.

Press Ctrl+C in the terminal to stop the backend.

### Application structure

- `src/app.ts` configures Express, middleware and API routes.
- `src/index.ts` starts the development server.

Register new application-level middleware and routers in `src/app.ts`.

This separation allows integration tests to start their own independent
Express server without conflicting with the development server.

## 8. Authentication APIs

Base URL:

```text
http://localhost:5000/api/v1
```

| Method | Endpoint | Authentication required |
| --- | --- | --- |
| POST | /auth/register | No |
| POST | /auth/login | No |
| GET | /auth/me | Yes |
| POST | /auth/logout | Yes |

Authentication uses persistent PostgreSQL sessions and an HttpOnly
cookie named `docstack_session`.

Sessions expire after seven days.

Logout revokes the current session in PostgreSQL and clears the
authentication cookie.

Valid sessions survive backend server restarts.

Refer to:

- [Authentication guide](AUTHENTICATION.md)
- [OpenAPI specification](auth.openapi.yaml)
- [Database schema](schema.md)

### Phase 1 security protections

The authentication module includes:

- Salted scrypt password hashing.
- Input validation.
- Secure random session tokens.
- SHA-256 hashing of stored session tokens.
- Session expiration and revocation.
- HttpOnly authentication cookies.
- Secure cookies in production.
- Restricted credentialed CORS.
- CSRF origin validation.
- Login timing protection.
- Password-hashing concurrency protection.

Registration and login share a maximum of two simultaneous
password-hashing operations per backend process.

When both hashing slots are occupied, additional hashing operations
are rejected immediately rather than added to an unlimited queue.

The backend returns `503 Service Unavailable` and includes
a `Retry-After: 1` response header.

The concurrency safeguard does not change the existing password
hashing strength.

Request rate limiting and additional brute-force protection are
deferred to Phase 2.

## 9. Testing APIs with Postman

For POST, PUT, PATCH, DELETE and other non-safe requests, include
the following header:

```text
Origin: http://localhost:5173
```

For JSON request bodies, also include:

```text
Content-Type: application/json
```

The Origin value must match `FRONTEND_ORIGIN`.

The global CSRF middleware rejects missing or unapproved origins
for state-changing requests with `403 Forbidden`.

GET, HEAD and OPTIONS requests are exempt from this origin check
and must not perform state-changing operations.

Keep the Postman cookie jar enabled when testing authenticated routes.

### Recommended authentication test sequence

1. Register a new user.
2. Verify that registration returns 201.
3. Log in with the registered credentials.
4. Verify that login returns 200 and sets the session cookie.
5. Send GET /auth/me and verify a 200 response.
6. Send POST /auth/logout and verify a 204 response.
7. Send GET /auth/me again and verify a 401 response.

### Temporary authentication overload

Registration and login may return:

```text
503 Service Unavailable
```

Response body:

```json
{
  "message": "Authentication service is busy. Please try again."
}
```

This indicates that both password-hashing slots are occupied.

Wait briefly before retrying the request.

Do not repeatedly retry without a delay.

Do not expose passwords or session tokens in screenshots or logs.

## 10. Automated testing

The authentication module includes unit, database and API integration
tests using Node.js's built-in test runner.

| Test file | Tests |
| --- | --- |
| tests/password.test.ts | 7 |
| tests/validation.test.ts | 12 |
| tests/session.test.ts | 10 |
| tests/auth.integration.test.ts | 19 |
| Total | 48 |

The tests cover:

- Password hashing and verification.
- Password-hashing concurrency protection.
- Registration and login validation.
- Session creation and token hashing.
- Session expiration and revocation.
- Registration and login APIs.
- Current user retrieval.
- Logout and revoked session rejection.
- CORS and CSRF protection.
- Production Secure cookie attributes.
- API-level 503 error handling.

### 10.1 Run unit tests

Password and input validation tests do not require a running database.

```sh
npm run test:unit
```

Expected result:

```text
tests 19
pass 19
fail 0
```

### 10.2 Create an isolated test database

Make sure the PostgreSQL container is running.

Run this command once:

```sh
docker exec docstack-postgres psql -U docstack -d postgres -c "CREATE DATABASE docstack_test;"
```

Expected result:

```text
CREATE DATABASE
```

If the database already exists, do not create it again.

The regular development database is named `docstack`.

The automated testing database is named `docstack_test`.

Keeping these databases separate prevents automated tests from
modifying normal development records.

### 10.3 Configure the test database connection

Open a separate terminal in `backend/`.

On Windows PowerShell:

```powershell
$env:DATABASE_URL = "postgresql://docstack:docstacklocal@localhost:5432/docstack_test?schema=public"
```

On macOS or Linux:

```sh
export DATABASE_URL="postgresql://docstack:docstacklocal@localhost:5432/docstack_test?schema=public"
```

These commands configure the database URL for the current terminal
session only.

They do not modify `.env` or other running terminals.

If you use custom local PostgreSQL credentials, adjust the URL
accordingly while retaining the isolated `docstack_test` database.

Do not run database-dependent tests against a shared or production
database.

### 10.4 Initialize the test database

For a new, empty test database, run:

```sh
npm run contract:emit
npx prisma db init --no-advance-ref
npx prisma db verify
```

Confirm that the database URL displayed by Prisma refers to
`docstack_test`, not `docstack`.

The test database must contain the current application schema,
including the sessions table.

If an existing test database requires schema updates, review its
migration status and apply the appropriate pending migrations.

Do not modify the shared migration reference solely to initialize
or update an isolated test database.

### 10.5 Run the complete test suite

In the same terminal where DATABASE_URL points to `docstack_test`,
run:

```sh
npm test
```

Expected result for the current Phase 1 authentication test suite:

```text
tests 48
pass 48
fail 0
```

The integration tests automatically:

- Start an independent Express server on an available port.
- Create temporary test users.
- Exercise authentication APIs and security middleware.
- Remove their temporary users and associated sessions.
- Close the test server and database connection.

The regular development server does not need to be stopped.

The database-dependent test files include a safety check that
rejects database URLs whose database name is not `docstack_test`.

Always verify that the database URL refers to your isolated local
test database, not a shared database with the same name.

All 48 automated tests passed during local Phase 1 verification.

The API-level concurrency test depends on both hashing slots
remaining occupied when the login request reaches password
verification. If the test becomes intermittent, it should be
made deterministic rather than weakening the concurrency safeguard.

### 10.6 Restore the development database connection

When testing is complete, close the dedicated testing terminal.

Alternatively, remove its temporary environment variable.

Windows PowerShell:

```powershell
Remove-Item Env:DATABASE_URL
```

macOS or Linux:

```sh
unset DATABASE_URL
```

The next normal application startup will load DATABASE_URL from
`.env`, provided no other environment override is present.

Do not start your regular development server from a terminal
that is still configured for the test database.

## 11. Code and migration verification

Before submitting backend changes, run:

```sh
npx tsc --noEmit
npx prisma migration check
npm audit --omit=dev
```

The TypeScript configuration checks application source files,
automated tests and Prisma configuration.

Prisma-generated migration files are validated separately using
Prisma's migration tooling.

From the regular development terminal, verify the database:

```sh
npx prisma db verify
```

Confirm that the displayed database name is `docstack` or your
intended local development database.

Review the complete dependency audit as well:

```sh
npm audit
```

Coordinate shared dependency upgrades with the backend team.

Avoid forced dependency upgrades without reviewing compatibility
and rerunning the relevant tests.

Validate the authentication OpenAPI specification:

```sh
npx --yes @redocly/cli lint docs/auth.openapi.yaml --extends minimal
```

The local development server URL may produce a localhost warning.
This is expected for the current specification.

Resolve actual OpenAPI validation errors before submission.

## 12. Next time

1. Start Docker Desktop or the Docker service.
2. Run `docker start docstack-postgres` if the container is stopped.
3. Open a terminal in `DocStack/backend`.
4. Run `npm ci` if the package lockfile has changed.
5. Apply reviewed pending migrations if the schema has changed.
6. Run `npm run dev`.

For automated database-dependent tests, open a separate terminal
and configure the `docstack_test` database connection.

## 13. Troubleshooting

### Docker cannot connect

Start Docker Desktop or the Docker service, then retry:

```sh
docker info
```

### Port 5432 is already in use

Another PostgreSQL instance may be running.

Either use an appropriate empty database on that instance or create
the Docker container with `-p 127.0.0.1:5433:5432` instead.

Update the database connection URL to use port 5433.

### Container name already in use

Run:

```sh
docker start docstack-postgres
```

Do not create the same container a second time.

Use `docker ps -a` to see stopped containers.

### Prisma cannot connect

Check that PostgreSQL is running, `.env` is inside `backend/`,
and the connection URL matches the credentials and port.

If the container just started, wait a few seconds and retry.

### Database schema does not match the contract

Run:

```sh
npx prisma migration status
```

Review the pending migrations before applying them.

Do not reset or recreate a database containing existing records.

### FRONTEND_ORIGIN is not configured

Add the approved frontend origin to `backend/.env`:

```env
FRONTEND_ORIGIN=http://localhost:5173
```

Restart the backend server.

### Request origin not allowed (403)

For Postman state-changing requests, add:

```text
Origin: http://localhost:5173
```

Check that the value exactly matches FRONTEND_ORIGIN.

For example, `http` and `https` are different origins.

### Authentication required (401)

Log in again and verify that the session cookie is present.

Make sure the Postman cookie jar is enabled.

For browser requests, ensure the frontend uses:

```typescript
credentials: "include"
```

Expired or revoked sessions require a new login.

### Authentication service is busy (503)

Both password-hashing slots are currently occupied.

The backend intentionally limits concurrent password hashing
to two operations per process to protect server resources.

The response includes:

```text
Retry-After: 1
```

Wait briefly before retrying.

If the problem persists during normal usage, investigate concurrent
authentication requests and available server resources.

Do not remove the concurrency safeguard or reduce password hashing
strength without a security and deployment review.

### Tests must use the docstack_test database

The automated test safety check has rejected the database connection.

Configure DATABASE_URL for the isolated test database in the
current terminal, then run `npm test` again.

Do not remove the safety check.

### Port 5000 is already in use

Another application is using the development server's port.

Stop that application before starting the backend.

### The browser cannot open /health

Keep the terminal running `npm run dev` and check it for an error.

### Prisma agent skills are out of date

This warning concerns Prisma's agent skill synchronization.

It does not by itself indicate a failed database operation.

Check the actual command result before investigating further.

## 14. Deployment and Phase 2 considerations

The current Phase 1 authentication implementation has been verified
locally using PostgreSQL.

Before public deployment, the backend team should:

- Verify Prisma compatibility with the selected hosted database.
- Configure HTTPS and production environment variables.
- Verify browser cookie behaviour.
- Confirm sufficient memory for concurrent scrypt operations.
- Verify workspace-level authorization.
- Review and resolve outstanding dependency security issues.
- Establish a cleanup policy for expired and revoked sessions.

Phase 2 should introduce:

- Request rate limiting.
- Account-based login throttling.
- Additional brute-force protection.
- Shared rate-limit storage where appropriate.
- Deployment-specific reverse-proxy configuration.

The existing password-hashing concurrency protection should remain
active when rate limiting is introduced.

Concurrency protection and rate limiting address different
security concerns.

---

If you are stuck, share the command and error message with the team,
but remove passwords, session tokens and database connection URLs first.