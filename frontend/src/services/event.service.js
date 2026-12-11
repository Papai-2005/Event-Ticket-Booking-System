import api, { unwrapData } from "./api";

const normalizeEventsPayload = (data) => {
  if (Array.isArray(data)) {
    return {
      events: data,
      pagination: {
        page: 1,
        totalPages: 1,
        total: data.length,
      },
    };
  }

  const events = data?.events || [];
  const meta = data?.pagination || data || {};

  return {
    events,
    pagination: {
      page: Number(meta.page) || 1,
      totalPages: Number(meta.totalPages || meta.pages) || 1,
      total: Number(meta.total ?? meta.results ?? events.length),
    },
  };
};

export const getEvents = async (params = {}) => {
  const cleanedParams = Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== "" && value !== undefined && value !== null
    )
  );

  const filterKeys = Object.keys(cleanedParams).filter(
    (key) => key !== "page" && key !== "limit"
  );

  // Only hit /events/search when actual search/filter/sort params are present
  if (filterKeys.length === 0 && !cleanedParams.page) {
    const response = await api.get("/events");
    return normalizeEventsPayload(unwrapData(response));
  }

  const response = await api.get("/events/search", { params: cleanedParams });
  return normalizeEventsPayload(unwrapData(response));
};

export const getEventById = async (id) => {
  if (!id || id === "search") {
    throw new Error("Invalid event ID");
  }
  const response = await api.get(`/events/${id}`);
  const data = unwrapData(response);
  return data?.event || data;
};

export const createEvent = async (eventData) => {
  const response = await api.post("/events", eventData);
  return unwrapData(response);
};

export const updateEvent = async (id, eventData) => {
  const response = await api.put(`/events/${id}`, eventData);
  return unwrapData(response);
};

export const deleteEvent = async (id) => {
  const response = await api.delete(`/events/${id}`);
  return unwrapData(response);
};

export const addEventSeats = async (id, seats) => {
  const response = await api.post(`/events/${id}/add-seats`, { seats });
  return unwrapData(response);
};