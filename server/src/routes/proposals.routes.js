import { Router } from "express";
import { authRequired, roleRequired } from "../middleware/auth.js";
import { Proposal } from "../models/Proposal.js";
import { Event } from "../models/Event.js";

const router = Router();

router.post("/", authRequired, roleRequired("admin", "organizer"), async (req, res, next) => {
  try {
    const { eventId, summary } = req.body;
    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: "Event not found" });

    const proposal = await Proposal.create({
      event: event._id,
      submittedBy: req.user._id,
      summary
    });

    event.approvalStatus = "pending";
    await event.save();
    res.status(201).json(proposal);
  } catch (err) {
    next(err);
  }
});

router.get("/", authRequired, async (req, res, next) => {
  try {
    const proposals = await Proposal.find()
      .populate("event", "title date venue approvalStatus")
      .populate("submittedBy", "name email role")
      .sort({ createdAt: -1 });
    res.json(proposals);
  } catch (err) {
    next(err);
  }
});

router.patch("/:id/approve", authRequired, roleRequired("admin"), async (req, res, next) => {
  try {
    const { role, status = "approved", comment = "" } = req.body;
    const proposal = await Proposal.findById(req.params.id);
    if (!proposal) return res.status(404).json({ message: "Proposal not found" });

    const step = proposal.approvalFlow.find((s) => s.role === role);
    if (!step) return res.status(400).json({ message: "Invalid approval role step" });
    if (step.status !== "pending") return res.status(400).json({ message: "Step already acted upon" });

    step.status = status;
    step.approvedBy = req.user._id;
    step.comment = comment;
    step.actedAt = new Date();

    const rejected = proposal.approvalFlow.some((s) => s.status === "rejected");
    const approved = proposal.approvalFlow.every((s) => s.status === "approved");
    proposal.status = rejected ? "rejected" : approved ? "approved" : "pending";
    await proposal.save();

    const event = await Event.findById(proposal.event);
    if (event) {
      event.approvalStatus = proposal.status === "approved" ? "approved" : proposal.status === "rejected" ? "rejected" : "pending";
      await event.save();
    }

    res.json(proposal);
  } catch (err) {
    next(err);
  }
});

export default router;

