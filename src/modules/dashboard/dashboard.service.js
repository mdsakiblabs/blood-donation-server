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
          { $match: { status: "paid" } },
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
          { $sort: { currency: 1 } },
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

const getDonationStatistics = async (period) => {
  const db = getDB();

  const now = new Date();
  const timezone = "Asia/Dhaka";
  const utcOffset = 6 * 60 * 60 * 1000;

  const config = {
    daily: { unit: "day", count: 7 },
    weekly: { unit: "week", count: 4 },
    monthly: { unit: "month", count: 12 },
  };

  const { unit, count } = config[period];

  // Convert current time to a timezone-independent Dhaka calendar date.
  const dhakaNow = new Date(now.getTime() + utcOffset);

  const startLocal = new Date(
    Date.UTC(
      dhakaNow.getUTCFullYear(),
      dhakaNow.getUTCMonth(),
      dhakaNow.getUTCDate(),
    ),
  );

  if (period === "daily") {
    startLocal.setUTCDate(startLocal.getUTCDate() - (count - 1));
  } else if (period === "weekly") {
    const day = startLocal.getUTCDay();
    const daysSinceMonday = (day + 6) % 7;

    startLocal.setUTCDate(
      startLocal.getUTCDate() - daysSinceMonday - (count - 1) * 7,
    );
  } else {
    startLocal.setUTCDate(1);
    startLocal.setUTCMonth(startLocal.getUTCMonth() - (count - 1));
  }

  const startDate = new Date(startLocal.getTime() - utcOffset);

  const results = await db
    .collection("donations")
    .aggregate([
      {
        $match: {
          createdAt: {
            $gte: startDate,
            $lte: now,
          },
        },
      },
      {
        $group: {
          _id: {
            $dateTrunc: {
              date: "$createdAt",
              unit,
              timezone,
              ...(period === "weekly" && { startOfWeek: "monday" }),
            },
          },
          totalRequests: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          date: "$_id",
          totalRequests: 1,
        },
      },
      { $sort: { date: 1 } },
    ])
    .toArray();

  // Generate every bucket, including periods with zero requests.
  const statisticsMap = new Map(
    results.map((item) => [item.date.toISOString(), item.totalRequests]),
  );

  const statistics = [];

  for (let i = 0; i < count; i++) {
    const bucketLocal = new Date(startLocal);

    if (period === "daily") {
      bucketLocal.setUTCDate(bucketLocal.getUTCDate() + i);
    } else if (period === "weekly") {
      bucketLocal.setUTCDate(bucketLocal.getUTCDate() + i * 7);
    } else {
      bucketLocal.setUTCMonth(bucketLocal.getUTCMonth() + i);
    }

    const bucketDate = new Date(bucketLocal.getTime() - utcOffset);
    const dateKey = bucketDate.toISOString();

    statistics.push({
      date: bucketDate,
      totalRequests: statisticsMap.get(dateKey) ?? 0,
    });
  }

  return statistics;
};

export { getDashboardStats, getDonationStatistics };
