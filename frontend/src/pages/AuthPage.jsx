import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import ErrorMessage from "../components/common/ErrorMessage";
import { useAuth } from "../context/AuthContext";
import { getApiError } from "../services/api";

export default function AuthPage() {
  const [mode, setMode] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const { login, register, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || "/dashboard";

  const handleChange = (e) => {
    setForm((current) => ({
      ...current,
      [e.target.name]: e.target.value,
    }));
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      if (mode === "register") {
        await register({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
        });
        setMessage("Account created! Sign in with your email and password.");
        setMode("login");
        setForm((current) => ({
          ...current,
          name: "",
          password: "",
        }));
      } else {
        await login({
          email: form.email.trim(),
          password: form.password,
        });
        navigate(redirectTo, { replace: true });
      }
    } catch (err) {
      setError(getApiError(err));
    }
  };

  return (
    <section className="container-shell grid min-h-[75vh] items-center gap-10 py-12 md:grid-cols-2">
      <div>
        <p className="font-bold uppercase tracking-wider text-blue-600">
          Welcome to Evently
        </p>
        <h1 className="mt-4 text-4xl font-extrabold leading-tight text-slate-900 sm:text-5xl">
          Your next great experience is waiting.
        </h1>
        <p className="mt-5 max-w-lg leading-8 text-slate-600">
          Sign in as a user to book and manage tickets, or log in with an admin
          account to create events and manage seat inventory.
        </p>
        <Link to="/" className="btn-outline mt-7 inline-flex">
          Explore events
        </Link>
      </div>

      <div className="card mx-auto w-full max-w-md p-8">
        <div className="mb-7 flex rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => switchMode("login")}
            className={`flex-1 rounded-lg py-3 text-sm font-semibold transition ${
              mode === "login"
                ? "bg-white text-blue-700 shadow"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => switchMode("register")}
            className={`flex-1 rounded-lg py-3 text-sm font-semibold transition ${
              mode === "register"
                ? "bg-white text-blue-700 shadow"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Register
          </button>
        </div>

        <h2 className="text-2xl font-bold text-slate-900">
          {mode === "login" ? "Welcome back" : "Create your account"}
        </h2>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === "register" && (
            <div>
              <label className="form-label">Full name</label>
              <input
                className="input-field"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                minLength={2}
                maxLength={50}
                placeholder="Your full name"
              />
            </div>
          )}

          <div>
            <label className="form-label">Email address</label>
            <input
              className="input-field"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="form-label">Password</label>
            <div className="relative">
              <input
                className="input-field pr-11"
                type={showPassword ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={handleChange}
                required
                minLength={mode === "register" ? 8 : 1}
                maxLength={72}
                placeholder={
                  mode === "register"
                    ? "At least 8 characters"
                    : "Enter your password"
                }
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <ErrorMessage message={error} />

          {message && (
            <div className="rounded-xl border border-green-200 bg-green-50 p-3.5 text-sm text-green-700">
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full justify-center disabled:opacity-50"
          >
            {loading
              ? "Please wait..."
              : mode === "login"
                ? "Sign in"
                : "Create account"}
          </button>
        </form>
      </div>
    </section>
  );
}