import { getDashboardStats } from "./dashboard.service.js";

const getDashboardStatistics = async (req, res, next) => {
  try {
    const stats = await getDashboardStats();

    res.status(200).json({
      success: true,
      message: "Dashboard statistics retrieved successfully",
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

export { getDashboardStatistics };