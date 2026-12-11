import { describe, expect, it, jest, beforeEach } from "@jest/globals";
import express from "express";
import request from "supertest";

const serviceMocks = {
  createEvent: jest.fn(),
  updateEvent: jest.fn(),
  deleteEvent: jest.fn(),
  getUpcomingEvents: jest.fn(),
  getEventById: jest.fn()
};

jest.unstable_mockModule("../../src/services/event.service.js", () => ({
  ...serviceMocks
}));

jest.unstable_mockModule("../../src/middlewares/auth.middleware.js", () => ({
  default: (req, res, next) => {
    if (req.headers.authorization === "Bearer admin-token") {
      req.user = { id: "admin-1", role: "ADMIN" };
      return next();
    }

    if (req.headers.authorization === "Bearer user-token") {
      req.user = { id: "user-1", role: "USER" };
      return next();
    }

    return res.status(401).json({
      success: false,
      message: "Unauthorized",
      errors: []
    });
  },
  authorizeAdmin: (req, res, next) => {
    if (req.user?.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Forbidden",
        errors: []
      });
    }

    return next();
  }
}));

const { default: eventRoutes } = await import(
  "../../src/routes/event.routes.js"
);

const app = express();
app.use(express.json());
app.use("/api/events", eventRoutes);

const validEvent = {
  eventCode: "EVT-2027-001",
  name: "Music Festival",
  venue: "Kolkata Stadium",
  category: "CONCERT",
  dateTime: "2027-06-20T18:00:00.000Z",
  ticketPrice: 500,
  availableSeats: 100
};

describe("Event Routes", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should retrieve upcoming events publicly", async () => {
    serviceMocks.getUpcomingEvents.mockResolvedValue([
      { id: "event-1" }
    ]);

    const response = await request(app).get("/api/events");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  it("should reject event creation without authentication", async () => {
    const response = await request(app)
      .post("/api/events")
      .send(validEvent);

    expect(response.status).toBe(401);
  });

  it("should reject event creation by a normal user", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", "Bearer user-token")
      .send(validEvent);

    expect(response.status).toBe(403);
  });

  it("should allow an Admin to create an event", async () => {
    serviceMocks.createEvent.mockResolvedValue({
      id: "event-1",
      ...validEvent
    });

    const response = await request(app)
      .post("/api/events")
      .set("Authorization", "Bearer admin-token")
      .send(validEvent);

    expect(response.status).toBe(201);
    expect(serviceMocks.createEvent).toHaveBeenCalled();
  });

  it("should reject invalid event data", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", "Bearer admin-token")
      .send({
        ...validEvent,
        ticketPrice: -100
      });

    expect(response.status).toBe(400);
    expect(serviceMocks.createEvent).not.toHaveBeenCalled();
  });

  it("should allow an Admin to update an event", async () => {
    serviceMocks.updateEvent.mockResolvedValue({
      id: "event-1",
      name: "Updated Festival"
    });

    const response = await request(app)
      .put("/api/events/event-1")
      .set("Authorization", "Bearer admin-token")
      .send({ name: "Updated Festival" });

    expect(response.status).toBe(200);
  });

  it("should allow an Admin to delete an event", async () => {
    serviceMocks.deleteEvent.mockResolvedValue(undefined);

    const response = await request(app)
      .delete("/api/events/event-1")
      .set("Authorization", "Bearer admin-token");

    expect(response.status).toBe(200);
  });
});
