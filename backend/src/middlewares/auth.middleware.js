import prisma from "../config/database.js";
import ApiError from "../utils/ApiError.js";
import { verifyAccessToken } from "../utils/token.util.js";

const authenticate = async (req, res, next) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith("Bearer ")) {
      throw new ApiError(401, "Authentication required");
    }

    const token = authorization.split(" ")[1];

    if (!token) {
      throw new ApiError(401, "Authentication required");
    }

    const decoded = verifyAccessToken(token);

    const user = await prisma.user.findUnique({
      where: {
        id: decoded.id
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true
      }
    });

    if (!user) {
      throw new ApiError(401, "User no longer exists");
    }

    req.user = user;

    return next();
  } catch (error) {
    return next(error);
  }
};

export const authorizeAdmin = (req, res, next) => {
  if (!req.user) {
    return next(new ApiError(401, "Authentication required"));
  }

  if (req.user.role !== "ADMIN") {
    return next(
      new ApiError(403, "Admin access required")
    );
  }

  return next();
};

export default authenticate;

