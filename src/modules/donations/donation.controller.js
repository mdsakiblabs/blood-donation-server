import {
  createDonationRequest,
  getPendingDonationRequests,
  getMyDonationRequests,
  getDonationRequestById,
  getAllDonationRequests,
  updateDonationRequest,
  deleteDonationRequest,
  acceptDonationRequest,
} from "./donation.service.js";
import { ObjectId } from "mongodb";

const createDonation = async (req, res, next) => {
  try {
    const {
      recipientName,
      recipientDistrict,
      recipientUpazila,
      hospitalName,
      fullAddress,
      bloodGroup,
      donationDate,
      donationTime,
      requestMessage,
    } = req.body;

    if (
      !recipientName ||
      !recipientDistrict ||
      !recipientUpazila ||
      !hospitalName ||
      !fullAddress ||
      !bloodGroup ||
      !donationDate ||
      !donationTime
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required donation request fields",
      });
    }

    const validBloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

    if (!validBloodGroups.includes(bloodGroup)) {
      return res.status(400).json({
        success: false,
        message: "Invalid blood group",
      });
    }

    const requestData = {
      requesterId: req.currentUser._id,
      requesterName: req.currentUser.name,
      requesterEmail: req.currentUser.email,
      recipientName,
      recipientDistrict,
      recipientUpazila,
      hospitalName,
      fullAddress,
      bloodGroup,
      donationDate,
      donationTime,
      requestMessage: requestMessage || "",
    };

    const result = await createDonationRequest(requestData);

    res.status(201).json({
      success: true,
      message: "Donation request created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getPendingDonations = async (req, res, next) => {
  try {
    const result = await getPendingDonationRequests();

    res.status(200).json({
      success: true,
      message: "Pending donation requests fetched successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getMyDonations = async (req, res, next) => {
  try {
    const result = await getMyDonationRequests(req.currentUser._id);

    res.status(200).json({
      success: true,
      message: "Your donation requests fetched successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getDonationDetails = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid donation request ID",
      });
    }

    const result = await getDonationRequestById(id);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Donation request not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Donation request details fetched successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getAllDonations = async (req, res, next) => {
  try {
    const result = await getAllDonationRequests();

    res.status(200).json({
      success: true,
      message: "All donation requests fetched successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const acceptDonation = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid donation request ID",
      });
    }

    const currentUser = req.currentUser;
    const existingRequest = await getDonationRequestById(id);

    if (!existingRequest) {
      return res.status(404).json({
        success: false,
        message: "Donation request not found",
      });
    }

    if (String(existingRequest.requesterId) === String(currentUser._id)) {
      return res.status(400).json({
        success: false,
        message: "You cannot accept your own donation request",
      });
    }

    const result = await acceptDonationRequest(id, currentUser);

    if (!result) {
      return res.status(409).json({
        success: false,
        message: "This donation request is no longer available",
      });
    }

    res.status(200).json({
      success: true,
      message: "You have successfully accepted this donation request",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const updateDonation = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid donation request ID",
      });
    }

    const existingRequest = await getDonationRequestById(id);

    if (!existingRequest) {
      return res.status(404).json({
        success: false,
        message: "Donation request not found",
      });
    }

    const currentUser = req.currentUser;
    const { role } = currentUser;

    const allowedStatuses = ["pending", "inprogress", "done", "canceled"];

    const allowedFields = [
      "recipientName",
      "recipientDistrict",
      "recipientUpazila",
      "hospitalName",
      "fullAddress",
      "bloodGroup",
      "donationDate",
      "donationTime",
      "requestMessage",
    ];

    const updateData = {};

    const submittedFields = Object.keys(req.body);

    if (role === "volunteer") {
      if (submittedFields.length !== 1 || submittedFields[0] !== "status") {
        return res.status(403).json({
          success: false,
          message: "Volunteers can only update donation status",
        });
      }
      const allowedTransitions = {
        pending: ["inprogress"],
        inprogress: ["done", "canceled"],
        done: [],
        canceled: [],
      };

      const nextStatuses = allowedTransitions[existingRequest.status] || [];

      if (!nextStatuses.includes(req.body.status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid donation status transition",
        });
      }

      updateData.status = req.body.status;
    } else if (role === "donor") {
      if (String(existingRequest.requesterId) !== String(currentUser._id)) {
        return res.status(403).json({
          success: false,
          message: "You can only update your own donation requests",
        });
      }

      for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
          updateData[field] = req.body[field];
        }
      }

      if (req.body.status !== undefined) {
        if (
          existingRequest.status !== "inprogress" ||
          !["done", "canceled"].includes(req.body.status)
        ) {
          return res.status(400).json({
            success: false,
            message:
              "You can only mark an in-progress donation as done or canceled",
          });
        }

        updateData.status = req.body.status;
      }
    } else if (role === "admin") {
      for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
          updateData[field] = req.body[field];
        }
      }

      if (req.body.status !== undefined) {
        if (!allowedStatuses.includes(req.body.status)) {
          return res.status(400).json({
            success: false,
            message: "Invalid donation status",
          });
        }

        updateData.status = req.body.status;
      }
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
    }

    if (
      updateData.bloodGroup &&
      !["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].includes(
        updateData.bloodGroup,
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid blood group",
      });
    }

    const result = await updateDonationRequest(id, updateData);

    res.status(200).json({
      success: true,
      message: "Donation request updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const deleteDonation = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid donation request ID",
      });
    }

    const existingRequest = await getDonationRequestById(id);

    if (!existingRequest) {
      return res.status(404).json({
        success: false,
        message: "Donation request not found",
      });
    }

    const currentUser = req.currentUser;

    if (
      currentUser.role !== "admin" &&
      String(existingRequest.requesterId) !== String(currentUser._id)
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only delete your own donation requests",
      });
    }

    await deleteDonationRequest(id);

    res.status(200).json({
      success: true,
      message: "Donation request deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

export {
  createDonation,
  getPendingDonations,
  getMyDonations,
  getDonationDetails,
  getAllDonations,
  updateDonation,
  deleteDonation,
  acceptDonation,
};
