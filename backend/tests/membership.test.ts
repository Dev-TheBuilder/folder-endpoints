import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl || new URL(databaseUrl).pathname !== "/docstack_test") {
  throw new Error("Membership tests must use the isolated docstack_test database");
}
const origin = "http://localhost:5173";
process.env.FRONTEND_ORIGIN = origin;
process.env.NODE_ENV = "test";
const { default: app } = await import("../src/app.js");
const { db } = await import("../src/config/database.js");
const { createSession } = await import("../src/services/session.service.js");
const ids = { owner: randomUUID(), editor: randomUUID(), viewer: randomUUID(), outsider: randomUUID(), workspace: randomUUID(), otherWorkspace: randomUUID() };
const users = [ids.owner, ids.editor, ids.viewer, ids.outsider];
const cookies: Record<string, string> = {};
let server: Server;
let baseUrl: string;

before(async () => {
  for (const id of users) {
    await db.orm.public.User.create({ id, name: `test-${id}`, email: `${id}@test.invalid`, passwordHash: "test-only" });
    const session = await createSession(id);
    cookies[id] = `docstack_session=${session.token}`;
  }
  await db.orm.public.Workspace.create({ id: ids.workspace, name: "membership test", ownerId: ids.owner });
  await db.orm.public.Workspace.create({ id: ids.otherWorkspace, name: "other workspace", ownerId: ids.editor });
  for (const [workspaceId, userId, role] of [[ids.workspace, ids.owner, "OWNER"], [ids.workspace, ids.editor, "EDITOR"], [ids.workspace, ids.viewer, "VIEWER"], [ids.otherWorkspace, ids.editor, "OWNER"], [ids.otherWorkspace, ids.owner, "VIEWER"]] as const) {
    await db.orm.public.WorkspaceMember.create({ workspaceId, userId, role });
  }
  server = app.listen(0, "127.0.0.1");
  await new Promise<void>((resolve, reject) => { server.once("listening", resolve); server.once("error", reject); });
  baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/v1/workspaces`;
});

after(async () => {
  try {
    if (server) await new Promise<void>((resolve, reject) => server.close((err) => err ? reject(err) : resolve()));
    for (const workspaceId of [ids.workspace, ids.otherWorkspace]) {
      await db.orm.public.ActivityLog.where({ workspaceId }).deleteAll();
      await db.orm.public.WorkspaceMember.where({ workspaceId }).deleteAll();
      await db.orm.public.Workspace.where({ id: workspaceId }).delete();
    }
    for (const id of users) await db.orm.public.User.where({ id }).delete();
  } finally { await db.close(); }
});

function request(workspaceId: string, path = "", user?: string, method = "GET", body?: unknown, requestOrigin = origin) {
  return fetch(`${baseUrl}/${workspaceId}/members${path}`, {
    method,
    headers: { Origin: requestOrigin, ...(user ? { Cookie: cookies[user]! } : {}), ...(body !== undefined ? { "Content-Type": "application/json" } : {}) },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
}

test("membership uses real sessions, workspace-specific roles and transactional activity", async () => {
  assert.equal((await request(ids.workspace)).status, 401);
  assert.equal((await request(ids.workspace, "", ids.outsider)).status, 403);
  const listing = await request(ids.workspace, "", ids.viewer);
  assert.equal(listing.status, 200);
  const list = await listing.json() as Array<{ id: string; name: string; role: string; joinedAt: string }>;
  assert.equal(list.length, 3);
  assert.deepEqual(Object.keys(list[0]!).sort(), ["id", "joinedAt", "name", "role"]);
  // A user who owns one workspace is only a viewer in the other.
  assert.equal((await request(ids.otherWorkspace, `/${ids.editor}`, ids.owner, "DELETE")).status, 403);
  assert.equal((await request(ids.workspace, `/${ids.viewer}`, ids.editor, "PATCH", { role: "EDITOR" })).status, 403);
  assert.equal((await request(ids.workspace, `/${ids.owner}`, ids.owner, "DELETE")).status, 403);
  assert.equal((await request(ids.workspace, `/${ids.owner}`, ids.owner, "PATCH", { role: "VIEWER" })).status, 403);
  assert.equal((await request(ids.workspace, `/${ids.viewer}`, ids.owner, "PATCH", { role: "OWNER" })).status, 400);
  assert.equal((await request(ids.workspace, `/${ids.outsider}`, ids.owner, "DELETE")).status, 404);
  assert.equal((await request(ids.workspace, `/${ids.viewer}`, ids.owner, "PATCH", { role: "EDITOR" }, "https://bad.example")).status, 403);
  const changed = await request(ids.workspace, `/${ids.viewer}`, ids.owner, "PATCH", { role: "EDITOR" });
  assert.equal(changed.status, 200);
  assert.equal((await changed.json() as { role: string }).role, "EDITOR");
  assert.equal((await request(ids.workspace, `/${ids.viewer}`, ids.owner, "DELETE")).status, 204);
  assert.equal((await request(ids.workspace, "", ids.viewer)).status, 403);
  const logs = await db.orm.public.ActivityLog.where({ workspaceId: ids.workspace }).all();
  assert.deepEqual(logs.map((log) => log.actionType).sort(), ["MEMBER_REMOVE", "ROLE_CHANGE"]);
});
