import express from "express";
import verifyJWT from "../../middleware/verifyJWT.js";
import verifyActiveUser from "../../middleware/verifyActiveUser.js";
import verifyRole from "../../middleware/verifyRole.js";
import { createCheckoutSession, getMyFunding } from "./funding.controller.js";

const router = express.Router();

router.use(verifyJWT, verifyActiveUser, verifyRole("donor"));

router.post("/create-checkout-session", createCheckoutSession);

router.get("/my", getMyFunding);

export default router;
