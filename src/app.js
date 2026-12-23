import express from "express";
import cors from "cors";
import { toNodeHandler } from "better-auth/node";
import userRoutes from "./modules/users/user.route.js";
import donationRoutes from "./modules/donations/donation.route.js";
import dashboardRoutes from "./modules/dashboard/dashboard.route.js";
import fundingRoutes from "./modules/funding/funding.route.js";
import chatbotRoutes from "./modules/chatbot/chatbot.route.js";
import handleStripeWebhook from "./modules/funding/funding.webhook.js";

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  }),
);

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
  app.use("/api/chatbot", chatbotRoutes);

  app.get("/", (req, res) => {
    res.status(200).json({
      success: true,
      message: "Blood Donation API is running",
    });
  });

  // Handle unknown routes
  app.use((req, res) => {
    res.status(404).json({
      success: false,
      message: "API route not found",
    });
  });

  // Global error handler
  app.use((error, req, res, next) => {
    console.error("API Error:", error);

    const isChatbotRoute = req.path.startsWith("/api/chatbot");

    const statusCode = isChatbotRoute
      ? 503
      : Number(error.status || error.statusCode) || 500;

    const message = isChatbotRoute
      ? "Chatbot service is temporarily unavailable. Please try again later."
      : statusCode >= 500
        ? "Internal server error"
        : error.message || "Something went wrong";

    res.status(statusCode).json({
      success: false,
      message,
    });
  });

  return app;
};

export { configureApp };
export default app;
