import { describe, expect, it } from "@jest/globals";
import { addSeatsSchema } from "../../src/validators/event.seats.validation.js";

describe("Add Seats Validation", () => {
  it("should accept a valid positive integer", () => {
    expect(addSeatsSchema.safeParse({ seats: 50 }).success).toBe(true);
  });

  it("should accept adding one seat", () => {
    expect(addSeatsSchema.safeParse({ seats: 1 }).success).toBe(true);
  });

  it("should reject a missing seats field", () => {
    expect(addSeatsSchema.safeParse({}).success).toBe(false);
  });

  it("should reject zero seats", () => {
    expect(addSeatsSchema.safeParse({ seats: 0 }).success).toBe(false);
  });

  it("should reject negative seats", () => {
    expect(addSeatsSchema.safeParse({ seats: -5 }).success).toBe(false);
  });

  it("should reject decimal quantities", () => {
    expect(addSeatsSchema.safeParse({ seats: 2.5 }).success).toBe(false);
  });

  it("should reject string values", () => {
    expect(addSeatsSchema.safeParse({ seats: "50" }).success).toBe(false);
  });

  it("should reject null values", () => {
    expect(addSeatsSchema.safeParse({ seats: null }).success).toBe(false);
  });
});
