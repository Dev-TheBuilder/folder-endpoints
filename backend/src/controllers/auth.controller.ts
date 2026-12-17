import type { Request, Response, NextFunction } from "express";
import { registerSchema } from "../validators/auth.validator.js";
import {
  registerUser,
  DuplicateEmailError,
} from "../services/auth.service.js";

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