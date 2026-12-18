import { getDB } from "../config/db.js";
import { ObjectId } from "mongodb";

const verifyActiveUser = async (req, res, next) => {
  try {
    if (!ObjectId.isValid(req.user.sub)) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: Invalid user ID",
      });
    }

    const currentUser = await getDB()
      .collection("user")
      .findOne({ _id: new ObjectId(req.user.sub) });

    if (!currentUser) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: User not found",
      });
    }

    if (currentUser.status !== "active") {
      return res.status(403).json({
        success: false,
        message: "Forbidden: Your account is blocked",
      });
    }

    req.currentUser = currentUser;

    next();
  } catch (error) {
    next(error);
  }
};

export default verifyActiveUser;
