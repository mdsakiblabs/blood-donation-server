import { updateUserProfile } from "./user.service.js";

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

export { getMyProfile, updateMyProfile };
