import { describe, expect, it, jest, beforeEach } from "@jest/globals";

const queryRawMock = jest.fn();

jest.unstable_mockModule("../../src/config/database.js", () => ({
  default: {
    $queryRaw: queryRawMock
  }
}));

const { default: app } = await import("../../src/app.js");
const request = (await import("supertest")).default;

describe("GET /api/health", () => {
  beforeEach(() => {
    queryRawMock.mockReset();
  });

  it("should return healthy status when the database is connected", async () => {
    queryRawMock.mockResolvedValue([{ result: 1 }]);

    const response = await request(app).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.database).toBe("connected");
  });

  it("should return service unavailable when the database is disconnected", async () => {
    queryRawMock.mockRejectedValue(new Error("Database unavailable"));

    const response = await request(app).get("/api/health");

    expect(response.status).toBe(503);
    expect(response.body.success).toBe(false);
    expect(response.body.database).toBe("disconnected");
  });
});
