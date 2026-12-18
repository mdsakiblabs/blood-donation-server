
import { MongoClient } from "mongodb";

let client;
let database;

const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI;

    client = new MongoClient(uri);

    await client.connect();

    database = client.db(process.env.DB_NAME);

    console.log("MongoDB connected successfully");

    return database;
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
};

const getDB = () => {
  if (!database) {
    throw new Error("Database is not connected");
  }

  return database;
};

const getMongoClient = () => {
  if (!client) {
    throw new Error("MongoDB client is not connected");
  }

  return client;
};

export { connectDB, getDB, getMongoClient };
