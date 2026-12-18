import { z } from "zod";

export const registerSchema = z.object({
  name: z.string()
    .trim()
    .min(1, "Name is required")
    .max(100, "Name is too long"),

  email: z.string()
    .trim()
    .toLowerCase()
    .email("Invalid email address")
    .max(254, "Email is too long"),

  password: z.string()
    .min(15, "Password must contain at least 15 characters")
    .max(128, "Password is too long"),
}).strict();

export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string()
    .trim()
    .toLowerCase()
    .email("Invalid email address")
    .max(254, "Email is too long"),

  password: z.string()
    .min(1, "Password is required")
    .max(128, "Password is too long"),
}).strict();

export type LoginInput = z.infer<typeof loginSchema>;