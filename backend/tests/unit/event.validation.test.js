import { describe, expect, it } from "@jest/globals";

import {
  createEventSchema,
  updateEventSchema
} from "../../src/validators/event.validation.js";

const validEvent = {
  eventCode: "EVT-2027-001",
  name: "Summer Music Festival",
  venue: "Kolkata Stadium",
  category: "CONCERT",
  dateTime: "2027-06-20T18:00:00.000Z",
  ticketPrice: 999,
  availableSeats: 500
};

describe("Event Validation", () => {
  describe("createEventSchema", () => {
    it("should accept valid event data", () => {
      const result = createEventSchema.safeParse(validEvent);

      expect(result.success).toBe(true);
    });

    it("should reject missing event code", () => {
  const { eventCode: _, ...data } = validEvent;

  const result = createEventSchema.safeParse(data);

  expect(result.success).toBe(false);
});

    it("should reject invalid event category", () => {
      const result = createEventSchema.safeParse({
        ...validEvent,
        category: "PARTY"
      });

      expect(result.success).toBe(false);
    });

    it("should reject past event dates", () => {
      const result = createEventSchema.safeParse({
        ...validEvent,
        dateTime: "2020-01-01T10:00:00.000Z"
      });

      expect(result.success).toBe(false);
    });

    it("should reject negative ticket prices", () => {
      const result = createEventSchema.safeParse({
        ...validEvent,
        ticketPrice: -100
      });

      expect(result.success).toBe(false);
    });

    it("should reject negative available seats", () => {
      const result = createEventSchema.safeParse({
        ...validEvent,
        availableSeats: -10
      });

      expect(result.success).toBe(false);
    });

    it("should reject decimal available seats", () => {
      const result = createEventSchema.safeParse({
        ...validEvent,
        availableSeats: 10.5
      });

      expect(result.success).toBe(false);
    });
  });

  describe("updateEventSchema", () => {
    it("should accept partial updates", () => {
      const result = updateEventSchema.safeParse({
        name: "Updated Music Festival"
      });

      expect(result.success).toBe(true);
    });

    it("should reject an empty update", () => {
      const result = updateEventSchema.safeParse({});

      expect(result.success).toBe(false);
    });

    it("should reject invalid update data", () => {
      const result = updateEventSchema.safeParse({
        ticketPrice: -50
      });

      expect(result.success).toBe(false);
    });
  });
});

