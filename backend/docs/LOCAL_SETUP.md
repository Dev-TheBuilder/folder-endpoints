# Backend setup for your laptop

This guide gets the backend running on your own computer. Each teammate gets
their own local PostgreSQL database, so experiments won't change anyone else's
data. You only need to do the first-time setup once.

The backend is an Express server. Prisma connects it to PostgreSQL. The project
currently uses Prisma 8, which is a release candidate, so its commands differ
from older Prisma tutorials.

## 1. Install the tools

- Install [Git](https://git-scm.com/install/) to download the project.
- Install [Node.js 26 LTS](https://nodejs.org/en/download/) (includes npm).
- Install [Docker Desktop](https://docs.docker.com/get-docker/desktop/) and
  start it. This guide uses Docker to run PostgreSQL. On Linux you can use
  Docker Engine instead. Windows users may need to enable WSL 2 during setup.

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

If you already cloned the repository, open its `backend` folder instead. You
may need GitHub access or authentication if the repository is private. Run all
the remaining project commands from `backend/`.

## 3. Install project packages

```sh
npm ci
```

This installs the exact package versions in `package-lock.json`. It may take a
few minutes. Repeat it after pulling changes if the lockfile changes.

## 4. Start a local PostgreSQL database

Run this **one-line command** in your terminal:

```sh
docker run --name docstack-postgres -e POSTGRES_USER=docstack -e POSTGRES_PASSWORD=docstacklocal -e POSTGRES_DB=docstack -p 127.0.0.1:5432:5432 -v docstack-postgres-data:/var/lib/postgresql/data -d postgres:15
```

Docker downloads PostgreSQL the first time. It creates a database named
`docstack`, a user named `docstack`, and a local data volume. The password above
is only for this local development database; don't use it for a shared or
production database. Wait a few seconds for PostgreSQL to finish starting.

Check that it is running:

```sh
docker ps
```

You should see `docstack-postgres` in the list. In future, start the same
database with `docker start docstack-postgres` instead of running the creation
command again. Stop it with `docker stop docstack-postgres`. Stopping it keeps
the data in the volume.

Already have PostgreSQL? You can use a **new, empty** PostgreSQL database
instead. Create a database and user, make that user the database owner, and use
your own connection details in the next step. The project's Prisma config
requires PostgreSQL 15 or newer.

## 5. Connect Prisma to your database

In `backend/`, create a file named `.env` by copying `.env.example` in your
editor. On Windows, make sure it isn't accidentally named `.env.txt`.

If you used the Docker command above, put this line in `.env`:

```env
DATABASE_URL="postgresql://docstack:docstacklocal@localhost:5432/docstack?schema=public"
```

If you use your own PostgreSQL setup, change the username, password, port and
database name to match. Special characters in passwords must be URL-encoded.
Keep `.env` private; Git ignores it. Do not paste real credentials in the group.

## 6. Create the tables

Run the following in `backend/`:

```sh
npm run contract:emit
npx prisma db init --no-advance-ref
npx prisma db verify
```

The first command prepares Prisma's data model. The second creates its tables
in your local database; use it for your new, empty development database. The
last command checks that the database matches the model. You should see a
success message from `db verify`.

Prisma's model is in `prisma/contract.prisma`; the older `schema.prisma` is
kept for reference. The `--no-advance-ref` option prevents the local setup
from changing the repository's migration reference.

## 7. Start the backend

```sh
npm run dev
```

Open [http://localhost:5000/health](http://localhost:5000/health) in a browser.
You should see:

```json
{"status":"ok"}
```

The health page checks that Express is running; it doesn't check the database.
Use `npx prisma db verify` for the database check. Press **Ctrl+C** in the
terminal to stop the backend.

## Next time

1. Start Docker, then run `docker start docstack-postgres` if the container is
   stopped.
2. Open a terminal in `DocStack/backend`.
3. Run `npm run dev`.

## Troubleshooting

- **Docker cannot connect:** start Docker Desktop or the Docker service, then
  retry `docker info`.
- **Port 5432 is already in use:** another PostgreSQL instance may be running.
  Either use an empty database on that instance, or create the Docker container
  with `-p 127.0.0.1:5433:5432` instead and use port `5433` in `.env`.
- **Container name already in use:** run `docker start docstack-postgres`; don't
  create it a second time. Use `docker ps -a` to see stopped containers.
- **Prisma can't connect:** check that PostgreSQL is running, your `.env` is in
  `backend/`, and the URL matches the database credentials and port. If the
  container just started, wait a few seconds and retry.
- **Port 5000 is already in use:** another app is using the server's port. Stop
  that app before starting the backend.
- **The browser can't open `/health`:** keep the terminal running `npm run dev`
  and check it for an error message.

If you're stuck, share the command and error message with the team, but remove
passwords or database URLs first.
