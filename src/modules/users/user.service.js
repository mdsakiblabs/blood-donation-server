import { getDB } from "../../config/db.js";

const getUserByEmail = async (email) => {
  return await getDB().collection("user").findOne({ email });
};

const getUserById = async (userId) => {
  return await getDB().collection("user").findOne({ _id: userId });
};

const updateUserProfile = async (userId, updateData) => {
  return await getDB()
    .collection("user")
    .findOneAndUpdate(
      { _id: userId },
      {
        $set: {
          ...updateData,
          updatedAt: new Date(),
        },
      },
      { returnDocument: "after" },
    );
};

const getAllUsers = async (status) => {
  const filter = {};

  if (status) {
    filter.status = status;
  }

  return await getDB()
    .collection("user")
    .find(filter, {
      projection: {
        name: 1,
        email: 1,
        image: 1,
        role: 1,
        status: 1,
        bloodGroup: 1,
        district: 1,
        upazila: 1,
        createdAt: 1,
      },
    })
    .sort({ createdAt: -1 })
    .toArray();
};

const updateUserStatus = async (userId, status) => {
  return await getDB()
    .collection("user")
    .findOneAndUpdate(
      { _id: userId },
      {
        $set: {
          status,
          updatedAt: new Date(),
        },
      },
      { returnDocument: "after" },
    );
};

const updateUserRole = async (userId, role, expectedRole) => {
  return await getDB()
    .collection("user")
    .findOneAndUpdate(
      {
        _id: userId,
        role: expectedRole,
        status: "active",
      },
      {
        $set: {
          role,
          updatedAt: new Date(),
        },
      },
      { returnDocument: "after" },
    );
};

const searchDonors = async ({ bloodGroup, district, upazila }) => {
  const filter = {
    role: "donor",
    status: "active",
  };

  if (bloodGroup) filter.bloodGroup = bloodGroup;
  if (district) filter.district = district;
  if (upazila) filter.upazila = upazila;

  return await getDB()
    .collection("user")
    .find(filter, {
      projection: {
        name: 1,
        email: 1,
        image: 1,
        bloodGroup: 1,
        district: 1,
        upazila: 1,
      },
    })
    .toArray();
};

export {
  getUserByEmail,
  updateUserProfile,
  getAllUsers,
  updateUserStatus,
  updateUserRole,
  getUserById,
  searchDonors,
};
