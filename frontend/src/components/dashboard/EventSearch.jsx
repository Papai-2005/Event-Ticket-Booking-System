import { MapPin, Search, X } from "lucide-react";

export default function EventSearch({
  name,
  venue,
  onNameChange,
  onVenueChange,
  onClear,
}) {
  const hasText = Boolean(name || venue);

  return (
    <div className="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
      <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 focus-within:border-blue-600">
        <Search className="shrink-0 text-slate-400" size={19} />
        <input
          type="text"
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="Search events by name..."
          className="w-full py-3.5 text-sm outline-none"
        />
      </div>

      <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 focus-within:border-blue-600">
        <MapPin className="shrink-0 text-slate-400" size={19} />
        <input
          type="text"
          value={venue}
          onChange={(e) => onVenueChange(e.target.value)}
          placeholder="Filter by venue or city..."
          className="w-full py-3.5 text-sm outline-none"
        />
      </div>

      {hasText && (
        <button
          type="button"
          onClick={onClear}
          className="btn-outline whitespace-nowrap"
        >
          <X size={16} />
          Clear
        </button>
      )}
    </div>
  );
}