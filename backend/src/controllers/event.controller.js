import {
  createEvent,
  updateEvent,
  deleteEvent,
  getUpcomingEvents,
  getEventById
} from "../services/event.service.js";

import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

export const createEventController = asyncHandler(
  async (req, res) => {
    const event = await createEvent(req.body);

    const response = new ApiResponse(
      201,
      "Event created successfully",
      event
    );

    return res.status(201).json(response);
  }
);

export const updateEventController = asyncHandler(
  async (req, res) => {
    const event = await updateEvent(req.params.id, req.body);

    const response = new ApiResponse(
      200,
      "Event updated successfully",
      event
    );

    return res.status(200).json(response);
  }
);

export const deleteEventController = asyncHandler(
  async (req, res) => {
    await deleteEvent(req.params.id);

    const response = new ApiResponse(
      200,
      "Event deleted successfully"
    );

    return res.status(200).json(response);
  }
);

export const getUpcomingEventsController = asyncHandler(
  async (req, res) => {
    const events = await getUpcomingEvents();

    const response = new ApiResponse(
      200,
      "Upcoming events retrieved successfully",
      events
    );

    return res.status(200).json(response);
  }
);

export const getEventByIdController = asyncHandler(
  async (req, res) => {
    const event = await getEventById(req.params.id);

    const response = new ApiResponse(
      200,
      "Event retrieved successfully",
      event
    );

    return res.status(200).json(response);
  }
);
