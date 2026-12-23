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

    if (
      typeof req.body !== "object" ||
      req.body === null ||
      Array.isArray(req.body)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid request body",
      });
    }

    const updateData = {};

    const validBloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

    for (const [field, value] of Object.entries(req.body)) {
      if (!allowedFields.includes(field)) {
        return res.status(400).json({
          success: false,
          message: `Invalid profile field: ${field}`,
        });
      }

      if (typeof value !== "string") {
        return res.status(400).json({
          success: false,
          message: `${field} must be a string`,
        });
      }

      if (!value.trim()) {
        return res.status(400).json({
          success: false,
          message: `${field} cannot be empty`,
        });
      }

      const maxLengths = {
        name: 100,
        district: 100,
        upazila: 100,
      };

      if (maxLengths[field] && value.trim().length > maxLengths[field]) {
        return res.status(400).json({
          success: false,
          message: `${field} cannot exceed ${maxLengths[field]} characters`,
        });
      }

      if (field === "image") {
        try {
          const imageUrl = new URL(value.trim());

          if (imageUrl.protocol !== "https:" || !imageUrl.hostname) {
            throw new Error("Invalid image URL");
          }
        } catch {
          return res.status(400).json({
            success: false,
            message: "Image must be a valid HTTPS URL",
          });
        }
      }

      if (field === "bloodGroup" && !validBloodGroups.includes(value.trim())) {
        return res.status(400).json({
          success: false,
          message: "Invalid blood group",
        });
      }

      updateData[field] = value.trim();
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

    const canPromote =
      (role === "volunteer" && existingUser.role === "donor") ||
      (role === "admin" && ["donor", "volunteer"].includes(existingUser.role));

    if (!canPromote) {
      return res.status(400).json({
        success: false,
        message:
          role === "volunteer"
            ? "Only donor accounts can be promoted to volunteer"
            : "Only donor or volunteer accounts can be promoted to admin",
      });
    }

    const updatedUser = await updateUserRole(
      new ObjectId(id),
      role,
      existingUser.role,
    );

    if (!updatedUser) {
      return res.status(409).json({
        success: false,
        message:
          "User role or status was modified by another request. Please try again.",
      });
    }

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
    const allowedFilters = ["bloodGroup", "district", "upazila"];

    for (const field of Object.keys(req.query)) {
      if (!allowedFilters.includes(field)) {
        return res.status(400).json({
          success: false,
          message: `Invalid search filter: ${field}`,
        });
      }
    }

    const { bloodGroup, district, upazila } = req.query;

    const validBloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

    if (bloodGroup && !validBloodGroups.includes(bloodGroup)) {
      return res.status(400).json({
        success: false,
        message: "Invalid blood group",
      });
    }

    for (const [field, value] of Object.entries({ district, upazila })) {
      if (value !== undefined) {
        if (
          typeof value !== "string" ||
          !value.trim() ||
          value.trim().length > 100
        ) {
          return res.status(400).json({
            success: false,
            message: `Invalid ${field} filter`,
          });
        }
      }
    }

    const donors = await searchDonors({
      bloodGroup,
      district: district?.trim(),
      upazila: upazila?.trim(),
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
