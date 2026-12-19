import { Router } from "express";
import { compareVersions } from "../controllers/comparison.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.use(requireAuth);
router.get("/files/:fileId/compare", compareVersions);

export default router;
