import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware.js";
import {
  createWorkspaceController,
  listWorkspacesController,
  getWorkspaceController,
} from "../controllers/workspace.controller.js";

const router = Router();

router.post("/workspaces", requireAuth, createWorkspaceController);

router.get("/workspaces", requireAuth, listWorkspacesController);

router.get("/workspaces/:workspaceId", requireAuth, getWorkspaceController);

export default router;
