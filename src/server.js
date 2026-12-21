import dotenv from "dotenv";
import { configureApp } from "./app.js";
import { connectDB } from "./config/db.js";
import { createAuth } from "./config/betterAuth.js";

dotenv.config();

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  const auth = createAuth();

  const app = configureApp(auth);

  app.listen(PORT, () => {
    console.log(`Blood Donation API is running on port ${PORT}`);
  });
};

startServer().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
