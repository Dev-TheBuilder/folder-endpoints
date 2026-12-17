import type {
  Request,
  Response,
  NextFunction,
} from "express";

const SAFE_METHODS = new Set([
  "GET",
  "HEAD",
  "OPTIONS",
]);

export function csrfProtection(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (SAFE_METHODS.has(req.method)) {
    next();
    return;
  }

  const allowedOrigin = process.env.FRONTEND_ORIGIN;
  const origin = req.get("Origin");

  if (!allowedOrigin || origin !== allowedOrigin) {
    res.status(403).json({
      message: "Request origin not allowed",
    });
    return;
  }

  next();
}