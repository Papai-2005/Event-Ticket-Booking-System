import {
  bookTickets,
  getMyBookings,
  cancelBooking,
  getAllBookings,
} from "../services/booking.service.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

export const bookTicketsController = asyncHandler(async (req, res) => {
  const booking = await bookTickets({
    eventId: req.params.id,
    userId: req.user.id,
    tickets: req.body.tickets,
  });

  return res.status(201).json(
    new ApiResponse(201, "Tickets booked successfully", booking),
  );
});

export const getMyBookingsController = asyncHandler(async (req, res) => {
  const bookings = await getMyBookings(req.user.id);

  return res.status(200).json(
    new ApiResponse(200, "Bookings retrieved successfully", {
      bookings,
      results: bookings.length,
    }),
  );
});

export const cancelBookingController = asyncHandler(async (req, res) => {
  const booking = await cancelBooking({
    bookingId: req.params.id,
    userId: req.user.id,
  });

  return res.status(200).json(
    new ApiResponse(200, "Booking cancelled successfully", booking),
  );
});

// ...existing controllers (bookTicketsController, getMyBookingsController, cancelBookingController)...

export const getAllBookingsController = asyncHandler(async (req, res) => {
  const bookings = await getAllBookings();

  return res.status(200).json(
    new ApiResponse(200, "All bookings retrieved successfully", {
      bookings,
      results: bookings.length,
    })
  );
});