import { RotateCcw, SlidersHorizontal } from "lucide-react";

const CATEGORIES = ["ALL", "CONCERT", "CONFERENCE", "SPORTS", "THEATRE", "OTHER"];

export default function EventFilters({ filters, onChange, onReset }) {
  const updateField = (key, value) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <div className="card space-y-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
          <SlidersHorizontal size={16} className="text-blue-600" />
          Refine & Sort Events
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-blue-600"
        >
          <RotateCcw size={14} />
          Reset all filters
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <div>
          <label className="form-label">Category</label>
          <select
            value={filters.category}
            onChange={(e) => updateField("category", e.target.value)}
            className="input-field !mt-0 !py-2.5 text-sm"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === "ALL" ? "All Categories" : cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="form-label">Min Price (₹)</label>
          <input
            type="number"
            min="0"
            placeholder="0"
            value={filters.minPrice}
            onChange={(e) => updateField("minPrice", e.target.value)}
            className="input-field !mt-0 !py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="form-label">Max Price (₹)</label>
          <input
            type="number"
            min="0"
            placeholder="Any"
            value={filters.maxPrice}
            onChange={(e) => updateField("maxPrice", e.target.value)}
            className="input-field !mt-0 !py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="form-label">From Date</label>
          <input
            type="date"
            value={filters.startDate}
            onChange={(e) => updateField("startDate", e.target.value)}
            className="input-field !mt-0 !py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="form-label">To Date</label>
          <input
            type="date"
            value={filters.endDate}
            onChange={(e) => updateField("endDate", e.target.value)}
            className="input-field !mt-0 !py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="form-label">Sort By</label>
          <select
            value={`${filters.sortBy}:${filters.sortOrder}`}
            onChange={(e) => {
              const [sortBy, sortOrder] = e.target.value.split(":");
              onChange({ ...filters, sortBy, sortOrder });
            }}
            className="input-field mt-0! py-2.5! text-sm"
          >
            <option value="dateTime:asc">Date: Soonest First</option>
            <option value="dateTime:desc">Date: Latest First</option>
            <option value="ticketPrice:asc">Price: Low to High</option>
            <option value="ticketPrice:desc">Price: High to Low</option>
            <option value="name:asc">Name: A to Z</option>
          </select>
        </div>
      </div>
    </div>
  );
}