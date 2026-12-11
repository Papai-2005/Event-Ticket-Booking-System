import { CalendarDays, MapPin, Ticket, Users } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

export default function EventCard({ event }) {
  const [now] = useState(() => Date.now());
  const date = new Date(event.dateTime);
  const isPast = date.getTime() <= now;
  const seats = Number(event.availableSeats);
  const soldOut = seats <= 0;

  return (
    <article className="card group flex flex-col justify-between overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div>
        <div className="relative flex h-40 items-center justify-center bg-linear-to-br from-blue-700 via-indigo-600 to-violet-500">
          <CalendarDays size={52} className="text-white/80" />
          <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-xs font-bold text-blue-700">
            {event.category}
          </span>
          {(soldOut || isPast) && (
            <span className="absolute right-4 top-4 rounded-full bg-slate-900/85 px-3 py-1 text-xs font-semibold text-white">
              {soldOut ? "Sold out" : "Past event"}
            </span>
          )}
        </div>

        <div className="space-y-2.5 p-5">
          {event.eventCode && (
            <p className="text-xs font-bold tracking-wider text-slate-400">
              {event.eventCode}
            </p>
          )}

          <h3 className="line-clamp-1 text-lg font-bold text-slate-900">
            {event.name}
          </h3>

          <p className="flex items-center gap-2 text-sm text-slate-500">
            <CalendarDays size={16} className="shrink-0 text-blue-600" />
            {Number.isNaN(date.getTime())
              ? "Date unavailable"
              : date.toLocaleString("en-IN", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
          </p>

          <p className="flex items-center gap-2 text-sm text-slate-500">
            <MapPin size={16} className="shrink-0 text-blue-600" />
            <span className="line-clamp-1">{event.venue}</span>
          </p>

          <p className="flex items-center gap-2 text-sm text-slate-500">
            <Users size={16} className="shrink-0 text-blue-600" />
            {soldOut ? "No seats left" : `${seats} seats available`}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4">
        <div>
          <p className="text-xs text-slate-400">Ticket price</p>
          <p className="text-lg font-extrabold text-blue-700">
            ₹{Number(event.ticketPrice).toLocaleString("en-IN")}
          </p>
        </div>

        <Link to={`/events/${event.id}`} className="btn-primary">
          <Ticket size={16} />
          Details
        </Link>
      </div>
    </article>
  );
}