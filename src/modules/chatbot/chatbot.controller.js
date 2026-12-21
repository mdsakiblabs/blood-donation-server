import { chatWithGemini } from "./chatbot.service.js";

const sendChatMessage = async (req, res, next) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Message is required",
      });
    }

    if (message.length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Message cannot exceed 2000 characters",
      });
    }

    const reply = await chatWithGemini(message.trim());

    return res.status(200).json({
      success: true,
      message: "Chatbot response generated successfully",
      data: { reply },
    });
  } catch (error) {
    next(error);
  }
};

export { sendChatMessage };
