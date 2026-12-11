import { addSeats } from "../services/event.seats.service.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

export const addSeatsController = asyncHandler(async (req, res) => {
  const updatedEvent = await addSeats({
    eventId: req.params.id,
    seats: req.body.seats,
  });

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        "Event seats updated successfully",
        updatedEvent,
      ),
    );
});
