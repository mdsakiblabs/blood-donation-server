import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { getDB, getMongoClient } from "./db.js";

const createAuth = () => {
  return betterAuth({
    database: mongodbAdapter(getDB(), {
      client: getMongoClient(),
    }),

    secret: process.env.BETTER_AUTH_SECRET,
    baseURL: process.env.BETTER_AUTH_URL,

    trustedOrigins: [process.env.CLIENT_URL || "http://localhost:3000"],

    advanced: {
      defaultCookieAttributes: {
        sameSite: "none",
        secure: true,
      },
    },

    emailAndPassword: {
      enabled: true,
    },

    user: {
      additionalFields: {
        role: {
          type: "string",
          required: false,
          defaultValue: "donor",
          input: false,
        },
        status: {
          type: "string",
          required: false,
          defaultValue: "active",
          input: false,
        },
        bloodGroup: {
          type: "string",
          required: true,
          input: true,
        },
        district: {
          type: "string",
          required: true,
          input: true,
        },
        upazila: {
          type: "string",
          required: true,
          input: true,
        },
      },
    },

    plugins: [jwt()],
  });
};

export { createAuth };
