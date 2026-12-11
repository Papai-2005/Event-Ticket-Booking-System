import prisma from "../config/database.js";
import ApiError from "../utils/ApiError.js";

export const addSeats = async ({ eventId, seats }) => {
  try {
    const updatedEvent = await prisma.event.update({
      where: {
        id: eventId,
      },
      data: {
        availableSeats: {
          increment: seats,
        },
      },
    });

    return updatedEvent;
  } catch (error) {
    if (error.code === "P2025") {
      throw new ApiError(404, "Event not found");
    }

    throw error;
  }
};
