import { getDB } from "../../config/db.js";

const getDashboardStats = async () => {
  const db = getDB();

  const [totalUsers, totalDonors, totalDonationRequests] = await Promise.all([
    db.collection("user").countDocuments(),
    db.collection("user").countDocuments({ role: "donor" }),
    db.collection("donations").countDocuments(),
  ]);

  return {
    totalUsers,
    totalDonors,
    totalDonationRequests,
    totalFunding: 0,
  };
};

export { getDashboardStats };
