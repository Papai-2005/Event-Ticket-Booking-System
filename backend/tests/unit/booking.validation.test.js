import { describe, expect, it } from "@jest/globals";
import { bookTicketsSchema } from "../../src/validators/booking.validation.js";

describe("Book Tickets Validation", () => {
  it("should accept a valid ticket quantity", () => {
    const result = bookTicketsSchema.safeParse({ tickets: 2 });

    expect(result.success).toBe(true);
  });

  it("should reject a missing ticket quantity", () => {
    const result = bookTicketsSchema.safeParse({});

    expect(result.success).toBe(false);
  });

  it("should reject zero tickets", () => {
    const result = bookTicketsSchema.safeParse({ tickets: 0 });

    expect(result.success).toBe(false);
  });

  it("should reject negative tickets", () => {
    const result = bookTicketsSchema.safeParse({ tickets: -1 });

    expect(result.success).toBe(false);
  });

  it("should reject decimal ticket quantities", () => {
    const result = bookTicketsSchema.safeParse({ tickets: 1.5 });

    expect(result.success).toBe(false);
  });

  it("should reject quantities above the maximum", () => {
    const result = bookTicketsSchema.safeParse({ tickets: 11 });

    expect(result.success).toBe(false);
  });

  it("should reject a string instead of a number", () => {
    const result = bookTicketsSchema.safeParse({ tickets: "2" });

    expect(result.success).toBe(false);
  });
});