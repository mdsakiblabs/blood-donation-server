import { getDB } from "../../config/db.js";

const getUserByEmail = async (email) => {
  return await getDB().collection("user").findOne({ email });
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

export { getUserByEmail, updateUserProfile };
