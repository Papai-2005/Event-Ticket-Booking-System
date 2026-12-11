import { useState } from "react";
import { X } from "lucide-react";

const emptyForm = {
  eventCode: "",
  name: "",
  venue: "",
  category: "CONCERT",
  dateTime: "",
  ticketPrice: "",
  availableSeats: "",
};

const toDateTimeLocal = (isoString) => {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
};

const buildInitialForm = (editingEvent) => {
  if (!editingEvent) return emptyForm;
  return {
    eventCode: editingEvent.eventCode || "",
    name: editingEvent.name || "",
    venue: editingEvent.venue || "",
    category: editingEvent.category || "CONCERT",
    dateTime: toDateTimeLocal(editingEvent.dateTime),
    ticketPrice: String(editingEvent.ticketPrice ?? ""),
    availableSeats: String(editingEvent.availableSeats ?? ""),
  };
};

export default function AdminEventForm({
  onSubmit,
  submitting,
  editingEvent = null,
  onCancelEdit,
}) {
  const [form, setForm] = useState(() => buildInitialForm(editingEvent));
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const date = new Date(form.dateTime);
    if (Number.isNaN(date.getTime()) || date <= new Date()) {
      setError("Please select a future event date and time.");
      return;
    }

    const payload = {
      eventCode: form.eventCode.trim().toUpperCase(),
      name: form.name.trim(),
      venue: form.venue.trim(),
      category: form.category,
      dateTime: date.toISOString(),
      ticketPrice: Number(form.ticketPrice),
      availableSeats: Number(form.availableSeats),
    };

    try {
      await onSubmit(payload, editingEvent?.id);
      if (!editingEvent) {
        setForm(emptyForm);
      }
    } catch (err) {
      setError(err.message || "Could not save event.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card space-y-4 p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold text-slate-900">
            {editingEvent ? `Edit Event: ${editingEvent.name}` : "Create a new event"}
          </h3>
          <p className="text-xs text-slate-500">
            Event codes use uppercase letters, numbers, and hyphens (e.g., EVT-2026-01).
          </p>
        </div>

        {editingEvent && onCancelEdit && (
          <button type="button" onClick={onCancelEdit} className="btn-outline">
            <X size={16} />
            Cancel edit
          </button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label className="form-label">Event code</label>
          <input
            className="input-field uppercase"
            required
            minLength={3}
            maxLength={30}
            pattern="[A-Z0-9-]+"
            title="Uppercase letters, numbers, and hyphens only"
            value={form.eventCode}
            onChange={(e) =>
              setForm({ ...form, eventCode: e.target.value.toUpperCase() })
            }
            placeholder="EVT-001"
          />
        </div>

        <div>
          <label className="form-label">Event name</label>
          <input
            className="input-field"
            required
            minLength={3}
            maxLength={100}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Summer Music Festival"
          />
        </div>

        <div>
          <label className="form-label">Venue</label>
          <input
            className="input-field"
            required
            minLength={3}
            maxLength={150}
            value={form.venue}
            onChange={(e) => setForm({ ...form, venue: e.target.value })}
            placeholder="Salt Lake Stadium, Kolkata"
          />
        </div>

        <div>
          <label className="form-label">Category</label>
          <select
            className="input-field"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            {["CONCERT", "CONFERENCE", "SPORTS", "THEATRE", "OTHER"].map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="form-label">Date and time</label>
          <input
            type="datetime-local"
            className="input-field"
            required
            value={form.dateTime}
            onChange={(e) => setForm({ ...form, dateTime: e.target.value })}
          />
        </div>

        <div>
          <label className="form-label">Ticket price (₹)</label>
          <input
            type="number"
            min="0"
            step="0.01"
            className="input-field"
            required
            value={form.ticketPrice}
            onChange={(e) => setForm({ ...form, ticketPrice: e.target.value })}
            placeholder="499"
          />
        </div>

        <div>
          <label className="form-label">Available seats</label>
          <input
            type="number"
            min="0"
            step="1"
            className="input-field"
            required
            value={form.availableSeats}
            onChange={(e) => setForm({ ...form, availableSeats: e.target.value })}
            placeholder="150"
          />
        </div>
      </div>

      {error && <p className="text-sm font-medium text-red-600">{error}</p>}

      <div className="flex gap-3 pt-1">
        <button type="submit" disabled={submitting} className="btn-primary">
          {submitting
            ? editingEvent
              ? "Saving changes..."
              : "Creating..."
            : editingEvent
              ? "Save changes"
              : "Create event"}
        </button>
      </div>
    </form>
  );
}