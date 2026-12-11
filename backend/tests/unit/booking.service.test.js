
import { beforeEach, describe, expect, it, jest } from "@jest/globals";

const prismaMock = {
  event: {
    findUnique: jest.fn(),
    updateMany: jest.fn(),
    update: jest.fn(),
  },
  booking: {
    create: jest.fn(),
    findMany: jest.fn(),
    findUnique: jest.fn(),
    updateMany: jest.fn(),
  },
  $transaction: jest.fn(),
};

jest.unstable_mockModule("../../src/config/database.js", () => ({
  default: prismaMock,
}));

const { bookTickets, getMyBookings, cancelBooking } = await import(
  "../../src/services/booking.service.js"
);

describe("Booking Service", () => {
  const userId = "user-1";
  const eventId = "event-1";
  const bookingId = "booking-1";

  const futureDate = new Date(Date.now() + 86400000);

  const mockEvent = {
    id: eventId,
    name: "Test Concert",
    dateTime: futureDate,
    ticketPrice: {
      mul: jest.fn((quantity) => ({
        toString: () => String(500 * quantity),
      })),
    },
    availableSeats: 20,
  };

  const mockBooking = {
    id: bookingId,
    userId,
    eventId,
    tickets: 2,
    totalPrice: "1000",
    status: "CONFIRMED",
    event: mockEvent,
  };

  let tx;

  beforeEach(() => {
    jest.clearAllMocks();

    tx = {
      event: {
        findUnique: jest.fn(),
        updateMany: jest.fn(),
        update: jest.fn(),
      },
      booking: {
        create: jest.fn(),
        findUnique: jest.fn(),
        updateMany: jest.fn(),
      },
    };

    prismaMock.$transaction.mockImplementation(async (callback) => {
      return callback(tx);
    });
  });

  // BOOK TICKETS
  describe("bookTickets", () => {
    it("should successfully book tickets", async () => {
      tx.event.findUnique.mockResolvedValue(mockEvent);
      tx.event.updateMany.mockResolvedValue({ count: 1 });
      tx.booking.create.mockResolvedValue(mockBooking);

      const result = await bookTickets({
        eventId,
        userId,
        tickets: 2,
      });

      expect(result).toEqual(mockBooking);

      expect(tx.event.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            id: eventId,
            availableSeats: { gte: 2 },
          }),
          data: {
            availableSeats: { decrement: 2 },
          },
        }),
      );

      expect(tx.booking.create).toHaveBeenCalled();
    });

    it("should reject booking when event does not exist", async () => {
      tx.event.findUnique.mockResolvedValue(null);

      await expect(
        bookTickets({ eventId, userId, tickets: 2 }),
      ).rejects.toMatchObject({
        statusCode: 404,
        message: "Event not found",
      });

      expect(tx.booking.create).not.toHaveBeenCalled();
    });

    it("should reject booking when event has already started", async () => {
      tx.event.findUnique.mockResolvedValue({
        ...mockEvent,
        dateTime: new Date(Date.now() - 86400000),
      });

      await expect(
        bookTickets({ eventId, userId, tickets: 2 }),
      ).rejects.toMatchObject({
        statusCode: 400,
      });
    });

    it("should reject booking when insufficient seats are available", async () => {
      tx.event.findUnique.mockResolvedValue({
        ...mockEvent,
        availableSeats: 1,
      });

      await expect(
        bookTickets({ eventId, userId, tickets: 2 }),
      ).rejects.toMatchObject({
        statusCode: 409,
        message: "Not enough seats available",
      });

      expect(tx.booking.create).not.toHaveBeenCalled();
    });

    it("should reject booking when conditional seat update fails", async () => {
      tx.event.findUnique.mockResolvedValue(mockEvent);
      tx.event.updateMany.mockResolvedValue({ count: 0 });

      await expect(
        bookTickets({ eventId, userId, tickets: 2 }),
      ).rejects.toMatchObject({
        statusCode: 409,
      });

      expect(tx.booking.create).not.toHaveBeenCalled();
    });

    it("should create a booking with the correct price snapshot", async () => {
      tx.event.findUnique.mockResolvedValue(mockEvent);
      tx.event.updateMany.mockResolvedValue({ count: 1 });
      tx.booking.create.mockResolvedValue(mockBooking);

      await bookTickets({
        eventId,
        userId,
        tickets: 2,
      });

      expect(mockEvent.ticketPrice.mul).toHaveBeenCalledWith(2);

      expect(tx.booking.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            userId,
            eventId,
            tickets: 2,
            totalPrice: expect.objectContaining({
              toString: expect.any(Function),
            }),
            status: "CONFIRMED",
          }),
        }),
      );
    });

    it("should propagate transaction errors", async () => {
      prismaMock.$transaction.mockRejectedValue(
        new Error("Database transaction failed"),
      );

      await expect(
        bookTickets({ eventId, userId, tickets: 2 }),
      ).rejects.toThrow("Database transaction failed");
    });
  });

  // GET MY BOOKINGS
  describe("getMyBookings", () => {
    it("should return bookings belonging to the authenticated user", async () => {
      prismaMock.booking.findMany.mockResolvedValue([mockBooking]);

      const result = await getMyBookings(userId);

      expect(result).toEqual([mockBooking]);

      expect(prismaMock.booking.findMany).toHaveBeenCalledWith({
        where: { userId },
        include: { event: true },
        orderBy: { bookedAt: "desc" },
      });
    });

    it("should return an empty array when the user has no bookings", async () => {
      prismaMock.booking.findMany.mockResolvedValue([]);

      const result = await getMyBookings(userId);

      expect(result).toEqual([]);
    });

    it("should propagate database errors", async () => {
      prismaMock.booking.findMany.mockRejectedValue(
        new Error("Database error"),
      );

      await expect(getMyBookings(userId)).rejects.toThrow(
        "Database error",
      );
    });
  });

  // CANCEL BOOKING
  describe("cancelBooking", () => {
    it("should successfully cancel an owned booking and restore seats", async () => {
      tx.booking.findUnique
        .mockResolvedValueOnce(mockBooking)
        .mockResolvedValueOnce(mockCancelledBooking());

      tx.booking.updateMany.mockResolvedValue({ count: 1 });
      tx.event.update.mockResolvedValue({});

      const result = await cancelBooking({
        bookingId,
        userId,
      });

      expect(result.status).toBe("CANCELLED");

      expect(tx.booking.updateMany).toHaveBeenCalledWith({
        where: {
          id: bookingId,
          userId,
          status: "CONFIRMED",
        },
        data: {
          status: "CANCELLED",
        },
      });

      expect(tx.event.update).toHaveBeenCalledWith({
        where: { id: eventId },
        data: {
          availableSeats: { increment: 2 },
        },
      });
    });

    it("should reject cancellation when booking does not exist", async () => {
      tx.booking.findUnique.mockResolvedValue(null);

      await expect(
        cancelBooking({ bookingId, userId }),
      ).rejects.toMatchObject({
        statusCode: 404,
      });

      expect(tx.event.update).not.toHaveBeenCalled();
    });

    it("should reject cancellation by another user", async () => {
      tx.booking.findUnique.mockResolvedValue({
        ...mockBooking,
        userId: "user-2",
      });

      await expect(
        cancelBooking({ bookingId, userId }),
      ).rejects.toMatchObject({
        statusCode: 403,
      });

      expect(tx.booking.updateMany).not.toHaveBeenCalled();
    });

    it("should reject cancellation of an already cancelled booking", async () => {
      tx.booking.findUnique.mockResolvedValue({
        ...mockBooking,
        status: "CANCELLED",
      });

      await expect(
        cancelBooking({ bookingId, userId }),
      ).rejects.toMatchObject({
        statusCode: 409,
      });

      expect(tx.event.update).not.toHaveBeenCalled();
    });

    it("should reject cancellation after the event has started", async () => {
      tx.booking.findUnique.mockResolvedValue({
        ...mockBooking,
        event: {
          ...mockEvent,
          dateTime: new Date(Date.now() - 86400000),
        },
      });

      await expect(
        cancelBooking({ bookingId, userId }),
      ).rejects.toMatchObject({
        statusCode: 400,
      });

      expect(tx.event.update).not.toHaveBeenCalled();
    });

    it("should prevent duplicate seat restoration when cancellation loses a race", async () => {
      tx.booking.findUnique.mockResolvedValue(mockBooking);
      tx.booking.updateMany.mockResolvedValue({ count: 0 });

      await expect(
        cancelBooking({ bookingId, userId }),
      ).rejects.toMatchObject({
        statusCode: 409,
      });

      expect(tx.event.update).not.toHaveBeenCalled();
    });

    it("should propagate transaction errors", async () => {
      prismaMock.$transaction.mockRejectedValue(
        new Error("Cancellation transaction failed"),
      );

      await expect(
        cancelBooking({ bookingId, userId }),
      ).rejects.toThrow("Cancellation transaction failed");
    });
  });
});

function mockCancelledBooking(booking) {
  return {
    ...booking,
    status: "CANCELLED",
  };
}
