import prisma from "../config/database.js";
import ApiError from "../utils/ApiError.js";
import { BOOKING_STATUS } from "../constants/booking.constants.js";

export const bookTickets = async ({ eventId, userId, tickets }) => {
  return prisma.$transaction(async (tx) => {
    const now = new Date();

    const event = await tx.event.findUnique({
      where: { id: eventId },
    });

    if (!event) {
      throw new ApiError(404, "Event not found");
    }

    if (event.dateTime <= now) {
      throw new ApiError(400, "Cannot book tickets for an event that has started");
    }

    if (tickets > event.availableSeats) {
      throw new ApiError(409, "Not enough seats available");
    }

    // Conditional update prevents two concurrent requests from
    // booking the same remaining seats.
    const seatUpdate = await tx.event.updateMany({
      where: {
        id: eventId,
        dateTime: { gt: now },
        availableSeats: { gte: tickets },
      },
      data: {
        availableSeats: { decrement: tickets },
      },
    });

    if (seatUpdate.count !== 1) {
      throw new ApiError(409, "Not enough seats available");
    }

    const totalPrice = event.ticketPrice.mul(tickets);

    return tx.booking.create({
      data: {
        userId,
        eventId,
        tickets,
        totalPrice,
        status: BOOKING_STATUS.CONFIRMED,
      },
      include: {
        event: true,
      },
    });
  });
};

export const getMyBookings = async (userId) => {
  return prisma.booking.findMany({
    where: { userId },
    include: {
      event: true,
    },
    orderBy: {
      bookedAt: "desc",
    },
  });
};

export const cancelBooking = async ({ bookingId, userId }) => {
  return prisma.$transaction(async (tx) => {
    const booking = await tx.booking.findUnique({
      where: { id: bookingId },
      include: {
        event: true,
      },
    });

    if (!booking) {
      throw new ApiError(404, "Booking not found");
    }

    if (booking.userId !== userId) {
      throw new ApiError(403, "You are not authorized to cancel this booking");
    }

    if (booking.status === BOOKING_STATUS.CANCELLED) {
      throw new ApiError(409, "Booking has already been cancelled");
    }

    if (booking.event.dateTime <= new Date()) {
      throw new ApiError(400, "Cannot cancel booking after the event has started");
    }

    // Only one concurrent cancellation can change CONFIRMED to CANCELLED.
    const cancellation = await tx.booking.updateMany({
      where: {
        id: bookingId,
        userId,
        status: BOOKING_STATUS.CONFIRMED,
      },
      data: {
        status: BOOKING_STATUS.CANCELLED,
      },
    });

    if (cancellation.count !== 1) {
      throw new ApiError(409, "Booking has already been cancelled");
    }

    await tx.event.update({
      where: { id: booking.eventId },
      data: {
        availableSeats: {
          increment: booking.tickets,
        },
      },
    });

    return tx.booking.findUnique({
      where: { id: bookingId },
      include: {
        event: true,
      },
    });
  });
};

export const getAllBookings = async () => {
  return prisma.booking.findMany({
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      event: {
        select: {
          id: true,
          eventCode: true,
          name: true,
          venue: true,
          category: true,
          dateTime: true,
        },
      },
    },
    orderBy: {
      bookedAt: "desc",
    },
  });
};