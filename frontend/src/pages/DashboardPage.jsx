import { useCallback, useEffect, useState } from "react";
import {
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Edit3,
  Plus,
  Printer,
  RefreshCw,
  Search,
  Ticket,
  Trash2,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import ErrorMessage from "../components/common/ErrorMessage";
import Loader from "../components/common/Loader";
import AdminEventForm from "../components/dashboard/AdminEventForm";
import BookingCard from "../components/dashboard/BookingCard";
import { useAuth } from "../context/AuthContext";
import { getApiError } from "../services/api";
import {
  cancelBooking,
  getAllBookings,
  getMyBookings,
} from "../services/booking.service";
import {
  addEventSeats,
  createEvent,
  deleteEvent,
  getEvents,
  updateEvent,
} from "../services/event.service";

export default function DashboardPage() {
  const { user, isAdmin } = useAuth();

  const [adminTab, setAdminTab] = useState("events");
  const [bookings, setBookings] = useState([]);
  const [allBookings, setAllBookings] = useState([]);
  const [bookingSearch, setBookingSearch] = useState("");
  const [events, setEvents] = useState([]);
  const [editingEvent, setEditingEvent] = useState(null);
  const [expandedEventId, setExpandedEventId] = useState(null);
  const [seatInputs, setSeatInputs] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [cancellingId, setCancellingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchDashboardData = useCallback(async () => {
    const myBookingsList = await getMyBookings();
    if (!isAdmin) {
      return { myBookingsList, eventsList: [], allBookingsList: [] };
    }
    const [eventsResult, bookingsList] = await Promise.all([
      getEvents({ limit: 50 }),
      getAllBookings(),
    ]);
    return {
      myBookingsList,
      eventsList: eventsResult.events,
      allBookingsList: bookingsList,
    };
  }, [isAdmin]);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { myBookingsList, eventsList, allBookingsList } =
        await fetchDashboardData();
      setBookings(myBookingsList);
      setEvents(eventsList);
      setAllBookings(allBookingsList);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, [fetchDashboardData]);

  useEffect(() => {
    let active = true;

    fetchDashboardData()
      .then(({ myBookingsList, eventsList, allBookingsList }) => {
        if (!active) return;
        setBookings(myBookingsList);
        setEvents(eventsList);
        setAllBookings(allBookingsList);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(getApiError(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [fetchDashboardData]);

  const handleCancel = async (booking) => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) return;

    setCancellingId(booking.id);
    setError("");
    setMessage("");

    try {
      await cancelBooking(booking.id);
      setMessage("Booking cancelled successfully.");
      await loadDashboard();
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setCancellingId(null);
    }
  };

  const handleSaveEvent = async (eventData, eventId) => {
    setSubmitting(true);
    setError("");
    setMessage("");

    try {
      if (eventId) {
        await updateEvent(eventId, eventData);
        setMessage("Event updated successfully.");
        setEditingEvent(null);
      } else {
        await createEvent(eventData);
        setMessage("Event created successfully.");
      }
      await loadDashboard();
    } catch (err) {
      throw new Error(getApiError(err), { cause: err });
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddSeats = async (eventId) => {
    const seats = Number(seatInputs[eventId]);

    if (!Number.isInteger(seats) || seats <= 0) {
      setError("Enter a positive whole number of seats to add.");
      return;
    }

    setError("");
    setMessage("");

    try {
      await addEventSeats(eventId, seats);
      setSeatInputs((prev) => ({ ...prev, [eventId]: "" }));
      setMessage(`Added ${seats} seats successfully.`);
      await loadDashboard();
    } catch (err) {
      setError(getApiError(err));
    }
  };

  const handleDelete = async (eventId) => {
    if (!window.confirm("Delete this event? This action cannot be undone.")) {
      return;
    }

    setError("");
    setMessage("");

    try {
      await deleteEvent(eventId);
      if (editingEvent?.id === eventId) {
        setEditingEvent(null);
      }
      setMessage("Event deleted successfully.");
      await loadDashboard();
    } catch (err) {
      setError(getApiError(err));
    }
  };

  if (loading) return <Loader text="Loading your dashboard..." />;

  const confirmedUserBookings = bookings.filter((b) => b.status === "CONFIRMED");
  const confirmedAdminBookings = allBookings.filter(
    (b) => b.status === "CONFIRMED"
  );
  const totalTicketsSold = confirmedAdminBookings.reduce(
    (sum, b) => sum + Number(b.tickets || 0),
    0
  );
  const totalRevenue = confirmedAdminBookings.reduce(
    (sum, b) => sum + Number(b.totalPrice || 0),
    0
  );
  const totalSeatsRemaining = events.reduce(
    (sum, ev) => sum + Number(ev.availableSeats || 0),
    0
  );

  const filteredAllBookings = allBookings.filter((b) => {
    const q = bookingSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      b.user?.name?.toLowerCase().includes(q) ||
      b.user?.email?.toLowerCase().includes(q) ||
      b.event?.name?.toLowerCase().includes(q) ||
      b.event?.venue?.toLowerCase().includes(q) ||
      b.event?.eventCode?.toLowerCase().includes(q)
    );
  });

  return (
    <section className="container-shell py-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
            {isAdmin ? "ADMIN CONTROL CENTER" : "YOUR ACCOUNT"}
          </p>
          <h1 className="mt-2 text-3xl font-extrabold text-slate-900">
            Hello, {user?.name}
          </h1>
          <p className="mt-1 text-slate-500">
            {isAdmin
              ? "Manage events, inspect who booked tickets, and view your receipts."
              : "View and manage your event ticket receipts."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {isAdmin && (
            <div className="flex flex-wrap rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setAdminTab("events")}
                className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                  adminTab === "events"
                    ? "bg-white text-blue-700 shadow"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Events & Sales ({events.length})
              </button>
              <button
                type="button"
                onClick={() => setAdminTab("all-bookings")}
                className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                  adminTab === "all-bookings"
                    ? "bg-white text-blue-700 shadow"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                All Bookings ({allBookings.length})
              </button>
              <button
                type="button"
                onClick={() => setAdminTab("my-bookings")}
                className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                  adminTab === "my-bookings"
                    ? "bg-white text-blue-700 shadow"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                My Receipts ({bookings.length})
              </button>
            </div>
          )}

          <button type="button" onClick={loadDashboard} className="btn-outline">
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {isAdmin && adminTab !== "my-bookings" ? (
          <>
            <div className="card p-5">
              <p className="text-xs font-bold uppercase text-slate-400">
                Total Events
              </p>
              <p className="mt-2 text-3xl font-extrabold text-slate-900">
                {events.length}
              </p>
            </div>
            <div className="card p-5">
              <p className="text-xs font-bold uppercase text-slate-400">
                Tickets Sold
              </p>
              <p className="mt-2 text-3xl font-extrabold text-green-700">
                {totalTicketsSold.toLocaleString("en-IN")}
              </p>
            </div>
            <div className="card p-5">
              <p className="text-xs font-bold uppercase text-slate-400">
                Total Revenue
              </p>
              <p className="mt-2 text-3xl font-extrabold text-blue-700">
                ₹{totalRevenue.toLocaleString("en-IN")}
              </p>
            </div>
            <div className="card p-5">
              <p className="text-xs font-bold uppercase text-slate-400">
                Seats Remaining
              </p>
              <p className="mt-2 text-3xl font-extrabold text-slate-900">
                {totalSeatsRemaining.toLocaleString("en-IN")}
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="card p-5">
              <p className="text-xs font-bold uppercase text-slate-400">
                Confirmed Tickets
              </p>
              <p className="mt-2 text-3xl font-extrabold text-green-700">
                {confirmedUserBookings.length}
              </p>
            </div>
            <div className="card p-5">
              <p className="text-xs font-bold uppercase text-slate-400">
                Total Receipts
              </p>
              <p className="mt-2 text-3xl font-extrabold text-slate-900">
                {bookings.length}
              </p>
            </div>
          </>
        )}
      </div>

      {error && (
        <div className="mb-5">
          <ErrorMessage message={error} />
        </div>
      )}

      {message && (
        <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700">
          {message}
        </div>
      )}

      {isAdmin && adminTab === "events" ? (
        <div className="space-y-10">
          <AdminEventForm
            key={editingEvent?.id || "create"}
            onSubmit={handleSaveEvent}
            submitting={submitting}
            editingEvent={editingEvent}
            onCancelEdit={() => setEditingEvent(null)}
          />

          <div>
            <h2 className="mb-5 text-2xl font-bold text-slate-900">
              Manage events & ticket sales ({events.length})
            </h2>

            {events.length === 0 ? (
              <div className="card py-12 text-center text-slate-500">
                No events found. Create your first event above.
              </div>
            ) : (
              <div className="space-y-4">
                {events.map((event) => {
                  const eventBookings = allBookings.filter(
                    (b) => b.eventId === event.id
                  );
                  const confirmedForEvent = eventBookings.filter(
                    (b) => b.status === "CONFIRMED"
                  );
                  const soldCount = confirmedForEvent.reduce(
                    (sum, b) => sum + Number(b.tickets || 0),
                    0
                  );
                  const eventRevenue = confirmedForEvent.reduce(
                    (sum, b) => sum + Number(b.totalPrice || 0),
                    0
                  );
                  const isExpanded = expandedEventId === event.id;

                  return (
                    <div key={event.id} className="card overflow-hidden">
                      <div className="flex flex-wrap items-center justify-between gap-4 p-5">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-600">
                              {event.eventCode}
                            </span>
                            <span className="rounded bg-blue-50 px-2 py-0.5 text-xs font-bold text-blue-700">
                              {event.category}
                            </span>
                            <span className="rounded bg-green-50 px-2 py-0.5 text-xs font-bold text-green-700">
                              {soldCount} seats sold · ₹
                              {eventRevenue.toLocaleString("en-IN")}
                            </span>
                          </div>

                          <h3 className="text-lg font-bold text-slate-900">
                            <Link
                              to={`/events/${event.id}`}
                              className="hover:text-blue-600"
                            >
                              {event.name}
                            </Link>
                          </h3>

                          <p className="text-sm text-slate-500">
                            {event.venue} ·{" "}
                            {new Date(event.dateTime).toLocaleString("en-IN", {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })}{" "}
                            · <strong>{event.availableSeats}</strong> seats left · ₹
                            {Number(event.ticketPrice).toLocaleString("en-IN")}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedEventId(isExpanded ? null : event.id)
                            }
                            className="btn-outline"
                          >
                            <Users size={16} />
                            Buyers ({eventBookings.length})
                            {isExpanded ? (
                              <ChevronUp size={15} />
                            ) : (
                              <ChevronDown size={15} />
                            )}
                          </button>

                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              min="1"
                              step="1"
                              placeholder="+Seats"
                              value={seatInputs[event.id] || ""}
                              onChange={(e) =>
                                setSeatInputs((prev) => ({
                                  ...prev,
                                  [event.id]: e.target.value,
                                }))
                              }
                              className="w-24 rounded-lg border border-slate-300 px-2.5 py-2 text-sm outline-none focus:border-blue-600"
                            />
                            <button
                              type="button"
                              onClick={() => handleAddSeats(event.id)}
                              className="btn-outline"
                            >
                              <Plus size={16} />
                              Add
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              setEditingEvent(event);
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                            className="btn-outline"
                          >
                            <Edit3 size={16} />
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(event.id)}
                            className="btn-danger"
                          >
                            <Trash2 size={16} />
                            Delete
                          </button>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="border-t border-slate-200 bg-slate-50 p-5">
                          <h4 className="mb-3 text-sm font-bold text-slate-800">
                            Ticket Buyers for {event.name} ({event.venue})
                          </h4>

                          {eventBookings.length === 0 ? (
                            <p className="text-sm text-slate-500">
                              No tickets booked for this event yet.
                            </p>
                          ) : (
                            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                              <table className="w-full text-left text-sm">
                                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-500">
                                  <tr>
                                    <th className="px-4 py-3">Buyer</th>
                                    <th className="px-4 py-3">Venue</th>
                                    <th className="px-4 py-3">Seats Booked</th>
                                    <th className="px-4 py-3">Total Paid</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3">Booked At</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                  {eventBookings.map((b) => (
                                    <tr key={b.id}>
                                      <td className="px-4 py-3">
                                        <p className="font-semibold text-slate-900">
                                          {b.user?.name || "Unknown"}
                                        </p>
                                        <p className="text-xs text-slate-500">
                                          {b.user?.email || "—"}
                                        </p>
                                      </td>
                                      <td className="px-4 py-3 text-slate-600">
                                        {event.venue}
                                      </td>
                                      <td className="px-4 py-3 font-bold text-slate-900">
                                        {b.tickets}
                                      </td>
                                      <td className="px-4 py-3 text-slate-700">
                                        ₹
                                        {Number(b.totalPrice).toLocaleString(
                                          "en-IN"
                                        )}
                                      </td>
                                      <td className="px-4 py-3">
                                        <span
                                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                                            b.status === "CONFIRMED"
                                              ? "bg-green-100 text-green-700"
                                              : "bg-slate-100 text-slate-600"
                                          }`}
                                        >
                                          {b.status}
                                        </span>
                                      </td>
                                      <td className="px-4 py-3 text-xs text-slate-500">
                                        {new Date(b.bookedAt).toLocaleString(
                                          "en-IN",
                                          {
                                            dateStyle: "medium",
                                            timeStyle: "short",
                                          }
                                        )}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : isAdmin && adminTab === "all-bookings" ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-2xl font-bold text-slate-900">
              All Customer Bookings ({filteredAllBookings.length})
            </h2>

            <div className="flex w-full max-w-sm items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 focus-within:border-blue-600">
              <Search size={17} className="text-slate-400" />
              <input
                type="text"
                value={bookingSearch}
                onChange={(e) => setBookingSearch(e.target.value)}
                placeholder="Search buyer, email, event, or venue..."
                className="w-full py-2.5 text-sm outline-none"
              />
            </div>
          </div>

          {filteredAllBookings.length === 0 ? (
            <div className="card py-14 text-center text-slate-500">
              No bookings match your search.
            </div>
          ) : (
            <div className="card overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">Who Booked</th>
                    <th className="px-5 py-3.5">Event</th>
                    <th className="px-5 py-3.5">Where (Venue)</th>
                    <th className="px-5 py-3.5">Seats</th>
                    <th className="px-5 py-3.5">Amount</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Booked On</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAllBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <p className="font-bold text-slate-900">
                          {b.user?.name || "Unknown User"}
                        </p>
                        <p className="text-xs text-slate-500">
                          {b.user?.email || "—"}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-900">
                          {b.event?.name || "Deleted Event"}
                        </p>
                        {b.event?.eventCode && (
                          <span className="text-xs font-bold text-slate-400">
                            {b.event.eventCode}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {b.event?.venue || "—"}
                      </td>
                      <td className="px-5 py-4 font-extrabold text-blue-700">
                        {b.tickets} {b.tickets === 1 ? "seat" : "seats"}
                      </td>
                      <td className="px-5 py-4 font-semibold text-slate-900">
                        ₹{Number(b.totalPrice).toLocaleString("en-IN")}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                            b.status === "CONFIRMED"
                              ? "bg-green-100 text-green-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-500">
                        {new Date(b.bookedAt).toLocaleString("en-IN", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-bold text-slate-900">
              My Ticket Receipts
            </h2>
            <div className="flex gap-2">
              {bookings.length > 0 && (
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="btn-outline"
                >
                  <Printer size={16} />
                  Print Receipts
                </button>
              )}
              <Link to="/" className="btn-primary">
                <Ticket size={16} />
                Browse more events
              </Link>
            </div>
          </div>

          {bookings.length === 0 ? (
            <div className="card py-16 text-center">
              <CalendarDays className="mx-auto text-blue-600" size={42} />
              <h3 className="mt-4 text-xl font-bold text-slate-900">
                No ticket receipts yet
              </h3>
              <p className="mt-2 text-slate-500">
                Explore upcoming events and book your first experience.
              </p>
              <Link to="/" className="btn-primary mt-6 inline-flex">
                Explore events
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((booking) => (
                <BookingCard
                  key={booking.id}
                  booking={booking}
                  onCancel={handleCancel}
                  cancelling={cancellingId === booking.id}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}