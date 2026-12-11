import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import ErrorMessage from "../components/common/ErrorMessage";
import EventCard from "../components/common/EventCard";
import Loader from "../components/common/Loader";
import EventFilters from "../components/dashboard/EventFilters";
import EventSearch from "../components/dashboard/EventSearch";
import { getApiError } from "../services/api";
import { getEvents } from "../services/event.service";

const defaultFilters = {
  category: "ALL",
  minPrice: "",
  maxPrice: "",
  startDate: "",
  endDate: "",
  sortBy: "dateTime",
  sortOrder: "asc",
};

export default function HomePage() {
  const [events, setEvents] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [venue, setVenue] = useState("");
  const [filters, setFilters] = useState(defaultFilters);
  const [page, setPage] = useState(1);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const hasSearchOrFilter =
        Boolean(name.trim()) ||
        Boolean(venue.trim()) ||
        filters.category !== "ALL" ||
        Boolean(filters.minPrice) ||
        Boolean(filters.maxPrice) ||
        Boolean(filters.startDate) ||
        Boolean(filters.endDate) ||
        filters.sortBy !== "dateTime" ||
        filters.sortOrder !== "asc" ||
        page > 1;

      const params = hasSearchOrFilter
        ? {
            name: name.trim() || undefined,
            venue: venue.trim() || undefined,
            category: filters.category !== "ALL" ? filters.category : undefined,
            minPrice: filters.minPrice !== "" ? filters.minPrice : undefined,
            maxPrice: filters.maxPrice !== "" ? filters.maxPrice : undefined,
            startDate: filters.startDate
              ? new Date(`${filters.startDate}T00:00:00`).toISOString()
              : undefined,
            endDate: filters.endDate
              ? new Date(`${filters.endDate}T23:59:59`).toISOString()
              : undefined,
            sortBy: filters.sortBy,
            sortOrder: filters.sortOrder,
            page,
            limit: 9,
          }
        : {};

      const result = await getEvents(params);
      setEvents(result.events);
      setPagination(result.pagination);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, [name, venue, filters, page]);

  useEffect(() => {
    const timeout = setTimeout(loadEvents, 250);
    return () => clearTimeout(timeout);
  }, [loadEvents]);

  const handleFiltersChange = (nextFilters) => {
    setFilters(nextFilters);
    setPage(1);
  };

  const handleResetAll = () => {
    setName("");
    setVenue("");
    setFilters(defaultFilters);
    setPage(1);
  };

  return (
    <div>
      <section className="bg-linear-to-r from-blue-50 via-indigo-50 to-white">
        <div className="container-shell grid gap-10 py-20 md:grid-cols-2 md:items-center">
          <div>
            <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
              <Sparkles size={16} />
              Find your next experience
            </p>

            <h1 className="max-w-xl text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl">
              Discover events.
              <span className="text-blue-600"> Make memories.</span>
            </h1>

            <p className="mt-5 max-w-lg text-lg leading-8 text-slate-600">
              Find concerts, conferences, sports and unforgettable experiences
              happening around you.
            </p>

            <a href="#events" className="btn-primary mt-8 inline-flex">
              Explore events
            </a>
          </div>

          <div className="rounded-3xl bg-linear-to-br from-blue-600 to-violet-600 p-8 text-white shadow-xl">
            <p className="text-sm font-semibold text-blue-100">
              YOUR NEXT PLAN STARTS HERE
            </p>
            <h2 className="mt-4 text-3xl font-extrabold">
              Good events. Great people. Better memories.
            </h2>
            <div className="mt-8 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white/15 p-4">
                <p className="text-2xl font-bold">01</p>
                <p className="mt-1 text-sm text-blue-100">Discover & Filter</p>
              </div>
              <div className="rounded-2xl bg-white/15 p-4">
                <p className="text-2xl font-bold">02</p>
                <p className="mt-1 text-sm text-blue-100">Instant Tickets</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="events" className="container-shell py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-blue-600">
              Find your experience
            </p>
            <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
              Explore upcoming events
            </h2>
          </div>

          {!loading && !error && (
            <p className="text-sm font-medium text-slate-500">
              Showing {events.length} of {pagination.total} events
            </p>
          )}
        </div>

        <div className="mb-8 space-y-4">
          <EventSearch
            name={name}
            venue={venue}
            onNameChange={(val) => {
              setName(val);
              setPage(1);
            }}
            onVenueChange={(val) => {
              setVenue(val);
              setPage(1);
            }}
            onClear={() => {
              setName("");
              setVenue("");
              setPage(1);
            }}
          />

          <EventFilters
            filters={filters}
            onChange={handleFiltersChange}
            onReset={handleResetAll}
          />
        </div>

        {loading ? (
          <Loader text="Finding events..." />
        ) : error ? (
          <ErrorMessage message={error} onRetry={loadEvents} />
        ) : events.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
            <h3 className="text-xl font-bold text-slate-800">No events found</h3>
            <p className="mt-2 text-slate-500">
              Try adjusting your search terms, price range, or dates.
            </p>
            <button
              type="button"
              onClick={handleResetAll}
              className="btn-outline mt-5"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="btn-outline disabled:opacity-50"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                <span className="text-sm font-semibold text-slate-600">
                  Page {pagination.page} of {pagination.totalPages}
                </span>

                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() =>
                    setPage((p) => Math.min(pagination.totalPages, p + 1))
                  }
                  className="btn-outline disabled:opacity-50"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}