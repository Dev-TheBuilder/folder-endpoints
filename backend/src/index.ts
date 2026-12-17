import express from "express";
import cors from "cors";
import { membershipErrorHandler, membershipRouter } from "./members/routes.js";

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

// Mount the session and CSRF middleware before this router once auth is merged.
app.use("/api/v1/workspaces/:workspaceId/members", membershipRouter);
app.use(membershipErrorHandler);

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
