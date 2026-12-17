import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";

// Protect the development database.
const databaseUrl = process.env.DATABASE_URL;

if (
  !databaseUrl ||
  new URL(databaseUrl).pathname !== "/docstack_test"
) {
  throw new Error(
    "Integration tests must use the docstack_test database"
  );
}

const ORIGIN = "http://localhost:5173";

process.env.FRONTEND_ORIGIN = ORIGIN;
process.env.NODE_ENV = "test";

const { default: app } = await import("../src/app.js");
const { db } = await import("../src/config/database.js");

let server: Server;
let baseUrl: string;
let sessionCookie = "";

const testUser = {
  name: "Integration Test User",
  email: `integration-${randomUUID()}@example.com`,
  password: "TestPassword123!",
};

before(async () => {
  await new Promise<void>((resolve, reject) => {
    server = app.listen(0, "127.0.0.1", () => resolve());
    server.once("error", reject);
  });

  const address = server.address() as AddressInfo;

  baseUrl = `http://127.0.0.1:${address.port}/api/v1/auth`;
});

after(async () => {
  try {
    if (server) {
      await new Promise<void>((resolve, reject) => {
        server.close((error) => {
          if (error) reject(error);
          else resolve();
        });
      });
    }

    await db.orm.public.User
      .where({ email: testUser.email })
      .deleteAll();

  } finally {
    await db.close();
  }
});

function post(
  path: string,
  body?: unknown,
  cookie?: string,
  origin: string = ORIGIN
) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Origin: origin,
  };

  if (cookie) {
    headers.Cookie = cookie;
  }

  return fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers,
    ...(body !== undefined
      ? { body: JSON.stringify(body) }
      : {}),
  });
}

// Registration tests

test("Registration creates a user", async () => {
  const response = await post("/register", testUser);

  assert.equal(response.status, 201);

  const user = await response.json();

  assert.equal(user.name, testUser.name);
  assert.equal(user.email, testUser.email);
  assert.ok(user.id);
  assert.ok(user.createdAt);
  assert.equal("passwordHash" in user, false);
  assert.equal("password" in user, false);
});

test("Duplicate registration returns 409", async () => {
  const response = await post("/register", testUser);

  assert.equal(response.status, 409);
});

test("Invalid registration returns 400", async () => {
  const response = await post("/register", {
    name: "",
    email: "invalid",
    password: "123",
  });

  assert.equal(response.status, 400);
});

// Login tests

