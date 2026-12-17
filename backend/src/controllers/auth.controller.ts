import type { Request, Response, NextFunction } from "express";
import {
  registerSchema,
  loginSchema,
} from "../validators/auth.validator.js";
import {
  registerUser,
  loginUser,
  DuplicateEmailError,
  InvalidCredentialsError,
} from "../services/auth.service.js";
import {
  createSession,
  revokeSession,
} from "../services/session.service.js";

import { getSessionToken } from "../middleware/auth.middleware.js";

export async function register(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const result = registerSchema.safeParse(req.body);

  if (!result.success) {
    res.status(400).json({
      message: "Invalid registration data",
      errors: result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
    return;
  }

  try {
    const user = await registerUser(result.data);

    res.status(201).json(user);
  } catch (error) {
    if (error instanceof DuplicateEmailError) {
      res.status(409).json({
        message: "Email is already registered",
      });
      return;
    }

    next(error);
  }
}

export async function login(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const result = loginSchema.safeParse(req.body);

  if (!result.success) {
    res.status(400).json({
      message: "Invalid login data",
      errors: result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
    return;
  }

  try {
    const user = await loginUser(result.data);

    const session = await createSession(user.id);

    res.cookie("docstack_session", session.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      expires: session.expiresAt,
      path: "/",
    });

    res.set("Cache-Control", "no-store");
    res.status(200).json(user);

  } catch (error) {
    if (error instanceof InvalidCredentialsError) {
      res.status(401).json({
        message: "Invalid email or password",
      });
      return;
    }

    next(error);
  }
}

export function getCurrentUser(
  req: Request,
  res: Response
): void {
  if (!req.user) {
    res.status(401).json({
      message: "Authentication required",
    });
    return;
  }

  res.status(200).json(req.user);
}

export async function logout(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = getSessionToken(req);

    if (!token) {
      res.status(401).json({
        message: "Authentication required",
      });
      return;
    }

    await revokeSession(token);

    res.clearCookie("docstack_session", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    res.set("Cache-Control", "no-store");
    res.status(204).end();

  } catch (error) {
    next(error);
  }
}