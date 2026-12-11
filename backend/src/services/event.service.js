import prisma from "../config/database.js";
import ApiError from "../utils/ApiError.js";

const isFutureDate = (date) => {
  return new Date(date).getTime() > Date.now();
};

export const createEvent = async (eventData) => {
  if (!isFutureDate(eventData.dateTime)) {
    throw new ApiError(400, "Event date must be in the future");
  }

  try {
    return await prisma.event.create({
      data: {
        ...eventData,
        dateTime: new Date(eventData.dateTime)
      }
    });
  } catch (error) {
    if (error.code === "P2002") {
      throw new ApiError(409, "Event code already exists");
    }

    throw error;
  }
};

export const updateEvent = async (eventId, updateData) => {
  const existingEvent = await prisma.event.findUnique({
    where: { id: eventId }
  });

  if (!existingEvent) {
    throw new ApiError(404, "Event not found");
  }

  if (
    updateData.dateTime &&
    !isFutureDate(updateData.dateTime)
  ) {
    throw new ApiError(400, "Event date must be in the future");
  }

  try {
    return await prisma.event.update({
      where: { id: eventId },
      data: {
        ...updateData,
        ...(updateData.dateTime && {
          dateTime: new Date(updateData.dateTime)
        })
      }
    });
  } catch (error) {
    if (error.code === "P2002") {
      throw new ApiError(409, "Event code already exists");
    }

    throw error;
  }
};

export const deleteEvent = async (eventId) => {
  const existingEvent = await prisma.event.findUnique({
    where: { id: eventId },
    include: {
      _count: {
        select: {
          bookings: true
        }
      }
    }
  });

  if (!existingEvent) {
    throw new ApiError(404, "Event not found");
  }

  if (existingEvent._count.bookings > 0) {
    throw new ApiError(
      409,
      "Cannot delete an event with existing bookings"
    );
  }

  await prisma.event.delete({
    where: { id: eventId }
  });
};

export const getUpcomingEvents = async () => {
  return prisma.event.findMany({
    where: {
      dateTime: {
        gt: new Date()
      }
    },
    orderBy: {
      dateTime: "asc"
    }
  });
};

export const getEventById = async (eventId) => {
  const event = await prisma.event.findUnique({
    where: { id: eventId }
  });

  if (!event) {
    throw new ApiError(404, "Event not found");
  }

  return event;
};
