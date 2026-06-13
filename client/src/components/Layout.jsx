import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function NavLink({ to, children }) {
  const location = useLocation();
  const active = location.pathname === to;
  return (
    <Link
      to={to}
      className={`rounded-full px-3 py-1 text-sm font-semibold transition ${
        active ? "bg-brand-500 text-white" : "text-slate-700 hover:bg-white"
      }`}
    >
      {children}
    </Link>
  );
}

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">Manav Rachna University</p>
          <h1 className="text-xl font-bold text-slate-800">Fest & Event Lifecycle AI Console</h1>
        </div>
        <div className="flex items-center gap-3 rounded-2xl bg-white p-2 shadow-soft">
          <NavLink to="/">Dashboard</NavLink>
          <NavLink to="/proposals">Proposals</NavLink>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">
            {user?.name} ({user?.role})
          </span>
          <button
            onClick={logout}
            className="rounded-full bg-slate-800 px-3 py-1 text-sm font-medium text-white transition hover:bg-slate-950"
          >
            Logout
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 pb-10">{children}</main>
    </div>
  );
}

