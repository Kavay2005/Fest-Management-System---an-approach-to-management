import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { io } from "socket.io-client";
import { api } from "../utils/api";

const socket = io(import.meta.env.VITE_SOCKET_URL || "http://localhost:5000", {
  autoConnect: false
});

const emptyForm = {
  title: "",
  category: "Technical",
  description: "",
  date: "",
  venue: "",
  capacity: 200,
  budgetRequested: 50000,
  coPoTags: "Teamwork,Leadership",
  historicalAverage: 150,
  growthRate: 0.1,
  socialBuzz: 0.5,
  examSeasonPenalty: 0.1
};

export default function DashboardPage() {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadEvents = async () => {
    const res = await api.get("/events");
    setEvents(res.data);
  };

  useEffect(() => {
    loadEvents().catch((err) => setError(err?.response?.data?.message || "Failed to load events"));
    socket.connect();
    socket.on("event:update", () => {
      loadEvents().catch(() => null);
    });
    return () => {
      socket.off("event:update");
      socket.disconnect();
    };
  }, []);

  const totalForecast = useMemo(() => events.reduce((sum, event) => sum + (event.aiForecastTurnout || 0), 0), [events]);

  const onChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const createEvent = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      await api.post("/events", {
        ...form,
        date: new Date(form.date),
        capacity: Number(form.capacity),
        budgetRequested: Number(form.budgetRequested),
        historicalAverage: Number(form.historicalAverage),
        growthRate: Number(form.growthRate),
        socialBuzz: Number(form.socialBuzz),
        examSeasonPenalty: Number(form.examSeasonPenalty),
        coPoTags: String(form.coPoTags)
          .split(",")
          .map((v) => v.trim())
          .filter(Boolean)
      });
      setMessage("Event created with AI forecast and budget recommendation.");
      setForm(emptyForm);
      await loadEvents();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to create event");
    }
  };

  return (
    <div className="grid gap-6 md:grid-cols-[1.2fr_1fr]">
      <section className="rounded-3xl bg-white p-6 shadow-soft">
        <h2 className="text-lg font-bold text-slate-800">Upcoming Events</h2>
        <p className="mt-1 text-sm text-slate-600">
          Total predicted turnout: <span className="font-bold text-brand-700">{totalForecast}</span>
        </p>
        <div className="mt-5 space-y-3">
          {events.map((event) => (
            <div key={event._id} className="rounded-2xl border border-slate-200 p-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-800">{event.title}</h3>
                <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                  {event.approvalStatus}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-600">
                {new Date(event.date).toLocaleString()} | {event.venue}
              </p>
              <p className="mt-2 text-sm text-slate-700">AI turnout: {event.aiForecastTurnout}</p>
              <p className="text-sm text-slate-700">Budget requested: INR {event.budgetRequested}</p>
              <Link to={`/events/${event._id}`} className="mt-3 inline-block text-sm font-semibold text-brand-700 hover:underline">
                Open event workspace
              </Link>
            </div>
          ))}
          {!events.length && <p className="text-sm text-slate-600">No events created yet.</p>}
        </div>
      </section>

      <section className="rounded-3xl bg-white p-6 shadow-soft">
        <h2 className="text-lg font-bold text-slate-800">Create Event + AI Planning</h2>
        <form className="mt-4 space-y-3" onSubmit={createEvent}>
          <input name="title" value={form.title} onChange={onChange} placeholder="Event title" className="w-full rounded-xl border border-slate-200 px-3 py-2" required />
          <input name="category" value={form.category} onChange={onChange} placeholder="Category" className="w-full rounded-xl border border-slate-200 px-3 py-2" required />
          <textarea name="description" value={form.description} onChange={onChange} placeholder="Description" className="h-24 w-full rounded-xl border border-slate-200 px-3 py-2" required />
          <input type="datetime-local" name="date" value={form.date} onChange={onChange} className="w-full rounded-xl border border-slate-200 px-3 py-2" required />
          <input name="venue" value={form.venue} onChange={onChange} placeholder="Venue" className="w-full rounded-xl border border-slate-200 px-3 py-2" required />
          <input type="number" name="capacity" value={form.capacity} onChange={onChange} placeholder="Capacity" className="w-full rounded-xl border border-slate-200 px-3 py-2" required />
          <input type="number" name="budgetRequested" value={form.budgetRequested} onChange={onChange} placeholder="Budget requested (INR)" className="w-full rounded-xl border border-slate-200 px-3 py-2" required />
          <input name="coPoTags" value={form.coPoTags} onChange={onChange} placeholder="CO/PO tags comma separated" className="w-full rounded-xl border border-slate-200 px-3 py-2" />
          <div className="grid grid-cols-2 gap-2">
            <input type="number" step="0.01" name="growthRate" value={form.growthRate} onChange={onChange} placeholder="Growth rate" className="w-full rounded-xl border border-slate-200 px-3 py-2" />
            <input type="number" step="0.01" name="socialBuzz" value={form.socialBuzz} onChange={onChange} placeholder="Social buzz" className="w-full rounded-xl border border-slate-200 px-3 py-2" />
          </div>
          <button className="w-full rounded-xl bg-brand-500 px-4 py-2 font-semibold text-white hover:bg-brand-700">Create Event</button>
          {error && <p className="text-sm text-red-600">{error}</p>}
          {message && <p className="text-sm text-green-600">{message}</p>}
        </form>
      </section>
    </div>
  );
}

