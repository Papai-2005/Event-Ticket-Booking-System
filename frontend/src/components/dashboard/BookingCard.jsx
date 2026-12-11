import { CalendarDays, MapPin, Ticket } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

export default function BookingCard({ booking, onCancel, cancelling }) {
  const [now] = useState(() => Date.now());
  const event = booking.event || {};
  const eventDate = event.dateTime ? new Date(event.dateTime) : null;
  const bookedDate = booking.bookedAt ? new Date(booking.bookedAt) : null;
  const isConfirmed = booking.status === "CONFIRMED";
  const isPast = eventDate && eventDate.getTime() <= now;

  return (
    <div className="card flex flex-wrap items-center justify-between gap-5 p-6">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              isConfirmed
                ? "bg-green-100 text-green-700"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            {booking.status}
          </span>

          {event.category && (
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              {event.category}
            </span>
          )}

          <span className="text-xs text-slate-400">
            Ref: {booking.id.slice(0, 8).toUpperCase()}
          </span>
        </div>

        <h3 className="text-lg font-bold text-slate-900">
          {event.id ? (
            <Link to={`/events/${event.id}`} className="hover:text-blue-600">
              {event.name || "Event"}
            </Link>
          ) : (
            event.name || "Event"
          )}
        </h3>

        <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-500">
          {event.venue && (
            <span className="flex items-center gap-1.5">
              <MapPin size={15} className="text-blue-600" />
              {event.venue}
            </span>
          )}

          {eventDate && !Number.isNaN(eventDate.getTime()) && (
            <span className="flex items-center gap-1.5">
              <CalendarDays size={15} className="text-blue-600" />
              {eventDate.toLocaleString("en-IN", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </span>
          )}
        </div>

        <p className="flex items-center gap-2 pt-1 text-sm font-medium text-slate-700">
          <Ticket size={16} className="text-blue-600" />
          {booking.tickets} {booking.tickets === 1 ? "ticket" : "tickets"} · Total{" "}
          <strong className="text-slate-900">
            ₹{Number(booking.totalPrice).toLocaleString("en-IN")}
          </strong>
          {bookedDate && !Number.isNaN(bookedDate.getTime()) && (
            <span className="text-xs text-slate-400">
              (Booked {bookedDate.toLocaleDateString("en-IN")})
            </span>
          )}
        </p>
      </div>

      {isConfirmed && !isPast && (
        <button
          type="button"
          disabled={cancelling}
          onClick={() => onCancel(booking)}
          className="btn-danger disabled:opacity-50"
        >
          {cancelling ? "Cancelling..." : "Cancel booking"}
        </button>
      )}
    </div>
  );
}