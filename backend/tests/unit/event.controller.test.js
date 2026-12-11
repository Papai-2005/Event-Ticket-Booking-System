import { describe, expect, it, jest, beforeEach } from "@jest/globals";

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

const {
  createEventController,
  updateEventController,
  deleteEventController,
  getUpcomingEventsController,
  getEventByIdController
} = await import("../../src/controllers/event.controller.js");

const createResponse = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn()
});

describe("Event Controller", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should create an event", async () => {
    serviceMocks.createEvent.mockResolvedValue({ id: "event-1" });

    const req = { body: { name: "Music Festival" } };
    const res = createResponse();

    await createEventController(req, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        data: { id: "event-1" }
      })
    );
  });

  it("should update an event", async () => {
    serviceMocks.updateEvent.mockResolvedValue({ id: "event-1" });

    const req = {
      params: { id: "event-1" },
      body: { name: "Updated Festival" }
    };
    const res = createResponse();

    await updateEventController(req, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(200);
  });

  it("should delete an event", async () => {
    serviceMocks.deleteEvent.mockResolvedValue(undefined);

    const req = { params: { id: "event-1" } };
    const res = createResponse();

    await deleteEventController(req, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(200);
  });

  it("should retrieve upcoming events", async () => {
    serviceMocks.getUpcomingEvents.mockResolvedValue([
      { id: "event-1" }
    ]);

    const res = createResponse();

    await getUpcomingEventsController({}, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(200);
  });

  it("should retrieve an event by ID", async () => {
    serviceMocks.getEventById.mockResolvedValue({
      id: "event-1"
    });

    const req = { params: { id: "event-1" } };
    const res = createResponse();

    await getEventByIdController(req, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(200);
  });
});
