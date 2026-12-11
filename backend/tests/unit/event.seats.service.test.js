import { describe, expect, it, jest, beforeEach } from "@jest/globals";

const prismaMock = {
  event: {
    update: jest.fn(),
  },
};

jest.unstable_mockModule("../../src/config/database.js", () => ({
  default: prismaMock,
}));

const { addSeats } = await import(
  "../../src/services/event.seats.service.js"
);

describe("Add Seats Service", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should increase the available seats for an event", async () => {
    const updatedEvent = {
      id: "event-123",
      name: "Tech Conference",
      availableSeats: 150,
    };

    prismaMock.event.update.mockResolvedValue(updatedEvent);

    const result = await addSeats({
      eventId: "event-123",
      seats: 50,
    });

    expect(prismaMock.event.update).toHaveBeenCalledWith({
      where: {
        id: "event-123",
      },
      data: {
        availableSeats: {
          increment: 50,
        },
      },
    });

    expect(result).toEqual(updatedEvent);
  });

  it("should add one seat successfully", async () => {
    const updatedEvent = {
      id: "event-123",
      availableSeats: 101,
    };

    prismaMock.event.update.mockResolvedValue(updatedEvent);

    const result = await addSeats({
      eventId: "event-123",
      seats: 1,
    });

    expect(result.availableSeats).toBe(101);
  });

  it("should throw 404 when the event does not exist", async () => {
    const prismaError = new Error("Record not found");
    prismaError.code = "P2025";

    prismaMock.event.update.mockRejectedValue(prismaError);

    await expect(
      addSeats({
        eventId: "missing-event",
        seats: 50,
      }),
    ).rejects.toMatchObject({
      statusCode: 404,
      message: "Event not found",
    });
  });

  it("should rethrow unexpected database errors", async () => {
    const databaseError = new Error("Database connection failed");

    prismaMock.event.update.mockRejectedValue(databaseError);

    await expect(
      addSeats({
        eventId: "event-123",
        seats: 50,
      }),
    ).rejects.toThrow("Database connection failed");
  });
});
