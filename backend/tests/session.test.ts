import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

// Prevent accidental testing on the development database.
const databaseUrl = process.env.DATABASE_URL;

if (
  !databaseUrl ||
  new URL(databaseUrl).pathname !== "/docstack_test"
) {
  throw new Error(
    "Session tests must use the docstack_test database"
  );
}

const { db } = await import("../src/config/database.js");

const {
  createSession,
  validateSession,
  revokeSession,
  hashSessionToken,
} = await import("../src/services/session.service.js");

const { hashPassword } = await import(
  "../src/utils/password.js"
);

let userId: string | undefined;

before(async () => {
  const user = await db.orm.public.User.create({
    name: "Automated Session Test",
    email: `session-${randomUUID()}@example.com`,
    passwordHash: await hashPassword("TestPassword123!"),
  });

  userId = user.id;
});

after(async () => {
  try {
    if (userId) {
      await db.orm.public.User
        .where({ id: userId })
        .deleteAll();
    }
  } finally {
    await db.close();
  }
});

test("Session token is generated correctly", async () => {
  const session = await createSession(userId!);

  assert.match(session.token, /^[a-f0-9]{64}$/);
});

test("Session token is stored as a hash", async () => {
  const session = await createSession(userId!);

  const stored = await db.orm.public.Session
    .where({
      tokenHash: hashSessionToken(session.token),
    })
    .first();

  assert.ok(stored);
  assert.notEqual(stored.tokenHash, session.token);
  assert.equal(stored.tokenHash.length, 64);
});

test("Valid session returns the correct user", async () => {
  const session = await createSession(userId!);
  const result = await validateSession(session.token);

  assert.ok(result);
  assert.equal(result.user.id, userId);
  assert.equal("passwordHash" in result.user, false);
});

test("Unknown session token is rejected", async () => {
  const result = await validateSession("0".repeat(64));

  assert.equal(result, null);
});

test("Malformed session token is rejected", async () => {
  const result = await validateSession("invalid-token");

  assert.equal(result, null);
});

test("Expired session is rejected", async () => {
  const session = await createSession(userId!);

  await db.orm.public.Session
    .where({
      tokenHash: hashSessionToken(session.token),
    })
    .updateAll({
      expiresAt: new Date(Date.now() - 60000),
    });

  assert.equal(
    await validateSession(session.token),
    null
  );
});

test("Revoked session cannot be reused", async () => {
  const session = await createSession(userId!);

  assert.ok(await validateSession(session.token));

  await revokeSession(session.token);

  assert.equal(
    await validateSession(session.token),
    null
  );
});

test("Separate sessions have different tokens", async () => {
  const first = await createSession(userId!);
  const second = await createSession(userId!);

  assert.notEqual(first.token, second.token);
});

test("Revoking one session preserves another", async () => {
  const first = await createSession(userId!);
  const second = await createSession(userId!);

  await revokeSession(first.token);

  assert.equal(
    await validateSession(first.token),
    null
  );

  assert.ok(await validateSession(second.token));
});

test("New session has a future expiration date", async () => {
  const session = await createSession(userId!);

  assert.ok(session.expiresAt.getTime() > Date.now());
});