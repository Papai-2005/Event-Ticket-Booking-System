import api, { unwrapData } from "./api";

export const bookTickets = async (eventId, tickets) => {
  const response = await api.post(`/events/${eventId}/book`, { tickets });
  return unwrapData(response);
};

export const getMyBookings = async () => {
  const response = await api.get("/bookings/me");
  const data = unwrapData(response);
  return data?.bookings || data || [];
};

export const getAllBookings = async () => {
  const response = await api.get("/bookings");
  const data = unwrapData(response);
  return data?.bookings || data || [];
};

export const cancelBooking = async (bookingId) => {
  const response = await api.post(`/bookings/${bookingId}/cancel`);
  return unwrapData(response);
};