import { describe, expect, it, jest, beforeEach } from "@jest/globals";
import express from "express";
import request from "supertest";

const searchEventsMock = jest.fn();

jest.unstable_mockModule("../../src/services/event.search.service.js", () => ({
  searchEvents: searchEventsMock
}));

const { searchEventsController } = await import(
  "../../src/controllers/event.search.controller.js"
);

const validateQuery = (await import(
  "../../src/middlewares/validateQuery.middleware.js"
)).default;

const { searchEventSchema } = await import(
  "../../src/validators/event.search.validation.js"
);

const app = express();

app.get(
  "/api/events/search",
  validateQuery(searchEventSchema),
  searchEventsController
);

describe("GET /api/events/search", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should return matching events", async () => {
    searchEventsMock.mockResolvedValue({
      events: [{ id: "event-1", name: "Music Festival" }],
      pagination: {
        currentPage: 1,
        limit: 10,
        totalResults: 1,
        totalPages: 1,
        hasNextPage: false,
        hasPreviousPage: false
      }
    });

    const response = await request(app)
      .get("/api/events/search?name=Music");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.events).toHaveLength(1);
  });

  it("should reject invalid search parameters", async () => {
    const response = await request(app)
      .get("/api/events/search?minPrice=1000&maxPrice=100");

    expect(response.status).toBe(400);
    expect(searchEventsMock).not.toHaveBeenCalled();
  });

  it("should apply default pagination", async () => {
    searchEventsMock.mockResolvedValue({
      events: [],
      pagination: {
        currentPage: 1,
        limit: 10,
        totalResults: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPreviousPage: false
      }
    });

    const response = await request(app)
      .get("/api/events/search");

    expect(response.status).toBe(200);

    expect(searchEventsMock).toHaveBeenCalledWith(
      expect.objectContaining({
        page: 1,
        limit: 10
      })
    );
  });

  it("should reject an unsupported sorting field", async () => {
    const response = await request(app)
      .get("/api/events/search?sortBy=password");

    expect(response.status).toBe(400);
  });
});
