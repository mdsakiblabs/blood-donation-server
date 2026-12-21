import express from "express";
import verifyJWT from "../../middleware/verifyJWT.js";
import verifyActiveUser from "../../middleware/verifyActiveUser.js";
import {
  createDonation,
  getPendingDonations,
  getMyDonations,
  getDonationDetails,
  getAllDonations,
  updateDonation,
  deleteDonation,
  acceptDonation,
} from "./donation.controller.js";
import verifyRole from "../../middleware/verifyRole.js";

const router = express.Router();

router.get("/my", verifyJWT, verifyActiveUser, getMyDonations);

router.get(
  "/all",
  verifyJWT,
  verifyActiveUser,
  verifyRole("admin", "volunteer"),
  getAllDonations,
);

router.patch(
  "/:id/accept",
  verifyJWT,
  verifyActiveUser,
  verifyRole("donor"),
  acceptDonation,
);

router.patch(
  "/:id",
  verifyJWT,
  verifyActiveUser,
  verifyRole("donor", "admin", "volunteer"),
  updateDonation,
);

router.delete(
  "/:id",
  verifyJWT,
  verifyActiveUser,
  verifyRole("donor", "admin"),
  deleteDonation,
);

router.get("/:id", verifyJWT, verifyActiveUser, getDonationDetails);

router.get("/", getPendingDonations);

router.post(
  "/",
  verifyJWT,
  verifyActiveUser,
  verifyRole("donor", "admin"),
  createDonation,
);

export default router;
