import { test } from "node:test";
import assert from "node:assert/strict";

import {
  createInvitationSchema,
  acceptInvitationSchema,
} from "../src/validators/invitation.validator.js";

test("Valid invitation data is accepted and email is normalized", () => {
  const result = createInvitationSchema.safeParse({
    email: "  PERSON@EXAMPLE.COM  ",
    role: "EDITOR",
  });

  assert.equal(result.success, true);

  if (result.success) {
    assert.equal(result.data.email, "person@example.com");
  }
});

test("Invalid invitation email is rejected", () => {
  assert.equal(
    createInvitationSchema.safeParse({
      email: "not-an-email",
      role: "EDITOR",
    }).success,
    false
  );
});

test("OWNER is rejected as an invitation role", () => {
  assert.equal(
    createInvitationSchema.safeParse({
      email: "person@example.com",
      role: "OWNER",
    }).success,
    false
  );
});

test("Unexpected invitation fields are rejected", () => {
  assert.equal(
    createInvitationSchema.safeParse({
      email: "person@example.com",
      role: "EDITOR",
      tokenHash: "secret",
    }).success,
    false
  );
});

test("A 64-character token is accepted", () => {
  assert.equal(
    acceptInvitationSchema.safeParse({
      token: "a".repeat(64),
    }).success,
    true
  );
});

test("A malformed token is rejected", () => {
  assert.equal(
    acceptInvitationSchema.safeParse({
      token: "short-token",
    }).success,
    false
  );
});