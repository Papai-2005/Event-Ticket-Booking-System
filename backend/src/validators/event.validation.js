import { z } from "zod";

import { EVENT_CATEGORIES } from "../constants/event.constants.js";

const eventFields = {
  eventCode: z
    .string()
    .trim()
    .min(3, "Event code must contain at least 3 characters")
    .max(30, "Event code cannot exceed 30 characters")
    .regex(
      /^[A-Z0-9-]+$/,
      "Event code must contain uppercase letters, numbers or hyphens"
    ),

  name: z
    .string()
    .trim()
    .min(3, "Event name must contain at least 3 characters")
    .max(100, "Event name cannot exceed 100 characters"),

  venue: z
    .string()
    .trim()
    .min(3, "Venue must contain at least 3 characters")
    .max(150, "Venue cannot exceed 150 characters"),

  category: z.enum(EVENT_CATEGORIES),

  dateTime: z.coerce
    .date()
    .refine(
      (date) => date.getTime() > Date.now(),
      "Event date must be in the future"
    ),

  ticketPrice: z
    .number()
    .finite()
    .min(0, "Ticket price cannot be negative"),

  availableSeats: z
    .number()
    .int()
    .min(0, "Available seats cannot be negative")
};

export const createEventSchema = z.object(eventFields);

export const updateEventSchema = z
  .object(eventFields)
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one field must be provided for update"
  );
