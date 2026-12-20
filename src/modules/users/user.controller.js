import {
  updateUserProfile,
  getAllUsers as getAllUsersService,
  updateUserStatus,
  updateUserRole,
  getUserById,
  searchDonors,
} from "./user.service.js";
import { ObjectId } from "mongodb";

const getMyProfile = async (req, res, next) => {
  try {
    const {
      _id,
      name,
      email,
      image,
      role,
      status,
      bloodGroup,
      district,
      upazila,
      createdAt,
    } = req.currentUser;

    res.status(200).json({
      success: true,
      message: "Profile retrieved successfully",
      data: {
        _id,
        name,
        email,
        image,
        role,
        status,
        bloodGroup,
        district,
        upazila,
        createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

const updateMyProfile = async (req, res, next) => {
  try {
    const allowedFields = [
      "name",
      "image",
      "bloodGroup",
      "district",
      "upazila",
    ];

    const updateData = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid profile fields provided",
      });
    }

    const updatedUser = await updateUserProfile(
      req.currentUser._id,
      updateData,
    );

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const {
      _id,
      name,
      email,
      image,
      role,
      status,
      bloodGroup,
      district,
      upazila,
      createdAt,
    } = updatedUser;

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: {
        _id,
        name,
        email,
        image,
        role,
        status,
        bloodGroup,
        district,
        upazila,
        createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getAllUsers = async (req, res, next) => {
  try {
    const { status } = req.query;

    if (status && !["active", "blocked"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status filter",
      });
    }

    const users = await getAllUsersService(status);

    res.status(200).json({
      success: true,
      message: "Users retrieved successfully",
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

const updateUserStatusByAdmin = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    if (!["active", "blocked"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be either active or blocked",
      });
    }

    if (String(req.currentUser._id) === id && status === "blocked") {
      return res.status(400).json({
        success: false,
        message: "You cannot block your own account",
      });
    }

    const updatedUser = await updateUserStatus(new ObjectId(id), status);

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      message: `User ${status === "blocked" ? "blocked" : "unblocked"} successfully`,
      data: {
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        status: updatedUser.status,
      },
    });
  } catch (error) {
    next(error);
  }
};

const updateUserRoleByAdmin = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    if (!["volunteer", "admin"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Role must be either volunteer or admin",
      });
    }

    if (String(req.currentUser._id) === id) {
      return res.status(400).json({
        success: false,
        message: "You cannot change your own role",
      });
    }

    const existingUser = await getUserById(new ObjectId(id));

    if (!existingUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (existingUser.status !== "active") {
      return res.status(400).json({
        success: false,
        message: "Blocked users cannot be promoted",
      });
    }

    if (existingUser.role !== "donor") {
      return res.status(400).json({
        success: false,
        message: "Only donor accounts can be promoted",
      });
    }

    const updatedUser = await updateUserRole(new ObjectId(id), role);

    res.status(200).json({
      success: true,
      message: `User promoted to ${role} successfully`,
      data: {
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        status: updatedUser.status,
      },
    });
  } catch (error) {
    next(error);
  }
};

const searchDonorsController = async (req, res, next) => {
  try {
    const { bloodGroup, district, upazila } = req.query;

    const validBloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

    if (bloodGroup && !validBloodGroups.includes(bloodGroup)) {
      return res.status(400).json({
        success: false,
        message: "Invalid blood group",
      });
    }

    if (
      (district && typeof district !== "string") ||
      (upazila && typeof upazila !== "string")
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid location filter",
      });
    }

    const donors = await searchDonors({
      bloodGroup,
      district,
      upazila,
    });

    res.status(200).json({
      success: true,
      message: "Donors retrieved successfully",
      data: donors,
    });
  } catch (error) {
    next(error);
  }
};

export {
  getMyProfile,
  updateMyProfile,
  getAllUsers,
  updateUserStatusByAdmin,
  updateUserRoleByAdmin,
  searchDonorsController,
};
