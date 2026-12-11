import { z } from "zod";

export const addSeatsSchema = z.object({
  seats: z
    .number({
      required_error: "Seat quantity is required",
      invalid_type_error: "Seat quantity must be a number",
    })
    .int("Seat quantity must be an integer")
    .positive("At least one seat must be added"),
});
