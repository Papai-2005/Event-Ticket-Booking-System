import { CalendarDays } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="container-shell flex flex-col justify-between gap-4 py-8 sm:flex-row">
        <Link to="/" className="flex items-center gap-2 font-bold text-blue-700">
          <CalendarDays size={20} />
          Evently
        </Link>

        <p className="text-sm text-slate-500">
          Discover experiences. Create memories.
        </p>

        <p className="text-sm text-slate-400">
          © {new Date().getFullYear()} Evently
        </p>
      </div>
    </footer>
  );
}