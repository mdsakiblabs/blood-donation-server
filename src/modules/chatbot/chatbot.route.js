import express from "express";
import { sendChatMessage } from "./chatbot.controller.js";
import chatbotRateLimit from "../../middleware/chatbotRateLimit.js";

const router = express.Router();

router.post("/", chatbotRateLimit, sendChatMessage);

export default router;
