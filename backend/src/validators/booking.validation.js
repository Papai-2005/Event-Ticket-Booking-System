import { z } from "zod";
import {
  MIN_TICKETS_PER_BOOKING,
  MAX_TICKETS_PER_BOOKING,
} from "../constants/booking.constants.js";

export const bookTicketsSchema = z.object({
  tickets: z
    .number()
    .int("Ticket quantity must be an integer")
    .min(MIN_TICKETS_PER_BOOKING, "At least one ticket is required")
    .max(
      MAX_TICKETS_PER_BOOKING,
      `You can book a maximum of ${MAX_TICKETS_PER_BOOKING} tickets`,
    ),
});