import express from "express";
import verifyJWT from "../../middleware/verifyJWT.js";
import verifyActiveUser from "../../middleware/verifyActiveUser.js";
import verifyRole from "../../middleware/verifyRole.js";
import {
  getMyProfile,
  updateMyProfile,
  getAllUsers,
  updateUserStatusByAdmin,
  updateUserRoleByAdmin,
  searchDonorsController,
} from "./user.controller.js";

const router = express.Router();

router.get("/search", searchDonorsController);

router.get("/me", verifyJWT, verifyActiveUser, getMyProfile);

router.patch("/me", verifyJWT, verifyActiveUser, updateMyProfile);

router.get("/", verifyJWT, verifyActiveUser, verifyRole("admin"), getAllUsers);

router.patch(
  "/:id/status",
  verifyJWT,
  verifyActiveUser,
  verifyRole("admin"),
  updateUserStatusByAdmin,
);

router.patch(
  "/:id/role",
  verifyJWT,
  verifyActiveUser,
  verifyRole("admin"),
  updateUserRoleByAdmin,
);

export default router;
