import { test } from "node:test";
import assert from "node:assert/strict";

import {
  hashPassword,
  verifyPassword,
  PasswordHashBusyError,
} from "../src/utils/password.js";

const PASSWORD = "TestPassword123!";

test("Password is hashed instead of stored as plain text", async () => {
  const hash = await hashPassword(PASSWORD);

  assert.notEqual(hash, PASSWORD);
  assert.match(hash, /^[a-f0-9]{32}:[a-f0-9]{128}$/);
});

test("Correct password is accepted", async () => {
  const hash = await hashPassword(PASSWORD);

  assert.equal(
    await verifyPassword(PASSWORD, hash),
    true
  );
});

test("Incorrect password is rejected", async () => {
  const hash = await hashPassword(PASSWORD);

  assert.equal(
    await verifyPassword("WrongPassword", hash),
    false
  );
});

test("Identical passwords produce different hashes", async () => {
  const firstHash = await hashPassword(PASSWORD);
  const secondHash = await hashPassword(PASSWORD);

  assert.notEqual(firstHash, secondHash);
});

test("Malformed password hash is rejected", async () => {
  assert.equal(
    await verifyPassword(PASSWORD, "invalid-hash"),
    false
  );
});

test("Concurrent password hashing is bounded", async () => {
  const results = await Promise.allSettled([
    hashPassword(PASSWORD),
    hashPassword(PASSWORD),
    hashPassword(PASSWORD),
  ]);

  const successful = results.filter(
    (result) => result.status === "fulfilled"
  );

  const rejected = results.filter(
    (result) => result.status === "rejected"
  );

  assert.equal(successful.length, 2);
  assert.equal(rejected.length, 1);

  for (const result of rejected) {
    assert.ok(
      result.reason instanceof PasswordHashBusyError
    );
  }
});

test("Hashing capacity recovers after concurrent requests", async () => {
  const hash = await hashPassword(PASSWORD);

  assert.equal(
    await verifyPassword(PASSWORD, hash),
    true
  );
});