test("Valid login creates an HttpOnly cookie", async () => {
  const response = await post("/login", {
    email: testUser.email,
    password: testUser.password,
  });

  assert.equal(response.status, 200);

  const cookie = response.headers.get("set-cookie");

  assert.ok(cookie);
  assert.match(cookie, /docstack_session=[a-f0-9]{64}/);
  assert.match(cookie, /HttpOnly/i);
  assert.match(cookie, /SameSite=Lax/i);
  assert.match(cookie, /Path=\//i);
  assert.match(cookie, /Expires=/i);

  sessionCookie = cookie.split(";")[0]!;

  const user = await response.json();

  assert.equal(user.email, testUser.email);
  assert.equal("passwordHash" in user, false);
  assert.equal("token" in user, false);
});

test("Incorrect password returns 401", async () => {
  const response = await post("/login", {
    email: testUser.email,
    password: "WrongPassword",
  });

  assert.equal(response.status, 401);

  assert.deepEqual(await response.json(), {
    message: "Invalid email or password",
  });
});

test("Unknown email returns 401", async () => {
  const response = await post("/login", {
    email: `${randomUUID()}@example.com`,
    password: "WrongPassword",
  });

  assert.equal(response.status, 401);

  assert.deepEqual(await response.json(), {
    message: "Invalid email or password",
  });
});

test("Invalid login input returns 400", async () => {
  const response = await post("/login", {
    email: "invalid",
    password: "",
  });

  assert.equal(response.status, 400);
});

// Authentication middleware tests

test("Valid session grants access to current user", async () => {
  assert.ok(sessionCookie);

  const response = await fetch(`${baseUrl}/me`, {
    headers: { Cookie: sessionCookie },
  });

  assert.equal(response.status, 200);

  const user = await response.json();

  assert.equal(user.email, testUser.email);
  assert.ok(user.id);
  assert.ok(user.createdAt);
  assert.equal("passwordHash" in user, false);
});

test("Missing session cookie returns 401", async () => {
  const response = await fetch(`${baseUrl}/me`);

  assert.equal(response.status, 401);
});

test("Invalid session cookie returns 401", async () => {
  const response = await fetch(`${baseUrl}/me`, {
    headers: {
      Cookie: `docstack_session=${"0".repeat(64)}`,
    },
  });

  assert.equal(response.status, 401);
});

// CORS and CSRF tests

test("Approved origin receives credentialed CORS headers", async () => {
  const response = await fetch(`${baseUrl}/me`, {
    headers: {
      Origin: ORIGIN,
      Cookie: sessionCookie,
    },
  });

  assert.equal(
    response.headers.get("access-control-allow-origin"),
    ORIGIN
  );

  assert.equal(
    response.headers.get("access-control-allow-credentials"),
    "true"
  );
});

test("Unapproved origin cannot read credentialed responses", async () => {
  const response = await fetch(`${baseUrl}/me`, {
    headers: {
      Origin: "https://example.com",
    },
  });

  assert.notEqual(
    response.headers.get("access-control-allow-origin"),
    "https://example.com"
  );
});

test("CSRF protection rejects unapproved origins", async () => {
  const response = await post(
    "/logout",
    undefined,
    sessionCookie,
    "https://example.com"
  );

  assert.equal(response.status, 403);
});

test("CSRF protection rejects missing origins", async () => {
  const response = await fetch(`${baseUrl}/logout`, {
    method: "POST",
    headers: {
      Cookie: sessionCookie,
    },
  });

  assert.equal(response.status, 403);
});

// Logout tests

test("Logout revokes session and clears cookie", async () => {
  const response = await post(
    "/logout",
    undefined,
    sessionCookie
  );

  assert.equal(response.status, 204);
  assert.equal(await response.text(), "");

  const cookie = response.headers.get("set-cookie");

  assert.ok(cookie);
  assert.match(cookie, /docstack_session=;/);
});

test("Revoked session cookie cannot be reused", async () => {
  const response = await fetch(`${baseUrl}/me`, {
    headers: {
      Cookie: sessionCookie,
    },
  });

  assert.equal(response.status, 401);
});

test("Unauthenticated logout returns 401", async () => {
  const response = await post("/logout");

  assert.equal(response.status, 401);
});

test("Production login sets a Secure cookie", async () => {
  const previousEnv = process.env.NODE_ENV;

  try {
    process.env.NODE_ENV = "production";

    const response = await post("/login", {
      email: testUser.email,
      password: testUser.password,
    });

    assert.equal(response.status, 200);

    const cookie = response.headers.get("set-cookie");

    assert.ok(cookie);
    assert.match(cookie, /;\s*Secure(?:;|$)/i);
    assert.match(cookie, /HttpOnly/i);
    assert.match(cookie, /SameSite=Lax/i);

  } finally {
    process.env.NODE_ENV = previousEnv;
  }
});

test("Authentication returns 503 when hashing capacity is exhausted", async () => {
  const { hashPassword } = await import(
    "../src/utils/password.js"
  );

  const pending = [
    hashPassword("ConcurrencyTest123!"),
    hashPassword("ConcurrencyTest456!"),
  ];

  try {
    const response = await post("/login", {
      email: testUser.email,
      password: testUser.password,
    });

    assert.equal(response.status, 503);
    assert.equal(response.headers.get("retry-after"), "1");

    assert.deepEqual(await response.json(), {
      message: "Authentication service is busy. Please try again.",
    });
  } finally {
    await Promise.allSettled(pending);
  }
});