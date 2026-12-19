import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

// Local development adapter. Keep this directory persistent and private in deployment.
function storageRoot(): string {
  return path.resolve(process.env.DOCSTACK_STORAGE_DIR || ".data/versions");
}
function objectPath(key: string): string {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(key)) {
    throw new Error("Invalid storage key");
  }
  return path.join(storageRoot(), key);
}
export async function storeVersionContent(content: Buffer): Promise<string> {
  await mkdir(storageRoot(), { recursive: true, mode: 0o700 });
  const key = randomUUID();
  await writeFile(objectPath(key), content, { flag: "wx", mode: 0o600 });
  return key;
}
export async function readVersionContentByKey(key: string): Promise<Buffer> {
  return readFile(objectPath(key));
}
export async function removeUnreferencedVersionContent(key: string): Promise<void> {
  await unlink(objectPath(key));
}
