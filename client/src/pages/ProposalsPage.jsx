import { useEffect, useState } from "react";
import { api } from "../utils/api";

export default function ProposalsPage() {
  const [events, setEvents] = useState([]);
  const [proposals, setProposals] = useState([]);
  const [form, setForm] = useState({ eventId: "", summary: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    const [eventsRes, proposalsRes] = await Promise.all([api.get("/events"), api.get("/proposals")]);
    setEvents(eventsRes.data);
    setProposals(proposalsRes.data);
  };

  useEffect(() => {
    load().catch((err) => setError(err?.response?.data?.message || "Failed to load proposals"));
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      await api.post("/proposals", form);
      setForm({ eventId: "", summary: "" });
      setMessage("Proposal submitted.");
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || "Submit failed");
    }
  };

  const approve = async (proposalId, role) => {
    try {
      await api.patch(`/proposals/${proposalId}/approve`, { role, status: "approved", comment: "Approved via dashboard" });
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || "Approval failed");
    }
  };

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_1.2fr]">
      <section className="rounded-3xl bg-white p-6 shadow-soft">
        <h2 className="text-lg font-bold text-slate-800">Submit Proposal</h2>
        <form className="mt-4 space-y-3" onSubmit={submit}>
          <select
            value={form.eventId}
            onChange={(e) => setForm((prev) => ({ ...prev, eventId: e.target.value }))}
            className="w-full rounded-xl border border-slate-200 px-3 py-2"
            required
          >
            <option value="">Select event</option>
            {events.map((event) => (
              <option key={event._id} value={event._id}>
                {event.title}
              </option>
            ))}
          </select>
          <textarea
            value={form.summary}
            onChange={(e) => setForm((prev) => ({ ...prev, summary: e.target.value }))}
            placeholder="Proposal summary"
            className="h-28 w-full rounded-xl border border-slate-200 px-3 py-2"
            required
          />
          <button className="w-full rounded-xl bg-brand-500 px-4 py-2 font-semibold text-white hover:bg-brand-700">Submit</button>
        </form>
        {message && <p className="mt-3 text-sm text-green-600">{message}</p>}
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      </section>

      <section className="rounded-3xl bg-white p-6 shadow-soft">
        <h2 className="text-lg font-bold text-slate-800">Approval Workflow</h2>
        <div className="mt-4 space-y-3">
          {proposals.map((proposal) => (
            <div key={proposal._id} className="rounded-2xl border border-slate-200 p-4">
              <p className="font-semibold text-slate-800">{proposal.event?.title}</p>
              <p className="mt-1 text-sm text-slate-600">{proposal.summary}</p>
              <p className="mt-2 text-xs font-semibold uppercase text-slate-500">Status: {proposal.status}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {proposal.approvalFlow.map((step) => (
                  <button
                    key={step.role}
                    disabled={step.status !== "pending"}
                    onClick={() => approve(proposal._id, step.role)}
                    className="rounded-full border border-brand-500 px-3 py-1 text-xs font-semibold text-brand-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Approve {step.role}
                  </button>
                ))}
              </div>
            </div>
          ))}
          {!proposals.length && <p className="text-sm text-slate-600">No proposals yet.</p>}
        </div>
      </section>
    </div>
  );
}

