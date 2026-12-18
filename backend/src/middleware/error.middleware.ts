import type {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  PasswordHashBusyError,
} from "../utils/password.js";

export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  next: NextFunction
): void {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof PasswordHashBusyError) {
    res.set("Retry-After", "1");

    res.status(503).json({
      message: "Authentication service is busy. Please try again.",
    });
    return;
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "type" in error
  ) {
    if (error.type === "entity.parse.failed") {
      res.status(400).json({
        message: "Invalid JSON body",
      });
      return;
    }

    if (error.type === "entity.too.large") {
      res.status(413).json({
        message: "Request body is too large",
      });
      return;
    }
  }

  console.error(
    "Unexpected backend error:",
    error instanceof Error ? error.name : "UnknownError"
  );

  res.status(500).json({
    message: "Internal server error",
  });
}