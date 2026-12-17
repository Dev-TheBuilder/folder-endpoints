import { randomBytes, createHash } from "node:crypto";
import { db } from "../config/database.js";

const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

export function hashSessionToken(token: string): string {
  return createHash("sha256")
    .update(token)
    .digest("hex");
}

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("hex");

  const tokenHash = hashSessionToken(token);

  const expiresAt = new Date(
    Date.now() + SESSION_DURATION_MS
  );

  await db.orm.public.Session.create({
    userId,
    tokenHash,
    expiresAt,
    revokedAt: null,
  });

  return {
    token,
    expiresAt,
  };
}

export async function validateSession(token: string) {
  if (!/^[a-f0-9]{64}$/.test(token)) {
    return null;
  }

  const tokenHash = hashSessionToken(token);

  const session = await db.orm.public.Session
    .where({ tokenHash })
    .first();

  if (!session) {
    return null;
  }

  if (session.revokedAt !== null) {
    return null;
  }

  if (new Date(session.expiresAt).getTime() <= Date.now()) {
    return null;
  }

  const user = await db.orm.public.User
    .where({ id: session.userId })
    .first();

  if (!user) {
    return null;
  }

  return {
    sessionId: session.id,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    },
  };
}

export async function revokeSession(token: string): Promise<void> {
  if (!/^[a-f0-9]{64}$/.test(token)) {
    return;
  }

  const tokenHash = hashSessionToken(token);

  await db.orm.public.Session
    .where({ tokenHash, revokedAt: null })
    .updateAll({
      revokedAt: new Date(),
    });
}