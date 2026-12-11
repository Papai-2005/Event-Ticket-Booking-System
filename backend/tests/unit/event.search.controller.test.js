import { describe, expect, it, jest, beforeEach } from "@jest/globals";

const searchEventsMock = jest.fn();

jest.unstable_mockModule("../../src/services/event.search.service.js", () => ({
  searchEvents: searchEventsMock
}));

const { searchEventsController } = await import(
  "../../src/controllers/event.search.controller.js"
);

const createResponse = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn()
});

describe("Event Search Controller", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should return search results successfully", async () => {
    const searchResult = {
      events: [{ id: "event-1" }],
      pagination: {
        currentPage: 1,
        limit: 10,
        totalResults: 1,
        totalPages: 1,
        hasNextPage: false,
        hasPreviousPage: false
      }
    };

    searchEventsMock.mockResolvedValue(searchResult);

    const req = {
      query: {
        name: "Music"
      }
    };

    const res = createResponse();

    await searchEventsController(req, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(200);

    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        data: searchResult
      })
    );
  });
});
