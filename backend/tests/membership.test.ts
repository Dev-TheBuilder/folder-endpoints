import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import express from "express";
import type { Server } from "node:http";
import { db } from "../prisma/db.js";
import { membershipErrorHandler, membershipRouter } from "../src/members/routes.js";

// Set MEMBERSHIP_TEST_DATABASE=1 only for a development database.
// The IDs below are unique to this test run, and only its records are removed.
const enabled = process.env.MEMBERSHIP_TEST_DATABASE === "1";
const ids = { owner: randomUUID(), editor: randomUUID(), viewer: randomUUID(), outsider: randomUUID(), workspace: randomUUID() };
let server: Server;
let origin: string;

before(async () => {
  if (!enabled) return;
  for (const [label, id] of Object.entries(ids).filter(([key]) => key !== "workspace")) {
    await db.orm.public.User.create({ id, name: label, email: `${id}@test.invalid`, passwordHash: "test-only" });
  }
  await db.orm.public.Workspace.create({ id: ids.workspace, name: "membership test", ownerId: ids.owner });
  for (const [userId, role] of [[ids.owner, "OWNER"], [ids.editor, "EDITOR"], [ids.viewer, "VIEWER"]] as const) {
    await db.orm.public.WorkspaceMember.create({ workspaceId: ids.workspace, userId, role });
  }
  const app = express();
  app.use(express.json());
  // Test-only identity injection. Production never trusts this header.
  app.use((req, _res, next) => {
    const id = req.header("x-test-user");
    if (id) (req as typeof req & { user?: { id: string } }).user = { id };
    next();
  });
  app.use("/api/v1/workspaces/:workspaceId/members", membershipRouter);
  app.use(membershipErrorHandler);
  server = app.listen(0, "127.0.0.1");
  await new Promise<void>((resolve) => server.once("listening", resolve));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("No test server address");
  origin = `http://127.0.0.1:${address.port}/api/v1/workspaces/${ids.workspace}/members`;
});

after(async () => {
  if (!enabled) return;
  if (server) await new Promise<void>((resolve, reject) => server.close((err) => err ? reject(err) : resolve()));
  await db.orm.public.ActivityLog.where({ workspaceId: ids.workspace }).deleteAll();
  await db.orm.public.WorkspaceMember.where({ workspaceId: ids.workspace }).deleteAll();
  await db.orm.public.Workspace.where({ id: ids.workspace }).delete();
  for (const id of [ids.owner, ids.editor, ids.viewer, ids.outsider]) await db.orm.public.User.where({ id }).delete();
  await db.close();
});

async function request(path = "", user?: string, method = "GET", body?: unknown) {
  return fetch(origin + path, {
    method,
    headers: { ...(user ? { "x-test-user": user } : {}), ...(body ? { "content-type": "application/json" } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
}

test("membership endpoints enforce roles, preserve the owner and log changes", { skip: !enabled }, async () => {
  assert.equal((await request()).status, 401);
  assert.equal((await request("", ids.outsider)).status, 403);
  const listing = await request("", ids.viewer);
  assert.equal(listing.status, 200);
  const list = await listing.json() as Array<{ id: string; name: string; role: string; joinedAt: string }>;
  assert.equal(list.length, 3);
  assert.deepEqual(Object.keys(list[0]!).sort(), ["id", "joinedAt", "name", "role"]);
  assert.equal((await request(`/${ids.viewer}`, ids.editor, "PATCH", { role: "EDITOR" })).status, 403);
  assert.equal((await request(`/${ids.owner}`, ids.owner, "DELETE")).status, 403);
  assert.equal((await request(`/${ids.owner}`, ids.owner, "PATCH", { role: "VIEWER" })).status, 403);
  assert.equal((await request(`/${ids.viewer}`, ids.owner, "PATCH", { role: "OWNER" })).status, 400);
  assert.equal((await request(`/${ids.outsider}`, ids.owner, "DELETE")).status, 404);
  const changed = await request(`/${ids.viewer}`, ids.owner, "PATCH", { role: "EDITOR" });
  assert.equal(changed.status, 200);
  assert.equal((await changed.json() as { role: string }).role, "EDITOR");
  assert.equal((await request(`/${ids.viewer}`, ids.owner, "DELETE")).status, 204);
  assert.equal((await request("", ids.viewer)).status, 403);
  const logs = await db.orm.public.ActivityLog.where({ workspaceId: ids.workspace }).all();
  assert.deepEqual(logs.map((log) => log.actionType).sort(), ["MEMBER_REMOVE", "ROLE_CHANGE"]);
});
