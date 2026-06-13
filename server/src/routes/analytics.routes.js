import { Router } from "express";
import { authRequired, roleRequired } from "../middleware/auth.js";
import { Event } from "../models/Event.js";
import { Registration } from "../models/Registration.js";
import { VolunteerAssignment } from "../models/VolunteerAssignment.js";
import { computeBudgetVariance, computeEngagement, recommendVolunteerLoad } from "../services/analytics.service.js";
import { summarizePostEvent } from "../services/ai.service.js";

const router = Router();

router.get("/event/:id", authRequired, roleRequired("admin", "organizer"), async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });

    const registered = await Registration.countDocuments({ event: event._id });
    const checkedIn = await Registration.countDocuments({ event: event._id, checkedIn: true });
    const volunteerCount = await VolunteerAssignment.countDocuments({ event: event._id });
    const actualSpend = Number(req.query.actualSpend || event.budgetApproved || event.budgetRequested || 0);

    const engagement = computeEngagement({ registered, checkedIn });
    const budgetVariance = computeBudgetVariance({ approved: event.budgetApproved || 0, actual: actualSpend });
    const volunteerLoadAdvice = recommendVolunteerLoad({
      volunteerCount,
      attendees: checkedIn || registered
    });

    const aiSummary = await summarizePostEvent({
      title: event.title,
      registered,
      checkedIn,
      budgetApproved: event.budgetApproved || 0,
      actualSpend,
      volunteerCount
    });

    res.json({
      event: {
        id: event._id,
        title: event.title,
        date: event.date,
        coPoTags: event.coPoTags
      },
      metrics: {
        registered,
        checkedIn,
        engagement,
        budgetVariance,
        volunteerCount
      },
      recommendations: {
        volunteerLoadAdvice,
        aiSummary
      }
    });
  } catch (err) {
    next(err);
  }
});

export default router;

