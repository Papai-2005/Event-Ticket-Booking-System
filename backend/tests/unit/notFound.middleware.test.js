import { describe, expect, it, jest } from "@jest/globals";
import notFoundMiddleware from "../../src/middlewares/notFound.middleware.js";

describe("notFoundMiddleware", () => {
  it("should forward a 404 error for an unknown route", () => {
    const req = {
      originalUrl: "/api/unknown"
    };

    const next = jest.fn();

    notFoundMiddleware(req, {}, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0].statusCode).toBe(404);
    expect(next.mock.calls[0][0].message).toBe(
      "Route not found: /api/unknown"
    );
  });
});
