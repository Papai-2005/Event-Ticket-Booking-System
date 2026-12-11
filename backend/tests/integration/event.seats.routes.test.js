import { describe, expect, it, jest, beforeEach } from "@jest/globals";
import express from "express";
import request from "supertest";

const addSeatsMock = jest.fn();

jest.unstable_mockModule("../../src/middlewares/auth.middleware.js", () => ({
  default: (req, res, next) => {
    req.user = {
      id: "admin-123",
      role: "ADMIN",
    };
    next();
  },
  authorizeAdmin: (req, res, next) => {
    if (req.user?.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Admin access required",
      });
    }
    next();
  },
}));

jest.unstable_mockModule("../../src/services/event.seats.service.js", () => ({
  addSeats: addSeatsMock,
}));

const { default: eventRoutes } = await import(
  "../../src/routes/event.routes.js"
);

const app = express();
app.use(express.json());
app.use("/api/events", eventRoutes);

describe("Add Seats Integration", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should add seats successfully", async () => {
    addSeatsMock.mockResolvedValue({
      id: "event-123",
      name: "Tech Conference",
      availableSeats: 150,
    });

    const response = await request(app)
      .post("/api/events/event-123/add-seats")
      .send({ seats: 50 });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe(
      "Event seats updated successfully",
    );
    expect(response.body.data.availableSeats).toBe(150);

    expect(addSeatsMock).toHaveBeenCalledWith({
      eventId: "event-123",
      seats: 50,
    });
  });

  it("should reject a missing seats field", async () => {
    const response = await request(app)
      .post("/api/events/event-123/add-seats")
      .send({});

    expect(response.status).toBe(400);
    expect(addSeatsMock).not.toHaveBeenCalled();
  });

  it("should reject zero seats", async () => {
    const response = await request(app)
      .post("/api/events/event-123/add-seats")
      .send({ seats: 0 });

    expect(response.status).toBe(400);
    expect(addSeatsMock).not.toHaveBeenCalled();
  });

  it("should reject negative seats", async () => {
    const response = await request(app)
      .post("/api/events/event-123/add-seats")
      .send({ seats: -10 });

    expect(response.status).toBe(400);
    expect(addSeatsMock).not.toHaveBeenCalled();
  });

  it("should reject decimal seat quantities", async () => {
    const response = await request(app)
      .post("/api/events/event-123/add-seats")
      .send({ seats: 2.5 });

    expect(response.status).toBe(400);
    expect(addSeatsMock).not.toHaveBeenCalled();
  });

  it("should reject string seat quantities", async () => {
    const response = await request(app)
      .post("/api/events/event-123/add-seats")
      .send({ seats: "50" });

    expect(response.status).toBe(400);
    expect(addSeatsMock).not.toHaveBeenCalled();
  });
});
