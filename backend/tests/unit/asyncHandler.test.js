import { describe, expect, it, jest } from "@jest/globals";
import asyncHandler from "../../src/utils/asyncHandler.js";

describe("asyncHandler", () => {
  it("should execute an asynchronous handler", async () => {
    const handler = jest.fn().mockResolvedValue("success");
    const wrappedHandler = asyncHandler(handler);

    const req = {};
    const res = {};
    const next = jest.fn();

    await wrappedHandler(req, res, next);

    expect(handler).toHaveBeenCalledWith(req, res, next);
    expect(next).not.toHaveBeenCalled();
  });

  it("should forward rejected promises to next", async () => {
    const error = new Error("Something failed");
    const handler = jest.fn().mockRejectedValue(error);
    const wrappedHandler = asyncHandler(handler);

    const next = jest.fn();

    await wrappedHandler({}, {}, next);

    expect(next).toHaveBeenCalledWith(error);
  });
});
