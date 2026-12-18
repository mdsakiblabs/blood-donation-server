import { getDB } from "../../config/db.js";

const createDonationRequest = async (requestData) => {
  const result = await getDB()
    .collection("donations")
    .insertOne({
      ...requestData,
      status: "pending",
      createdAt: new Date(),
      updatedAt: new Date(),
    });

  return await getDB()
    .collection("donations")
    .findOne({ _id: result.insertedId });
};

const getPendingDonationRequests = async () => {
  return await getDB()
    .collection("donations")
    .find({ status: "pending" })
    .sort({ createdAt: -1 })
    .toArray();
};

const getMyDonationRequests = async (userId) => {
  return await getDB()
    .collection("donations")
    .find({ requesterId: userId })
    .sort({ createdAt: -1 })
    .toArray();
};

export {
  createDonationRequest,
  getPendingDonationRequests,
  getMyDonationRequests,
};
