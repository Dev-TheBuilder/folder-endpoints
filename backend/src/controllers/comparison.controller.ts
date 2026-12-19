import type { Request, Response } from "express";
import { compareSavedVersions } from "../services/comparison.service.js";
import { getFileForUser, readVersionContent } from "../versions/service.js";

export async function compareVersions(req: Request, res: Response): Promise<void> {
  const { fileId } = req.params;
  const { from, to } = req.query;

  if (typeof fileId !== "string" || !fileId.trim()) {
    res.status(400).json({ error: { code: "INVALID_INPUT", message: "Please provide a file ID" } });
    return;
  }

  if (
    typeof from !== "string" ||
    typeof to !== "string" ||
    !from.trim() ||
    !to.trim()
  ) {
    res.status(400).json({ error: { code: "INVALID_INPUT", message: "Please provide both version IDs" } });
    return;
  }

  const actorId = req.user?.id;
  if (!actorId) {
    res.status(401).json({ error: { code: "UNAUTHENTICATED", message: "Authentication required" } });
    return;
  }

  // Confirm access to the file in the path before resolving arbitrary version IDs.
  await getFileForUser(fileId, actorId);
  const [first, second] = await Promise.all([
    readVersionContent(from, actorId),
    readVersionContent(to, actorId)
  ]);

  const comparison = compareSavedVersions(fileId, first, second);
  if (!comparison.ok) {
    res.status(comparison.error.code === "UNSUPPORTED_FORMAT" ? 415 : 400).json(comparison);
    return;
  }

  res.status(200).json(comparison);
}
