import { getDB } from "../../config/db.js";
import { ObjectId } from "mongodb";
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
    .find({ requesterId: new ObjectId(userId) })
    .sort({ createdAt: -1 })
    .toArray();
};

const getDonationRequestById = async (id) => {
  return await getDB()
    .collection("donations")
    .findOne({ _id: new ObjectId(id) });
};

const getAllDonationRequests = async () => {
  return await getDB()
    .collection("donations")
    .find({})
    .sort({ createdAt: -1 })
    .toArray();
};

const updateDonationRequest = async (id, updateData, expectedStatus) => {
  const result = await getDB()
    .collection("donations")
    .updateOne(
      {
        _id: new ObjectId(id),
        status: expectedStatus,
      },
      {
        $set: {
          ...updateData,
          updatedAt: new Date(),
        },
      },
    );

  if (result.matchedCount === 0) {
    return null;
  }

  return await getDB()
    .collection("donations")
    .findOne({ _id: new ObjectId(id) });
};

const deleteDonationRequest = async (id) => {
  return await getDB()
    .collection("donations")
    .deleteOne({ _id: new ObjectId(id) });
};

const acceptDonationRequest = async (id, donorData) => {
  const result = await getDB()
    .collection("donations")
    .updateOne(
      {
        _id: new ObjectId(id),
        status: "pending",
      },
      {
        $set: {
          donorId: donorData._id,
          donorName: donorData.name,
          donorEmail: donorData.email,
          status: "inprogress",
          updatedAt: new Date(),
        },
      },
    );

  if (result.matchedCount === 0) {
    return null;
  }

  return await getDB()
    .collection("donations")
    .findOne({ _id: new ObjectId(id) });
};

export {
  createDonationRequest,
  getPendingDonationRequests,
  getMyDonationRequests,
  getDonationRequestById,
  getAllDonationRequests,
  updateDonationRequest,
  deleteDonationRequest,
  acceptDonationRequest,
};
