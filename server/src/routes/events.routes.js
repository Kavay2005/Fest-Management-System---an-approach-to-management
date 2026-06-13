import { Router } from "express";
import { Event } from "../models/Event.js";
import { Registration } from "../models/Registration.js";
import { User } from "../models/User.js";
import { VolunteerAssignment } from "../models/VolunteerAssignment.js";
import { authRequired, roleRequired } from "../middleware/auth.js";
import { createQrToken, tokenToQrDataUrl } from "../services/qr.service.js";
import { forecastEvent } from "../services/ai.service.js";
import { emitEventUpdate } from "../socket.js";

const router = Router();

router.get("/", authRequired, async (req, res, next) => {
  try {
    const events = await Event.find().sort({ date: 1 }).populate("organizer", "name email role");
    res.json(events);
  } catch (err) {
    next(err);
  }
});

router.post("/", authRequired, roleRequired("admin", "organizer"), async (req, res, next) => {
  try {
    const data = req.body;
    const forecast = await forecastEvent({
      historicalAverage: data.historicalAverage || 150,
      growthRate: data.growthRate || 0.1,
      socialBuzz: data.socialBuzz || 0.5,
      examSeasonPenalty: data.examSeasonPenalty || 0.1
    });

    const event = await Event.create({
      ...data,
      organizer: req.user._id,
      aiForecastTurnout: forecast.turnout,
      budgetBreakdown: forecast.budget,
      aiVolunteerNote: forecast.volunteerAdvice
    });

    emitEventUpdate(event._id.toString(), { type: "event-created", eventId: event._id });
    res.status(201).json({ event, forecast });
  } catch (err) {
    next(err);
  }
});

router.get("/:id", authRequired, async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id).populate("organizer", "name role");
    if (!event) return res.status(404).json({ message: "Event not found" });

    const registered = await Registration.countDocuments({ event: event._id });
    const checkedIn = await Registration.countDocuments({ event: event._id, checkedIn: true });
    const volunteers = await VolunteerAssignment.find({ event: event._id }).populate("volunteer", "name email");

    res.json({ event, metrics: { registered, checkedIn }, volunteers });
  } catch (err) {
    next(err);
  }
});

router.post("/:id/register", authRequired, async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });

    const qrToken = createQrToken({ eventId: event._id.toString(), userId: req.user._id.toString() });
    const registration = await Registration.create({
      event: event._id,
      participant: req.user._id,
      qrToken
    });
    const qrDataUrl = await tokenToQrDataUrl(qrToken);

    emitEventUpdate(event._id.toString(), {
      type: "participant-registered",
      eventId: event._id,
      participantId: req.user._id
    });

    res.status(201).json({ registration, qrDataUrl });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: "Already registered for this event" });
    next(err);
  }
});

router.post("/:id/checkin", authRequired, roleRequired("admin", "organizer", "volunteer"), async (req, res, next) => {
  try {
    const { qrToken } = req.body;
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    if (!qrToken) return res.status(400).json({ message: "qrToken is required" });

    const registration = await Registration.findOne({ event: event._id, qrToken }).populate("participant", "name email");
    if (!registration) return res.status(404).json({ message: "Registration not found for QR" });

    if (!registration.checkedIn) {
      registration.checkedIn = true;
      registration.checkedInAt = new Date();
      await registration.save();
      event.attendeesCheckedIn += 1;
      await event.save();
    }

    emitEventUpdate(event._id.toString(), {
      type: "participant-checkedin",
      eventId: event._id,
      participantId: registration.participant._id
    });

    res.json({ message: "Check-in successful", registration });
  } catch (err) {
    next(err);
  }
});

router.post(
  "/:id/volunteers/auto-assign",
  authRequired,
  roleRequired("admin", "organizer"),
  async (req, res, next) => {
    try {
      const event = await Event.findById(req.params.id);
      if (!event) return res.status(404).json({ message: "Event not found" });

      const volunteers = await User.find({ role: "volunteer" });
      if (!volunteers.length) return res.status(400).json({ message: "No volunteer users available" });

      const tasks = ["Gate Management", "Stage Support", "Registration Desk", "Tech Support", "Hospitality"];
      const assignments = [];
      let vIndex = 0;

      for (const task of tasks) {
        const volunteer = volunteers[vIndex % volunteers.length];
        vIndex += 1;
        const assignment = await VolunteerAssignment.findOneAndUpdate(
          { event: event._id, volunteer: volunteer._id, task },
          { event: event._id, volunteer: volunteer._id, task, workloadScore: 1 },
          { upsert: true, new: true }
        );
        assignments.push(assignment);
      }

      emitEventUpdate(event._id.toString(), { type: "volunteers-assigned", eventId: event._id });
      res.json({ message: "Volunteer auto-assignment complete", assignments });
    } catch (err) {
      next(err);
    }
  }
);

export default router;

