import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { validateSession } from "../services/session.service.js";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        name: string;
        email: string;
      };
      sessionId?: string;
    }
  }
}

export function getSessionToken(req: Request): string | null {
  const cookieHeader = req.headers.cookie;

  if (!cookieHeader) {
    return null;
  }

  const matches = cookieHeader
    .split(";")
    .map((cookie) => cookie.trim())
    .filter((cookie) => cookie.startsWith("docstack_session="));

  if (matches.length !== 1) {
    return null;
  }

  const token = matches[0]?.slice("docstack_session=".length);

  return token && /^[a-f0-9]{64}$/.test(token)
    ? token
    : null;
}

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  res.set("Cache-Control", "no-store");

  try {
    const token = getSessionToken(req);

    if (!token) {
      res.status(401).json({
        message: "Authentication required",
      });
      return;
    }

    const session = await validateSession(token);

    if (!session) {
      res.status(401).json({
        message: "Invalid or expired session",
      });
      return;
    }

    req.user = session.user;
    req.sessionId = session.sessionId;

    next();
  } catch (error) {
    next(error);
  }
}