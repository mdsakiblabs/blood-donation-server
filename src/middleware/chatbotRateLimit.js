import { rateLimit } from "express-rate-limit";

const chatbotRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many chatbot requests. Please try again later.",
  },
});

export default chatbotRateLimit;
