import {
  getDashboardStats,
  getDonationStatistics,
} from "./dashboard.service.js";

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

const getDonationStatisticsController = async (req, res, next) => {
  try {
    const { period = "daily" } = req.query;

    const allowedPeriods = ["daily", "weekly", "monthly"];

    if (!allowedPeriods.includes(period)) {
      return res.status(400).json({
        success: false,
        message: "Period must be daily, weekly, or monthly",
      });
    }

    const statistics = await getDonationStatistics(period);

    res.status(200).json({
      success: true,
      message: "Donation statistics retrieved successfully",
      data: {
        period,
        statistics,
      },
    });
  } catch (error) {
    next(error);
  }
};

export { getDashboardStatistics, getDonationStatisticsController };
