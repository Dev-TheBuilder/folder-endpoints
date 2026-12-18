import { z } from "zod";

export const createInvitationSchema = z.object({
  email: z.string()
    .trim()
    .toLowerCase()
    .email("Invalid email address")
    .max(254, "Email is too long"),
  role: z.enum(["EDITOR", "VIEWER"]),
}).strict();

export const acceptInvitationSchema = z.object({
  token: z.string()
    .regex(/^[a-f0-9]{64}$/, "Invalid invitation token"),
}).strict();

export type CreateInvitationInput = z.infer<typeof createInvitationSchema>;
export type AcceptInvitationInput = z.infer<typeof acceptInvitationSchema>;