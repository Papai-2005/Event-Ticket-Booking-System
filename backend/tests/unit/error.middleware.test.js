import { describe, expect, it, jest } from "@jest/globals";
import errorMiddleware from "../../src/middlewares/error.middleware.js";
import ApiError from "../../src/utils/ApiError.js";

describe("errorMiddleware", () => {
  it("should return a custom ApiError response", () => {
    const req = {};
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };

    const error = new ApiError(404, "Event not found");

    errorMiddleware(error, req, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Event not found",
      errors: []
    });
  });

  it("should hide unexpected internal error details", () => {
    const req = {};
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };

    errorMiddleware(new Error("Database password exposed"), req, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Internal Server Error",
      errors: []
    });
  });
});
