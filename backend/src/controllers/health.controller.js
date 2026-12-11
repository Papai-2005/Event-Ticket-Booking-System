import prisma from "../config/database.js";

export const healthCheck = async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    return res.status(200).json({
      success: true,
      message: "API is healthy",
      database: "connected"
    });
  } catch {
    return res.status(503).json({
      success: false,
      message: "Database connection unavailable",
      database: "disconnected"
    });
  }
};
