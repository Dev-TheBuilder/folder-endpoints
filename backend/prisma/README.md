# Prisma setup

`contract.prisma` is the Prisma 8 data model. After editing it, run
`npm run contract:emit` to regenerate `contract.json` and `contract.d.ts`.
Commit those generated files with the contract so the team uses the same model.

To connect a development PostgreSQL database, copy `.env.example` to `.env`
and set `DATABASE_URL`. For a new, empty database, run `npx prisma db init`
to create the tables. See `docs/LOCAL_SETUP.md` for the complete laptop setup.

Backend code can import `db` from `prisma/db.ts`. Prisma 8 uses a different
query API from Prisma 7; for example, queries start with `db.orm.public.User`.
