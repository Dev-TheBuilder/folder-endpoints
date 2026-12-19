import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";

if (!process.env.DATABASE_URL || new URL(process.env.DATABASE_URL).pathname !== "/docstack_test") {
  throw new Error("Comparison integration tests require the isolated docstack_test database");
}
process.env.FRONTEND_ORIGIN = "http://localhost:5173";
process.env.NODE_ENV = "test";
const { default: app } = await import("../src/app.js");
const { db } = await import("../src/config/database.js");
const { createSession } = await import("../src/services/session.service.js");

const ids = {
  owner: randomUUID(),
  reader: randomUUID(),
  outsider: randomUUID(),
  workspace: randomUUID(),
  repository: randomUUID()
};
const cookies: Record<string, string> = {};
let server: Server;
let base: string;
let storage: string;

before(async () => {
  storage = await mkdtemp(path.join(tmpdir(), "docstack-comparison-"));
  process.env.DOCSTACK_STORAGE_DIR = storage;
  for (const id of [ids.owner, ids.reader, ids.outsider]) {
    await db.orm.public.User.create({ id, name: "Comparison test", email: `${id}@test.invalid`, passwordHash: "test" });
    cookies[id] = `docstack_session=${(await createSession(id)).token}`;
  }
  await db.orm.public.Workspace.create({ id: ids.workspace, name: "Comparison tests", ownerId: ids.owner });
  await db.orm.public.Repository.create({ id: ids.repository, name: "Comparison test repository", workspaceId: ids.workspace, description: null });
  for (const [userId, role] of [[ids.owner, "OWNER"], [ids.reader, "VIEWER"]] as const) {
    await db.orm.public.WorkspaceMember.create({ workspaceId: ids.workspace, userId, role });
  }
  server = app.listen(0, "127.0.0.1");
  await new Promise<void>((resolve, reject) => { server.once("listening", resolve); server.once("error", reject); });
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/v1`;
});

after(async () => {
  try {
    if (server) await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
    const files = await db.orm.public.File.where({ repositoryId: ids.repository }).all();
    for (const file of files) {
      await db.orm.public.File.where({ id: file.id }).update({ currentVersionId: null });
      await db.orm.public.FileVersion.where({ fileId: file.id }).deleteAll();
      await db.orm.public.File.where({ id: file.id }).delete();
    }
    await db.orm.public.ActivityLog.where({ workspaceId: ids.workspace }).deleteAll();
    await db.orm.public.WorkspaceMember.where({ workspaceId: ids.workspace }).deleteAll();
    await db.orm.public.Repository.where({ id: ids.repository }).delete();
    await db.orm.public.Workspace.where({ id: ids.workspace }).delete();
    for (const id of [ids.owner, ids.reader, ids.outsider]) await db.orm.public.User.where({ id }).delete();
  } finally {
    await db.close();
    if (storage) await rm(storage, { recursive: true, force: true });
  }
});

function headers(userId: string) {
  return { Origin: "http://localhost:5173", Cookie: cookies[userId]! };
}

async function uploadFile(userId: string, content: string, filename = "document.txt") {
  const form = new FormData();
  form.set("file", new Blob([content]), filename);
  const response = await fetch(`${base}/repositories/${ids.repository}/files`, {
    method: "POST",
    headers: headers(userId),
    body: form
  });
  if (response.status !== 201) throw new Error(`File upload failed with ${response.status}: ${await response.text()}`);
  return await response.json() as { file: { id: string }; version: { id: string } };
}

async function uploadVersion(userId: string, fileId: string, baseVersionId: string, content: string, filename = "document.txt") {
  const form = new FormData();
  form.set("file", new Blob([content]), filename);
  form.set("baseVersionId", baseVersionId);
  const response = await fetch(`${base}/files/${fileId}/versions`, {
    method: "POST",
    headers: headers(userId),
    body: form
  });
  if (response.status !== 201) throw new Error(`Version upload failed with ${response.status}: ${await response.text()}`);
  return await response.json() as { id: string };
}

function compare(fileId: string, from: string, to: string, userId = ids.reader) {
  return fetch(`${base}/files/${fileId}/compare?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`, {
    headers: headers(userId)
  });
}

test("comparison endpoint handles authorized TXT diffs and expected errors", async () => {
  const firstFile = await uploadFile(ids.owner, "top\nrepeat\nrepeat\nend");
  const secondVersion = await uploadVersion(ids.owner, firstFile.file.id, firstFile.version.id, "top\nrepeat\nend");
  const otherFile = await uploadFile(ids.owner, "another file");
  const pdf = await uploadFile(ids.owner, "%PDF-1.7 initial", "report.pdf");
  const pdfSecond = await uploadVersion(ids.owner, pdf.file.id, pdf.version.id, "%PDF-1.7 updated", "report.pdf");

  const successful = await compare(firstFile.file.id, firstFile.version.id, secondVersion.id);
  assert.equal(successful.status, 200);
  const body = await successful.json() as {
    ok: boolean;
    result: { unchanged: string[]; removed: string[]; added: string[]; minimal: boolean };
  };
  assert.equal(body.ok, true);
  assert.deepEqual(body.result.unchanged, ["top", "repeat", "end"]);
  assert.deepEqual(body.result.removed, ["repeat"]);
  assert.deepEqual(body.result.added, []);
  assert.equal(body.result.minimal, true);

  assert.equal((await compare(firstFile.file.id, "missing-version", secondVersion.id)).status, 404);
  assert.equal((await compare(firstFile.file.id, firstFile.version.id, otherFile.version.id)).status, 400);
  const unsupported = await compare(pdf.file.id, pdf.version.id, pdfSecond.id);
  assert.equal(unsupported.status, 415);
  assert.equal((await compare(firstFile.file.id, firstFile.version.id, secondVersion.id, ids.outsider)).status, 403);
  assert.equal((await fetch(`${base}/files/${firstFile.file.id}/compare?from=${firstFile.version.id}&to=${secondVersion.id}`)).status, 401);
  assert.equal((await fetch(`${base}/files/${firstFile.file.id}/compare?from=${firstFile.version.id}`, { headers: headers(ids.reader) })).status, 400);
});
