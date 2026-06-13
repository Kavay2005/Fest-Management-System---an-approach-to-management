import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../utils/api";
import { useAuth } from "../context/AuthContext";

export default function EventPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [qrImage, setQrImage] = useState("");
  const [checkinToken, setCheckinToken] = useState("");
  const [analytics, setAnalytics] = useState(null);
  const [error, setError] = useState("");

  const load = async () => {
    const res = await api.get(`/events/${id}`);
    setData(res.data);
  };

  useEffect(() => {
    load().catch((err) => setError(err?.response?.data?.message || "Failed to load event"));
  }, [id]);

  const register = async () => {
    setError("");
    try {
      const res = await api.post(`/events/${id}/register`);
      setQrImage(res.data.qrDataUrl);
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || "Registration failed");
    }
  };

  const autoAssignVolunteers = async () => {
    setError("");
    try {
      await api.post(`/events/${id}/volunteers/auto-assign`);
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || "Auto-assignment failed");
    }
  };

  const checkIn = async () => {
    setError("");
    try {
      await api.post(`/events/${id}/checkin`, { qrToken: checkinToken });
      setCheckinToken("");
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || "Check-in failed");
    }
  };

  const loadAnalytics = async () => {
    setError("");
    try {
      const res = await api.get(`/analytics/event/${id}`);
      setAnalytics(res.data);
    } catch (err) {
      setError(err?.response?.data?.message || "Analytics request failed");
    }
  };

  if (!data) return <p className="text-slate-700">Loading event workspace...</p>;

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-white p-6 shadow-soft">
        <h2 className="text-2xl font-bold text-slate-800">{data.event.title}</h2>
        <p className="mt-1 text-sm text-slate-600">
          {new Date(data.event.date).toLocaleString()} | {data.event.venue}
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-sm text-slate-500">Registered</p>
            <p className="text-2xl font-bold text-slate-800">{data.metrics.registered}</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-sm text-slate-500">Checked In</p>
            <p className="text-2xl font-bold text-slate-800">{data.metrics.checkedIn}</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-sm text-slate-500">AI Forecast</p>
            <p className="text-2xl font-bold text-brand-700">{data.event.aiForecastTurnout}</p>
          </div>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl bg-white p-6 shadow-soft">
          <h3 className="text-lg font-bold text-slate-800">Participant Actions</h3>
          <button onClick={register} className="mt-4 rounded-xl bg-brand-500 px-4 py-2 font-semibold text-white hover:bg-brand-700">
            Register + Generate QR
          </button>
          {qrImage && (
            <div className="mt-4 rounded-2xl border border-slate-200 p-4">
              <p className="mb-2 text-sm text-slate-600">Your registration QR</p>
              <img src={qrImage} alt="QR code" className="h-44 w-44" />
            </div>
          )}
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-soft">
          <h3 className="text-lg font-bold text-slate-800">Organizer/Volunteer Desk</h3>
          <button
            onClick={autoAssignVolunteers}
            className="mt-4 rounded-xl border border-brand-500 px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50"
          >
            Auto-Assign Volunteers (AI-guided)
          </button>
          <div className="mt-4 space-y-2">
            <input
              value={checkinToken}
              onChange={(e) => setCheckinToken(e.target.value)}
              placeholder="Paste scanned QR token"
              className="w-full rounded-xl border border-slate-200 px-3 py-2"
            />
            <button onClick={checkIn} className="rounded-xl bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-950">
              Validate Check-In
            </button>
          </div>
        </div>
      </section>

      <section className="rounded-3xl bg-white p-6 shadow-soft">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-800">Post-Event Analytics</h3>
          <button onClick={loadAnalytics} className="rounded-xl bg-brand-500 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
            Generate Analytics
          </button>
        </div>
        {analytics && (
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Engagement</p>
              <p className="text-xl font-bold">{analytics.metrics.engagement}%</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Budget Variance</p>
              <p className="text-xl font-bold">{analytics.metrics.budgetVariance}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Volunteer Count</p>
              <p className="text-xl font-bold">{analytics.metrics.volunteerCount}</p>
            </div>
            <div className="rounded-2xl bg-brand-50 p-4 md:col-span-3">
              <p className="text-sm font-semibold text-brand-700">Recommendation</p>
              <p className="text-sm text-slate-700">{analytics.recommendations.volunteerLoadAdvice}</p>
              <pre className="mt-3 overflow-auto rounded-xl bg-white p-3 text-xs text-slate-700">
                {JSON.stringify(analytics.recommendations.aiSummary, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </section>

      <section className="rounded-3xl bg-white p-6 shadow-soft">
        <h3 className="text-lg font-bold text-slate-800">Volunteer Assignments</h3>
        <div className="mt-3 space-y-2">
          {data.volunteers.map((row) => (
            <div key={row._id} className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2">
              <span className="font-medium text-slate-700">{row.task}</span>
              <span className="text-sm text-slate-600">{row.volunteer?.name || "Unassigned"}</span>
            </div>
          ))}
          {!data.volunteers.length && <p className="text-sm text-slate-600">No assignments yet.</p>}
        </div>
      </section>

      {error && <p className="text-sm text-red-600">{error}</p>}
      <p className="text-xs text-slate-500">Logged in as: {user?.name} ({user?.role})</p>
    </div>
  );
}

