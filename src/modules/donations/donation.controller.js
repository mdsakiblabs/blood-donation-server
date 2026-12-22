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

// Shared validation helpers
const validBloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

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

const allowedStatuses = ["pending", "inprogress", "done", "canceled"];

const isValidRequestBody = (body) => {
  return body !== null && typeof body === "object" && !Array.isArray(body);
};

const getTodayDate = () => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find((part) => part.type === "year").value;
  const month = parts.find((part) => part.type === "month").value;
  const day = parts.find((part) => part.type === "day").value;

  return `${year}-${month}-${day}`;
};

const isValidDonationDate = (date) => {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const parsedDate = new Date(`${date}T00:00:00.000Z`);

  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== date
  ) {
    return false;
  }

  return date >= getTodayDate();
};

// Create donation request
const createDonation = async (req, res, next) => {
  try {
    if (!isValidRequestBody(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request body",
      });
    }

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

    const requiredFields = {
      recipientName,
      recipientDistrict,
      recipientUpazila,
      hospitalName,
      fullAddress,
      bloodGroup,
      donationDate,
      donationTime,
    };

    for (const [field, value] of Object.entries(requiredFields)) {
      if (typeof value !== "string" || !value.trim()) {
        return res.status(400).json({
          success: false,
          message: `${field} must be a non-empty string`,
        });
      }
    }

    if (requestMessage !== undefined && typeof requestMessage !== "string") {
      return res.status(400).json({
        success: false,
        message: "requestMessage must be a string",
      });
    }

    if (!validBloodGroups.includes(bloodGroup)) {
      return res.status(400).json({
        success: false,
        message: "Invalid blood group",
      });
    }

    if (!isValidDonationDate(donationDate)) {
      return res.status(400).json({
        success: false,
        message: "Donation date must be a valid current or future date",
      });
    }

    const requestData = {
      requesterId: req.currentUser._id,
      requesterName: req.currentUser.name,
      requesterEmail: req.currentUser.email,
      recipientName: recipientName.trim(),
      recipientDistrict: recipientDistrict.trim(),
      recipientUpazila: recipientUpazila.trim(),
      hospitalName: hospitalName.trim(),
      fullAddress: fullAddress.trim(),
      bloodGroup,
      donationDate,
      donationTime: donationTime.trim(),
      requestMessage: requestMessage?.trim() || "",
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

// Get pending donation requests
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

// Get current user's donation requests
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

// Get donation request details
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

// Get all donation requests (Admin and Volunteer)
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

// Accept a donation request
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

// Update donation request
const updateDonation = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidRequestBody(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request body",
      });
    }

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

    const updateData = {};
    const submittedFields = Object.keys(req.body);

    // Check permitted fields according to role
    const permittedFields =
      role === "volunteer"
        ? ["status"]
        : role === "donor" || role === "admin"
          ? [...allowedFields, "status"]
          : [];

    const invalidFields = submittedFields.filter(
      (field) => !permittedFields.includes(field),
    );

    if (invalidFields.length > 0) {
      return res.status(role === "volunteer" ? 403 : 400).json({
        success: false,
        message:
          role === "volunteer"
            ? "Volunteers can only update donation status"
            : `Invalid update fields: ${invalidFields.join(", ")}`,
      });
    }

    // Volunteer permissions
    if (role === "volunteer") {
      const allowedTransitions = {
        pending: ["inprogress"],
        inprogress: ["done", "canceled"],
        done: [],
        canceled: [],
      };

      const nextStatuses = allowedTransitions[existingRequest.status] || [];

      if (
        submittedFields.length !== 1 ||
        submittedFields[0] !== "status" ||
        !nextStatuses.includes(req.body.status)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid donation status transition",
        });
      }

      updateData.status = req.body.status;
    }

    // Donor permissions
    else if (role === "donor") {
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
    }

    // Admin permissions
    else if (role === "admin") {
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

    // Validate update values
    for (const [field, value] of Object.entries(updateData)) {
      if (field === "status") continue;

      if (typeof value !== "string") {
        return res.status(400).json({
          success: false,
          message: `${field} must be a string`,
        });
      }

      if (field !== "requestMessage" && !value.trim()) {
        return res.status(400).json({
          success: false,
          message: `${field} cannot be empty`,
        });
      }

      updateData[field] = value.trim();
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
    }

    // Validate blood group
    if (
      updateData.bloodGroup &&
      !validBloodGroups.includes(updateData.bloodGroup)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid blood group",
      });
    }

    // Validate donation date
    if (
      updateData.donationDate !== undefined &&
      !isValidDonationDate(updateData.donationDate)
    ) {
      return res.status(400).json({
        success: false,
        message: "Donation date must be a valid current or future date",
      });
    }

    const result = await updateDonationRequest(
      id,
      updateData,
      existingRequest.status,
    );
    if (!result) {
      return res.status(409).json({
        success: false,
        message:
          "Donation request was modified by another request. Please try again.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Donation request updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Delete donation request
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

    const result = await deleteDonationRequest(id);

    if (!result.deletedCount) {
      return res.status(404).json({
        success: false,
        message: "Donation request not found",
      });
    }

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
