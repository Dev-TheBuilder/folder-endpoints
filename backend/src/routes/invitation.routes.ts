import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware.js";
import {
  createInvitationController,
  listPendingInvitationsController,
  revokeInvitationController,
  acceptInvitationController,
} from "../controllers/invitation.controller.js";

const router = Router();

router.post(
  "/workspaces/:workspaceId/invitations",
  requireAuth,
  createInvitationController
);

router.get(
  "/workspaces/:workspaceId/invitations",
  requireAuth,
  listPendingInvitationsController
);

router.delete(
  "/workspaces/:workspaceId/invitations/:invitationId",
  requireAuth,
  revokeInvitationController
);

router.post(
  "/invitations/accept",
  requireAuth,
  acceptInvitationController
);

export default router;