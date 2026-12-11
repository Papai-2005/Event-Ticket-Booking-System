import { describe, expect, it, jest, beforeEach } from "@jest/globals";

const prismaMock = {
  event: {
    findMany: jest.fn(),
    count: jest.fn()
  }
};
prismaMock.$transaction = jest.fn((operations) => Promise.all(operations));
jest.unstable_mockModule("../../src/config/database.js", () => ({
  default: prismaMock
}));

const { searchEvents } = await import(
  "../../src/services/event.search.service.js"
);

describe("Event Search Service", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    prismaMock.event.findMany.mockResolvedValue([]);
    prismaMock.event.count.mockResolvedValue(0);
  });

  it("should return upcoming events with default pagination", async () => {
    await searchEvents({});

    expect(prismaMock.event.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          dateTime: { gt: expect.any(Date) }
        }),
        skip: 0,
        take: 10
      })
    );
  });

  it("should search event names case-insensitively", async () => {
    await searchEvents({
      name: "Music"
    });

    expect(prismaMock.event.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          OR: expect.arrayContaining([
            {
              name: {
                contains: "Music",
                mode: "insensitive"
              }
            }
          ])
        })
      })
    );
  });

  it("should filter events by venue", async () => {
    await searchEvents({
      venue: "Kolkata"
    });

    expect(prismaMock.event.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          venue: {
            contains: "Kolkata",
            mode: "insensitive"
          }
        })
      })
    );
  });

  it("should filter by event category", async () => {
    await searchEvents({
      category: "CONCERT"
    });

    expect(prismaMock.event.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          category: "CONCERT"
        })
      })
    );
  });

  it("should return an empty result when no events match", async () => {
  prismaMock.event.findMany.mockResolvedValue([]);
  prismaMock.event.count.mockResolvedValue(0);

  const result = await searchEvents({
    name: "Nonexistent Event"
  });

  expect(result.events).toEqual([]);
  expect(result.pagination.totalResults).toBe(0);
  expect(result.pagination.totalPages).toBe(0);
});

it("should support a minimum price without a maximum price", async () => {
  await searchEvents({
    minPrice: 500
  });

  expect(prismaMock.event.findMany).toHaveBeenCalledWith(
    expect.objectContaining({
      where: expect.objectContaining({
        ticketPrice: { gte: 500 }
      })
    })
  );
});

it("should support a maximum price without a minimum price", async () => {
  await searchEvents({
    maxPrice: 1000
  });

  expect(prismaMock.event.findMany).toHaveBeenCalledWith(
    expect.objectContaining({
      where: expect.objectContaining({
        ticketPrice: { lte: 1000 }
      })
    })
  );
});

it("should propagate database errors", async () => {
  prismaMock.event.findMany.mockRejectedValue(
    new Error("Database unavailable")
  );

  await expect(searchEvents({})).rejects.toThrow(
    "Database unavailable"
  );
});

  it("should filter by ticket price range", async () => {
    await searchEvents({
      minPrice: 100,
      maxPrice: 1000
    });

    expect(prismaMock.event.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          ticketPrice: {
            gte: 100,
            lte: 1000
          }
        })
      })
    );
  });

  it("should apply date range filters", async () => {
    const startDate = new Date("2027-06-01");
    const endDate = new Date("2027-06-30");

    await searchEvents({
      startDate,
      endDate
    });

    expect(prismaMock.event.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          dateTime: {
            gt: expect.any(Date),
            gte: startDate,
            lte: endDate
          }
        })
      })
    );
  });

  it("should apply pagination", async () => {
    await searchEvents({
      page: 3,
      limit: 5
    });

    expect(prismaMock.event.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        skip: 10,
        take: 5
      })
    );
  });

  it("should apply sorting", async () => {
    await searchEvents({
      sortBy: "ticketPrice",
      sortOrder: "desc"
    });

    expect(prismaMock.event.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        orderBy: [
          { ticketPrice: "desc" },
          { id: "asc" }
        ]
      })
    );
  });

  it("should return events and pagination metadata", async () => {
    prismaMock.event.findMany.mockResolvedValue([
      { id: "event-1" },
      { id: "event-2" }
    ]);

    prismaMock.event.count.mockResolvedValue(12);

    const result = await searchEvents({
      page: 1,
      limit: 10
    });

    expect(result.events).toHaveLength(2);
    expect(result.pagination.totalResults).toBe(12);
    expect(result.pagination.totalPages).toBe(2);
    expect(result.pagination.hasNextPage).toBe(true);
    expect(result.pagination.hasPreviousPage).toBe(false);
  });
});
