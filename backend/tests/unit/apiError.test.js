import { describe, expect, it, jest, afterEach } from "@jest/globals";

import ApiError from "../../src/utils/ApiError.js";

describe("ApiError", () => {
  const originalCaptureStackTrace = Error.captureStackTrace;

  afterEach(() => {
    Error.captureStackTrace = originalCaptureStackTrace;
  });

  it("should create an error with all default properties", () => {
    const error = new ApiError(400);

    expect(error).toBeInstanceOf(Error);
    expect(error.message).toBe("Something went wrong");
    expect(error.statusCode).toBe(400);
    expect(error.success).toBe(false);
    expect(error.errors).toEqual([]);
    expect(error.isOperational).toBe(true);
  });

  it("should create an error with custom properties", () => {
    const errors = ["Invalid email"];

    const error = new ApiError(
      422,
      "Validation failed",
      errors,
      false,
    );

    expect(error.message).toBe("Validation failed");
    expect(error.statusCode).toBe(422);
    expect(error.success).toBe(false);
    expect(error.errors).toEqual(errors);
    expect(error.isOperational).toBe(false);
  });

  it("should capture the stack trace when captureStackTrace exists", () => {
    const captureStackTraceMock = jest.fn();

    Error.captureStackTrace = captureStackTraceMock;

    const error = new ApiError(500, "Internal server error");

    expect(captureStackTraceMock).toHaveBeenCalledWith(
      error,
      ApiError,
    );
  });

  it("should create an error when captureStackTrace is unavailable", () => {
    Error.captureStackTrace = undefined;

    const error = new ApiError(404, "Not found");

    expect(error).toBeInstanceOf(Error);
    expect(error.message).toBe("Not found");
    expect(error.statusCode).toBe(404);
  });
});
