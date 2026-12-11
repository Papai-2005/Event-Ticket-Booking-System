
import { describe, expect, it, jest, beforeEach } from "@jest/globals";

const prismaMock = {
  event: {
    create: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    findMany: jest.fn(),
  },
};

jest.unstable_mockModule("../../src/config/database.js", () => ({
  default: prismaMock,
}));

const {
  createEvent,
  updateEvent,
  deleteEvent,
  getUpcomingEvents,
  getEventById,
} = await import("../../src/services/event.service.js");

describe("Event Service", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // CREATE EVENT
  describe("createEvent", () => {
    it("should create an event", async () => {
      const eventData = {
        eventCode: "EVT-001",
        name: "Music Festival",
        venue: "Kolkata Stadium",
        category: "CONCERT",
        dateTime: new Date(Date.now() + 86400000),
        ticketPrice: 500,
        availableSeats: 100,
      };

      prismaMock.event.create.mockResolvedValue({
        id: "event-1",
        ...eventData,
      });

      const result = await createEvent(eventData);

      expect(result.id).toBe("event-1");
      expect(prismaMock.event.create).toHaveBeenCalledWith({
        data: {
          ...eventData,
          dateTime: expect.any(Date),
        },
      });
    });

    it("should reject duplicate event codes", async () => {
      const error = new Error("Unique constraint failed");
      error.code = "P2002";

      prismaMock.event.create.mockRejectedValue(error);

      await expect(
        createEvent({
          eventCode: "EVT-001",
          dateTime: new Date(Date.now() + 86400000),
        }),
      ).rejects.toMatchObject({
        statusCode: 409,
        message: "Event code already exists",
      });
    });

    it("should reject past event dates", async () => {
      await expect(
        createEvent({
          eventCode: "EVT-002",
          dateTime: new Date("2020-01-01"),
        }),
      ).rejects.toMatchObject({
        statusCode: 400,
        message: "Event date must be in the future",
      });

      expect(prismaMock.event.create).not.toHaveBeenCalled();
    });

    it("should propagate unexpected database errors", async () => {
      const error = new Error("Database connection failed");

      prismaMock.event.create.mockRejectedValue(error);

      await expect(
        createEvent({
          eventCode: "EVT-ERROR",
          dateTime: new Date(Date.now() + 86400000),
        }),
      ).rejects.toThrow("Database connection failed");
    });
  });

  // UPDATE EVENT
  describe("updateEvent", () => {
    it("should update an existing event", async () => {
      prismaMock.event.findUnique.mockResolvedValue({
        id: "event-1",
      });

      prismaMock.event.update.mockResolvedValue({
        id: "event-1",
        name: "Updated Festival",
      });

      const result = await updateEvent("event-1", {
        name: "Updated Festival",
      });

      expect(result.name).toBe("Updated Festival");
      expect(prismaMock.event.update).toHaveBeenCalledWith({
        where: {
          id: "event-1",
        },
        data: {
          name: "Updated Festival",
        },
      });
    });

    it("should reject updates for missing events", async () => {
      prismaMock.event.findUnique.mockResolvedValue(null);

      await expect(
        updateEvent("missing-event", {
          name: "New Name",
        }),
      ).rejects.toMatchObject({
        statusCode: 404,
        message: "Event not found",
      });

      expect(prismaMock.event.update).not.toHaveBeenCalled();
    });

    it("should reject an update with an existing event code", async () => {
      prismaMock.event.findUnique.mockResolvedValue({
        id: "event-1",
      });

      const error = new Error("Unique constraint failed");
      error.code = "P2002";

      prismaMock.event.update.mockRejectedValue(error);

      await expect(
        updateEvent("event-1", {
          eventCode: "EVT-EXISTING",
        }),
      ).rejects.toMatchObject({
        statusCode: 409,
        message: "Event code already exists",
      });
    });

    it("should reject an update containing a past event date", async () => {
      prismaMock.event.findUnique.mockResolvedValue({
        id: "event-1",
      });

      await expect(
        updateEvent("event-1", {
          dateTime: new Date("2020-01-01"),
        }),
      ).rejects.toMatchObject({
        statusCode: 400,
        message: "Event date must be in the future",
      });

      expect(prismaMock.event.update).not.toHaveBeenCalled();
    });

    it("should propagate unexpected database errors during update", async () => {
      prismaMock.event.findUnique.mockResolvedValue({
        id: "event-1",
      });

      const error = new Error("Database connection failed");

      prismaMock.event.update.mockRejectedValue(error);

      await expect(
        updateEvent("event-1", {
          name: "Updated Festival",
        }),
      ).rejects.toThrow("Database connection failed");
    });
  });

  // DELETE EVENT
  describe("deleteEvent", () => {
    it("should delete an event without bookings", async () => {
      prismaMock.event.findUnique.mockResolvedValue({
        id: "event-123",
        _count: {
          bookings: 0,
        },
      });

      prismaMock.event.delete.mockResolvedValue({
        id: "event-123",
      });

      await expect(
        deleteEvent("event-123"),
      ).resolves.toBeUndefined();

      expect(prismaMock.event.findUnique).toHaveBeenCalledWith({
        where: {
          id: "event-123",
        },
        include: {
          _count: {
            select: {
              bookings: true,
            },
          },
        },
      });

      expect(prismaMock.event.delete).toHaveBeenCalledWith({
        where: {
          id: "event-123",
        },
      });
    });

    it("should reject deleting an event that has existing bookings", async () => {
      prismaMock.event.findUnique.mockResolvedValue({
        id: "event-123",
        _count: {
          bookings: 2,
        },
      });

      await expect(
        deleteEvent("event-123"),
      ).rejects.toMatchObject({
        statusCode: 409,
        message: "Cannot delete an event with existing bookings",
      });

      expect(prismaMock.event.delete).not.toHaveBeenCalled();
    });

    it("should reject deleting a missing event", async () => {
      prismaMock.event.findUnique.mockResolvedValue(null);

      await expect(
        deleteEvent("missing-event"),
      ).rejects.toMatchObject({
        statusCode: 404,
        message: "Event not found",
      });

      expect(prismaMock.event.delete).not.toHaveBeenCalled();
    });
  });

  // GET EVENT BY ID
  describe("getEventById", () => {
    it("should retrieve an existing event", async () => {
      const event = {
        id: "event-1",
        name: "Music Festival",
      };

      prismaMock.event.findUnique.mockResolvedValue(event);

      const result = await getEventById("event-1");

      expect(result).toEqual(event);
    });

    it("should reject retrieving a missing event", async () => {
      prismaMock.event.findUnique.mockResolvedValue(null);

      await expect(
        getEventById("missing-event"),
      ).rejects.toMatchObject({
        statusCode: 404,
        message: "Event not found",
      });
    });
  });

  // GET UPCOMING EVENTS
  describe("getUpcomingEvents", () => {
    it("should return upcoming events ordered by date", async () => {
      const events = [
        {
          id: "event-1",
        },
        {
          id: "event-2",
        },
      ];

      prismaMock.event.findMany.mockResolvedValue(events);

      const result = await getUpcomingEvents();

      expect(result).toEqual(events);

      expect(prismaMock.event.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            dateTime: {
              gt: expect.any(Date),
            },
          },
          orderBy: {
            dateTime: "asc",
          },
        }),
      );
    });
  });
});

