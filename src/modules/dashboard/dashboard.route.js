import express from "express";
import verifyJWT from "../../middleware/verifyJWT.js";
import verifyActiveUser from "../../middleware/verifyActiveUser.js";
import verifyRole from "../../middleware/verifyRole.js";
import { getDashboardStatistics } from "./dashboard.controller.js";

const router = express.Router();

router.get(
  "/stats",
  verifyJWT,
  verifyActiveUser,
  verifyRole("admin", "volunteer"),
  getDashboardStatistics,
);

export default router;
