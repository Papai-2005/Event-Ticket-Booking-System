import {
  describe,
  expect,
  it,
  jest,
  beforeEach,
} from "@jest/globals";

const bookingServiceMock = {
  bookTickets: jest.fn(),
  getMyBookings: jest.fn(),
  cancelBooking: jest.fn(),
};

jest.unstable_mockModule(
  "../../src/services/booking.service.js",
  () => bookingServiceMock,
);

const {
  bookTicketsController,
  getMyBookingsController,
  cancelBookingController,
} = await import("../../src/controllers/booking.controller.js");

const createResponse = () => {
  const res = {};

  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);

  return res;
};

describe("Booking Controller", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("bookTicketsController", () => {
    it("should book tickets successfully", async () => {
      const booking = {
        id: "booking-123",
        eventId: "event-123",
        userId: "user-123",
        tickets: 2,
        status: "CONFIRMED",
      };

      bookingServiceMock.bookTickets.mockResolvedValue(booking);

      const req = {
        params: { id: "event-123" },
        user: { id: "user-123" },
        body: { tickets: 2 },
      };

      const res = createResponse();
      const next = jest.fn();

      await bookTicketsController(req, res, next);

      expect(bookingServiceMock.bookTickets).toHaveBeenCalledWith({
        eventId: "event-123",
        userId: "user-123",
        tickets: 2,
      });

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: 201,
          message: "Tickets booked successfully",
          data: booking,
          success: true,
        }),
      );

      expect(next).not.toHaveBeenCalled();
    });

    it("should pass service errors to the error handler", async () => {
      const error = new Error("Booking failed");

      bookingServiceMock.bookTickets.mockRejectedValue(error);

      const req = {
        params: { id: "event-123" },
        user: { id: "user-123" },
        body: { tickets: 2 },
      };

      const res = createResponse();
      const next = jest.fn();

      await bookTicketsController(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
      expect(res.status).not.toHaveBeenCalled();
    });
  });

  describe("getMyBookingsController", () => {
    it("should retrieve the current user's bookings", async () => {
      const bookings = [
        { id: "booking-1" },
        { id: "booking-2" },
      ];

      bookingServiceMock.getMyBookings.mockResolvedValue(bookings);

      const req = {
        user: { id: "user-123" },
      };

      const res = createResponse();
      const next = jest.fn();

      await getMyBookingsController(req, res, next);

      expect(bookingServiceMock.getMyBookings).toHaveBeenCalledWith(
        "user-123",
      );

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: 200,
          message: "Bookings retrieved successfully",
          data: {
            bookings,
            results: 2,
          },
          success: true,
        }),
      );

      expect(next).not.toHaveBeenCalled();
    });
  });

  describe("cancelBookingController", () => {
    it("should cancel a booking successfully", async () => {
      const booking = {
        id: "booking-123",
        status: "CANCELLED",
      };

      bookingServiceMock.cancelBooking.mockResolvedValue(booking);

      const req = {
        params: { id: "booking-123" },
        user: { id: "user-123" },
      };

      const res = createResponse();
      const next = jest.fn();

      await cancelBookingController(req, res, next);

      expect(bookingServiceMock.cancelBooking).toHaveBeenCalledWith({
        bookingId: "booking-123",
        userId: "user-123",
      });

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: 200,
          message: "Booking cancelled successfully",
          data: booking,
          success: true,
        }),
      );

      expect(next).not.toHaveBeenCalled();
    });
  });
});
