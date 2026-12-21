import express from "express";
import verifyJWT from "../../middleware/verifyJWT.js";
import verifyActiveUser from "../../middleware/verifyActiveUser.js";
import verifyRole from "../../middleware/verifyRole.js";

import {
  createCheckoutSession,
  getMyFunding,
  getAllFunding,
} from "./funding.controller.js";

const router = express.Router();

router.post(
  "/create-checkout-session",
  verifyJWT,
  verifyActiveUser,
  verifyRole("donor"),
  createCheckoutSession,
);

router.get(
  "/my",
  verifyJWT,
  verifyActiveUser,
  verifyRole("donor"),
  getMyFunding,
);

router.get(
  "/all",
  verifyJWT,
  verifyActiveUser,
  verifyRole("admin", "volunteer"),
  getAllFunding,
);

export default router;
