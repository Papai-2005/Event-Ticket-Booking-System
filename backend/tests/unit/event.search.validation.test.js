import { describe, expect, it } from "@jest/globals";

import {
  searchEventSchema
} from "../../src/validators/event.search.validation.js";

describe("Event Search Validation", () => {
  it("should accept valid search parameters", () => {
    const result = searchEventSchema.safeParse({
      name: "Music",
      venue: "Kolkata",
      category: "CONCERT",
      minPrice: "100",
      maxPrice: "1000",
      page: "1",
      limit: "10"
    });

    expect(result.success).toBe(true);
  });

  it("should reject an invalid start date format", () => {
  const result = searchEventSchema.safeParse({
    startDate: "not-a-valid-date",
  });

  expect(result.success).toBe(false);
});


  it("should apply default pagination values", () => {
    const result = searchEventSchema.safeParse({});

    expect(result.success).toBe(true);
    expect(result.data.page).toBe(1);
    expect(result.data.limit).toBe(10);
  });

  it("should reject invalid categories", () => {
    const result = searchEventSchema.safeParse({
      category: "PARTY"
    });

    expect(result.success).toBe(false);
  });

  it("should reject negative minimum prices", () => {
    const result = searchEventSchema.safeParse({
      minPrice: "-100"
    });

    expect(result.success).toBe(false);
  });

  it("should reject a maximum price lower than minimum price", () => {
    const result = searchEventSchema.safeParse({
      minPrice: "1000",
      maxPrice: "500"
    });

    expect(result.success).toBe(false);
  });

  it("should reject invalid date ranges", () => {
    const result = searchEventSchema.safeParse({
      startDate: "2027-08-01",
      endDate: "2027-07-01"
    });

    expect(result.success).toBe(false);
  });

  it("should reject a page below one", () => {
    const result = searchEventSchema.safeParse({
      page: "0"
    });

    expect(result.success).toBe(false);
  });

  it("should reject a limit above the maximum", () => {
    const result = searchEventSchema.safeParse({
      limit: "101"
    });

    expect(result.success).toBe(false);
  });

  it("should reject unsupported sorting fields", () => {
    const result = searchEventSchema.safeParse({
      sortBy: "password"
    });

    expect(result.success).toBe(false);
  });

  it("should reject unsupported sorting order", () => {
    const result = searchEventSchema.safeParse({
      sortOrder: "random"
    });

    expect(result.success).toBe(false);
  });
});
