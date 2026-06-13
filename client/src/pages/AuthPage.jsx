import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function AuthPage() {
  const { login, register } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "organizer"
  });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const onChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      if (isRegister) {
        await register(form);
        setMessage("Registration successful. Please login.");
        setIsRegister(false);
      } else {
        await login(form.email, form.password);
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Request failed");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-soft">
        <h2 className="text-2xl font-bold text-slate-800">{isRegister ? "Create account" : "Login"}</h2>
        <p className="mt-1 text-sm text-slate-600">Unified event operations for MRU</p>
        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          {isRegister && (
            <input
              name="name"
              placeholder="Full name"
              className="w-full rounded-xl border border-slate-200 px-4 py-2 outline-none focus:border-brand-500"
              value={form.name}
              onChange={onChange}
              required
            />
          )}
          <input
            type="email"
            name="email"
            placeholder="Email"
            className="w-full rounded-xl border border-slate-200 px-4 py-2 outline-none focus:border-brand-500"
            value={form.email}
            onChange={onChange}
            required
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            className="w-full rounded-xl border border-slate-200 px-4 py-2 outline-none focus:border-brand-500"
            value={form.password}
            onChange={onChange}
            required
          />
          {isRegister && (
            <select
              name="role"
              value={form.role}
              onChange={onChange}
              className="w-full rounded-xl border border-slate-200 px-4 py-2 outline-none focus:border-brand-500"
            >
              <option value="organizer">Organizer</option>
              <option value="volunteer">Volunteer</option>
              <option value="participant">Participant</option>
              <option value="admin">Admin</option>
            </select>
          )}
          {error && <p className="text-sm text-red-600">{error}</p>}
          {message && <p className="text-sm text-green-600">{message}</p>}
          <button className="w-full rounded-xl bg-brand-500 px-4 py-2 font-semibold text-white hover:bg-brand-700">
            {isRegister ? "Sign up" : "Sign in"}
          </button>
        </form>
        <button
          onClick={() => setIsRegister((v) => !v)}
          className="mt-4 text-sm font-semibold text-brand-700 hover:underline"
        >
          {isRegister ? "Already have an account? Login" : "Need an account? Register"}
        </button>
      </div>
    </div>
  );
}

