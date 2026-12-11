import { ShieldCheck, Ticket, UserCircle } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const navLinkClass = ({ isActive }) =>
    `transition hover:text-blue-600 ${
      isActive ? "font-bold text-blue-600" : "text-slate-600"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <nav className="container-shell flex h-18 items-center justify-between gap-4">
        <Link
          to="/"
          className="flex items-center gap-2 text-xl font-extrabold text-blue-700"
        >
          <Ticket size={25} />
          Evently
        </Link>

        <div className="flex items-center gap-5 text-sm font-medium">
          <NavLink to="/" end className={navLinkClass}>
            Explore
          </NavLink>

          {user ? (
            <>
              <NavLink to="/dashboard" className={navLinkClass}>
                {isAdmin ? "Admin Panel" : "My Bookings"}
              </NavLink>

              <div className="hidden items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-slate-700 sm:flex">
                {isAdmin ? (
                  <ShieldCheck size={16} className="text-blue-600" />
                ) : (
                  <UserCircle size={16} className="text-slate-500" />
                )}
                <span className="font-semibold">{user.name}</span>
                <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[11px] font-bold text-blue-700">
                  {user.role}
                </span>
              </div>

              <button onClick={handleLogout} className="btn-outline">
                Logout
              </button>
            </>
          ) : (
            <Link to="/auth" className="btn-primary">
              Sign in
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}