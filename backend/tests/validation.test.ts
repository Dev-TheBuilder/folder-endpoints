import { test } from "node:test";
import assert from "node:assert/strict";

import {
  registerSchema,
  loginSchema,
} from "../src/validators/auth.validator.js";

const validUser = {
  name: "Test User",
  email: "test@example.com",
  password: "TestPassword123!",
};

test("Valid registration data is accepted", () => {
  assert.equal(
    registerSchema.safeParse(validUser).success,
    true
  );
});

test("Empty name is rejected", () => {
  assert.equal(
    registerSchema.safeParse({
      ...validUser,
      name: "   ",
    }).success,
    false
  );
});

test("Invalid email is rejected", () => {
  assert.equal(
    registerSchema.safeParse({
      ...validUser,
      email: "invalid-email",
    }).success,
    false
  );
});

test("Short password is rejected", () => {
  assert.equal(
    registerSchema.safeParse({
      ...validUser,
      password: "123",
    }).success,
    false
  );
});

test("Excessively long password is rejected", () => {
  assert.equal(
    registerSchema.safeParse({
      ...validUser,
      password: "a".repeat(129),
    }).success,
    false
  );
});

test("Email is normalized correctly", () => {
  const result = registerSchema.parse({
    ...validUser,
    email: "  TEST@EXAMPLE.COM  ",
  });

  assert.equal(result.email, "test@example.com");
});

test("Unexpected fields are rejected", () => {
  assert.equal(
    registerSchema.safeParse({
      ...validUser,
      role: "OWNER",
    }).success,
    false
  );
});

test("Missing registration fields are rejected", () => {
  assert.equal(
    registerSchema.safeParse({
      email: validUser.email,
    }).success,
    false
  );
});

test("Valid login data is accepted", () => {
  assert.equal(
    loginSchema.safeParse({
      email: validUser.email,
      password: validUser.password,
    }).success,
    true
  );
});

test("Empty login password is rejected", () => {
  assert.equal(
    loginSchema.safeParse({
      email: validUser.email,
      password: "",
    }).success,
    false
  );
});

test("Invalid login email is rejected", () => {
  assert.equal(
    loginSchema.safeParse({
      email: "invalid",
      password: validUser.password,
    }).success,
    false
  );
});

test("Password is preserved without trimming", () => {
  const password = "  TestPassword123!  ";

  const result = registerSchema.parse({
    ...validUser,
    password,
  });

  assert.equal(result.password, password);
});