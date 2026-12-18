import { getDB } from "../../config/db.js";

const getUserByEmail = async (email) => {
  return await getDB().collection("user").findOne({ email });
};

export { getUserByEmail };
