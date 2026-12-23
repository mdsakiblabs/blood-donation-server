import express from "express";
import verifyJWT from "../../middleware/verifyJWT.js";
import verifyActiveUser from "../../middleware/verifyActiveUser.js";
import verifyRole from "../../middleware/verifyRole.js";
import {
  getDashboardStatistics,
  getDonationStatisticsController,
} from "./dashboard.controller.js";

const router = express.Router();

router.use(verifyJWT, verifyActiveUser, verifyRole("admin", "volunteer"));

router.get("/stats", getDashboardStatistics);

router.get("/donation-statistics", getDonationStatisticsController);

export default router;
