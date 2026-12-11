import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import express from "express";
import request from "supertest";

// Mock booking service
const {
  bookTicketsMock,
  getMyBookingsMock,
  cancelBookingMock,
} = {
  bookTicketsMock: jest.fn(),
  getMyBookingsMock: jest.fn(),
  cancelBookingMock: jest.fn(),
};

// Mock authentication middleware
const authenticateMock = jest.fn((req, res, next) => {
  const authorization = req.headers.authorization;

  if (!authorization || !authorization.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized",
    });
  }

  req.user = {
    id: authorization === "Bearer user-2-token" ? "user-2" : "user-1",
  };

  return next();
});

jest.unstable_mockModule(
  "../../src/services/booking.service.js",
  () => ({
    bookTickets: bookTicketsMock,
    getMyBookings: getMyBookingsMock,
    cancelBooking: cancelBookingMock,
  }),
);

jest.unstable_mockModule(
  "../../src/middlewares/auth.middleware.js",
  () => ({
    default: authenticateMock,
  }),
);

// Import after registering mocks
const bookingRoutesModule = await import(
  "../../src/routes/booking.routes.js"
);

const bookingRoutes = bookingRoutesModule.default;

const { default: ApiError } = await import(
  "../../src/utils/ApiError.js"
);

// Create test application
const app = express();

app.use(express.json());
app.use("/api/bookings", bookingRoutes);

// Test error handler
app.use((err, req, res, _next) => {
  const statusCode = err.statusCode || 500;

  return res.status(statusCode).json({
    success: false,
    message: err.message || "Something went wrong",
    errors: err.errors || [],
  });
});

describe("Booking Routes Integration Tests", () => {
  const validToken = "Bearer user-1-token";

  const mockBookings = [
    {
      id: "booking-1",
      userId: "user-1",
      eventId: "event-1",
      tickets: 2,
      totalPrice: "1000.00",
      status: "CONFIRMED",
    },
  ];

  const mockCancelledBooking = {
    ...mockBookings[0],
    status: "CANCELLED",
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // GET /api/bookings/me
  describe("GET /api/bookings/me", () => {
    it("should retrieve authenticated user's bookings", async () => {
      getMyBookingsMock.mockResolvedValue(mockBookings);

      const response = await request(app)
        .get("/api/bookings/me")
        .set("Authorization", validToken);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe(
        "Bookings retrieved successfully",
      );
      expect(response.body.data.bookings).toHaveLength(1);
      expect(response.body.data.results).toBe(1);

      expect(getMyBookingsMock).toHaveBeenCalledWith("user-1");
    });

    it("should return an empty list when the user has no bookings", async () => {
      getMyBookingsMock.mockResolvedValue([]);

      const response = await request(app)
        .get("/api/bookings/me")
        .set("Authorization", validToken);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.bookings).toEqual([]);
      expect(response.body.data.results).toBe(0);
    });

    it("should reject requests without authentication", async () => {
      const response = await request(app).get("/api/bookings/me");

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);

      expect(getMyBookingsMock).not.toHaveBeenCalled();
    });

    it("should retrieve bookings using the authenticated user's ID", async () => {
      getMyBookingsMock.mockResolvedValue([]);

      const response = await request(app)
        .get("/api/bookings/me")
        .set("Authorization", "Bearer user-2-token");

      expect(response.status).toBe(200);
      expect(getMyBookingsMock).toHaveBeenCalledWith("user-2");
    });

    it("should forward service errors to the error handler", async () => {
      getMyBookingsMock.mockRejectedValue(
        new ApiError(500, "Failed to retrieve bookings"),
      );

      const response = await request(app)
        .get("/api/bookings/me")
        .set("Authorization", validToken);

      expect(response.status).toBe(500);
      expect(response.body.message).toBe(
        "Failed to retrieve bookings",
      );
    });
  });

  // POST /api/bookings/:id/cancel
  describe("POST /api/bookings/:id/cancel", () => {
    it("should successfully cancel an authenticated user's booking", async () => {
      cancelBookingMock.mockResolvedValue(mockCancelledBooking);

      const response = await request(app)
        .post("/api/bookings/booking-1/cancel")
        .set("Authorization", validToken);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe(
        "Booking cancelled successfully",
      );
      expect(response.body.data.status).toBe("CANCELLED");

      expect(cancelBookingMock).toHaveBeenCalledWith({
        bookingId: "booking-1",
        userId: "user-1",
      });
    });

    it("should reject cancellation without authentication", async () => {
      const response = await request(app).post(
        "/api/bookings/booking-1/cancel",
      );

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);

      expect(cancelBookingMock).not.toHaveBeenCalled();
    });

    it("should reject cancellation when the booking does not exist", async () => {
      cancelBookingMock.mockRejectedValue(
        new ApiError(404, "Booking not found"),
      );

      const response = await request(app)
        .post("/api/bookings/invalid-booking/cancel")
        .set("Authorization", validToken);

      expect(response.status).toBe(404);
      expect(response.body.message).toBe("Booking not found");
    });

    it("should reject cancellation by a user who does not own the booking", async () => {
      cancelBookingMock.mockRejectedValue(
        new ApiError(
          403,
          "You are not authorized to cancel this booking",
        ),
      );

      const response = await request(app)
        .post("/api/bookings/booking-1/cancel")
        .set("Authorization", "Bearer user-2-token");

      expect(response.status).toBe(403);
      expect(response.body.message).toBe(
        "You are not authorized to cancel this booking",
      );

      expect(cancelBookingMock).toHaveBeenCalledWith({
        bookingId: "booking-1",
        userId: "user-2",
      });
    });

    it("should reject cancellation of an already cancelled booking", async () => {
      cancelBookingMock.mockRejectedValue(
        new ApiError(409, "Booking has already been cancelled"),
      );

      const response = await request(app)
        .post("/api/bookings/booking-1/cancel")
        .set("Authorization", validToken);

      expect(response.status).toBe(409);
      expect(response.body.message).toBe(
        "Booking has already been cancelled",
      );
    });

    it("should reject cancellation after the event has started", async () => {
      cancelBookingMock.mockRejectedValue(
        new ApiError(
          400,
          "Cannot cancel booking after the event has started",
        ),
      );

      const response = await request(app)
        .post("/api/bookings/booking-1/cancel")
        .set("Authorization", validToken);

      expect(response.status).toBe(400);
      expect(response.body.message).toBe(
        "Cannot cancel booking after the event has started",
      );
    });

    it("should forward unexpected service errors to the error handler", async () => {
      cancelBookingMock.mockRejectedValue(
        new ApiError(500, "Booking cancellation failed"),
      );

      const response = await request(app)
        .post("/api/bookings/booking-1/cancel")
        .set("Authorization", validToken);

      expect(response.status).toBe(500);
      expect(response.body.message).toBe(
        "Booking cancellation failed",
      );
    });
  });
});
