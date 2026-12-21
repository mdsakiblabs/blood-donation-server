import express from "express";
import cors from "cors";
import { toNodeHandler } from "better-auth/node";
import userRoutes from "./modules/users/user.route.js";
import donationRoutes from "./modules/donations/donation.route.js";
import dashboardRoutes from "./modules/dashboard/dashboard.route.js";
import fundingRoutes from "./modules/funding/funding.route.js";
import handleStripeWebhook from "./modules/funding/funding.webhook.js";

const app = express();

app.use(cors());

const configureApp = (auth) => {
  // Better Auth must be mounted before express.json()
  app.all("/api/auth/*splat", toNodeHandler(auth));

  // Stripe webhook must receive raw body
  app.post(
    "/api/funding/webhook",
    express.raw({ type: "application/json" }),
    handleStripeWebhook,
  );

  app.use(express.json());

  app.use("/api/funding", fundingRoutes);

  app.use("/api/users", userRoutes);

  app.use("/api/donations", donationRoutes);

  app.use("/api/dashboard", dashboardRoutes);

  app.get("/", (req, res) => {
    res.status(200).json({
      success: true,
      message: "Blood Donation API is running",
    });
  });
  return app;
};

export { configureApp };
export default app;
