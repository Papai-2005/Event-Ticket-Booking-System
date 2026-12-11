import { searchEvents } from "../services/event.search.service.js";

import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

export const searchEventsController = asyncHandler(
  async (req, res) => {
    const result = await searchEvents(req.validatedQuery);

    const response = new ApiResponse(
      200,
      "Events searched successfully",
      result
    );

    return res.status(200).json(response);
  }
);
