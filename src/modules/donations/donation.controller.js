import {
  createDonationRequest,
  getPendingDonationRequests,
  getMyDonationRequests,
  getDonationRequestById,
  getAllDonationRequests,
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

export {
  createDonation,
  getPendingDonations,
  getMyDonations,
  getDonationDetails,
  getAllDonations,
};
