import { getDB } from "../../config/db.js";

const getDashboardStats = async () => {
  const db = getDB();

  const [totalUsers, totalDonors, totalDonationRequests, totalFunding] =
    await Promise.all([
      db.collection("user").countDocuments(),
      db.collection("user").countDocuments({ role: "donor" }),
      db.collection("donations").countDocuments(),

      db
        .collection("fundings")
        .aggregate([
          {
            $match: { status: "paid" },
          },
          {
            $group: {
              _id: "$currency",
              totalAmount: { $sum: "$amount" },
            },
          },
          {
            $project: {
              _id: 0,
              currency: "$_id",
              totalAmount: { $round: ["$totalAmount", 2] },
            },
          },
          {
            $sort: { currency: 1 },
          },
        ])
        .toArray(),
    ]);

  return {
    totalUsers,
    totalDonors,
    totalDonationRequests,
    totalFunding,
  };
};

export { getDashboardStats };
