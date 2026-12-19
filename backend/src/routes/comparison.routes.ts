import { Router } from "express";
import { compareVersions } from "../controllers/comparison.controller.js";

const router = Router();

router.post("/comparison/sample", compareVersions);

export default router;