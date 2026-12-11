import { describe, expect, it } from "@jest/globals";
import ApiResponse from "../../src/utils/ApiResponse.js";

describe("ApiResponse", () => {
  it("should create a successful API response", () => {
    const response = new ApiResponse(
      200,
      "Events retrieved successfully",
      [{ id: "event-1" }]
    );

    expect(response.statusCode).toBe(200);
    expect(response.message).toBe(
      "Events retrieved successfully"
    );
    expect(response.data).toEqual([
      { id: "event-1" }
    ]);
    expect(response.success).toBe(true);
  });

  it("should create a response with empty data by default", () => {
    const response = new ApiResponse(
      200,
      "Operation successful"
    );

    expect(response.data).toBeNull();
    expect(response.success).toBe(true);
  });

  it("should identify unsuccessful HTTP status codes", () => {
    const response = new ApiResponse(
      400,
      "Invalid request"
    );

    expect(response.success).toBe(false);
  });
});
