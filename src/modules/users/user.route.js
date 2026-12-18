import express from "express";
import verifyJWT from "../../middleware/verifyJWT.js";
import verifyActiveUser from "../../middleware/verifyActiveUser.js";
import { getMyProfile, updateMyProfile } from "./user.controller.js";

const router = express.Router();

router.get("/me", verifyJWT, verifyActiveUser, getMyProfile);

router.patch("/me", verifyJWT, verifyActiveUser, updateMyProfile);

export default router;
