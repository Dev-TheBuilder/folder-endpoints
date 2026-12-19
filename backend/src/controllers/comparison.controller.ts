import type { Request, Response } from "express";
import { compareText } from "../services/comparison.service.js";

export function compareVersions(req: Request, res: Response) {
  const { version1, version2 } = req.body;

  if (typeof version1 !== "string" || typeof version2 !== "string") {
    res.status(400).json({
      message: "Both versions must be text"
    });
    return;
  }

  res.json(compareText(version1, version2));
}