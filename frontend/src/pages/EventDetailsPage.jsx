import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  MapPin,
  Ticket,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import ErrorMessage from "../components/common/ErrorMessage";
import Loader from "../components/common/Loader";
import { useAuth } from "../context/AuthContext";
import { getApiError } from "../services/api";
import { bookTickets } from "../services/booking.service";
import { getEventById } from "../services/event.service";

export default function EventDetailsPage() {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [now] = useState(() => Date.now());
  const [event, setEvent] = useState(null);
  const [tickets, setTickets] = useState(1);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadEvent = async () => {
      setLoading(true);
      setError("");
      try {
        setEvent(await getEventById(id));
      } catch (err) {
        setError(getApiError(err));
      } finally {
        setLoading(false);
      }
    };

    loadEvent();
  }, [id]);

  const handleBooking = async () => {
    if (!user) {
      navigate("/auth", { state: { from: location.pathname } });
      return;
    }

    setBooking(true);
    setError("");
    setSuccess("");

    try {
      await bookTickets(id, tickets);
      setSuccess(
        `Booked ${tickets} ${tickets === 1 ? "ticket" : "tickets"} successfully!`
      );
      setEvent((current) => ({
        ...current,
        availableSeats: Math.max(0, Number(current.availableSeats) - tickets),
      }));
      setTickets(1);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setBooking(false);
    }
  };

  if (loading) return <Loader text="Loading event details..." />;

  if (!event) {
    return (
      <div className="container-shell py-20 text-center">
        <p className="text-red-600">{error || "Event not found."}</p>
        <Link to="/" className="btn-primary mt-5 inline-flex">
          Back to events
        </Link>
      </div>
    );
  }

  const date = new Date(event.dateTime);
  const availableSeats = Number(event.availableSeats);
  const pastEvent = date.getTime() <= now;
  const soldOut = availableSeats <= 0;
  const maxBookable = Math.max(1, Math.min(10, availableSeats));

  return (
    <section className="container-shell py-10">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-600"
      >
        <ArrowLeft size={16} />
        Back to all events
      </Link>

      <div className="overflow-hidden rounded-3xl bg-linear-to-r from-blue-700 to-violet-600 p-8 text-white sm:p-14">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-white/20 px-3.5 py-1 text-xs font-bold tracking-wide text-white">
            {event.category}
          </span>
          {event.eventCode && (
            <span className="rounded-full bg-slate-900/30 px-3.5 py-1 text-xs font-semibold text-blue-100">
              {event.eventCode}
            </span>
          )}
        </div>

        <h1 className="mt-4 max-w-3xl text-3xl font-extrabold sm:text-5xl">
          {event.name}
        </h1>
        <p className="mt-4 text-blue-100">{event.venue}</p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="card space-y-6 p-7">
          <h2 className="text-2xl font-bold text-slate-900">Event information</h2>

          <p className="flex items-center gap-3 text-slate-600">
            <CalendarDays className="shrink-0 text-blue-600" size={20} />
            {Number.isNaN(date.getTime())
              ? "Date unavailable"
              : date.toLocaleString("en-IN", {
                  dateStyle: "full",
                  timeStyle: "short",
                })}
          </p>

          <p className="flex items-center gap-3 text-slate-600">
            <MapPin className="shrink-0 text-blue-600" size={20} />
            {event.venue}
          </p>

          <p className="flex items-center gap-3 text-slate-600">
            <Users className="shrink-0 text-blue-600" size={20} />
            {soldOut
              ? "All tickets have been sold."
              : `${availableSeats} seats currently available.`}
          </p>

          <p className="leading-7 text-slate-600">
            Join us for <strong>{event.name}</strong> at {event.venue}. Reserve
            your tickets online for instant confirmation and manage them anytime
            from your dashboard.
          </p>
        </div>

        <aside className="card h-fit p-7">
          <p className="text-sm text-slate-500">Ticket price</p>
          <p className="mt-1 text-3xl font-extrabold text-blue-700">
            ₹{Number(event.ticketPrice).toLocaleString("en-IN")}
          </p>

          <label className="mt-6 block text-sm font-semibold text-slate-700">
            Number of tickets
          </label>

          <input
            type="number"
            min="1"
            max={maxBookable}
            disabled={pastEvent || soldOut}
            value={tickets}
            onChange={(e) =>
              setTickets(
                Math.max(1, Math.min(maxBookable, Number(e.target.value) || 1))
              )
            }
            className="input-field mt-2"
          />

          <div className="mt-5 flex justify-between border-t border-slate-100 pt-4">
            <span className="text-slate-500">Total payable</span>
            <strong className="text-xl text-slate-900">
              ₹{(Number(event.ticketPrice) * tickets).toLocaleString("en-IN")}
            </strong>
          </div>

          {error && (
            <div className="mt-4">
              <ErrorMessage message={error} />
            </div>
          )}

          {success && (
            <div className="mt-4 space-y-2 rounded-xl border border-green-200 bg-green-50 p-3.5 text-sm text-green-800">
              <p className="flex items-center gap-2 font-semibold">
                <CheckCircle2 size={17} className="text-green-600" />
                {success}
              </p>
              <Link
                to="/dashboard"
                className="inline-block text-xs font-bold text-green-900 underline"
              >
                View in My Bookings →
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={handleBooking}
            disabled={booking || pastEvent || soldOut || tickets > availableSeats}
            className="btn-primary mt-6 w-full justify-center disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Ticket size={18} />
            {booking
              ? "Booking..."
              : pastEvent
                ? "Event ended"
                : soldOut
                  ? "Sold out"
                  : user
                    ? "Book tickets"
                    : "Sign in to book"}
          </button>

          {isAdmin && (
            <Link
              to="/dashboard"
              className="btn-outline mt-3 w-full justify-center text-xs"
            >
              Manage event in Admin Panel
            </Link>
          )}
        </aside>
      </div>
    </section>
  );
}