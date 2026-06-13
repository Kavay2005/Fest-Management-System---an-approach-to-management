import mongoose from "mongoose";

const budgetSchema = new mongoose.Schema(
  {
    venue: { type: Number, default: 0 },
    logistics: { type: Number, default: 0 },
    hospitality: { type: Number, default: 0 },
    marketing: { type: Number, default: 0 },
    prizes: { type: Number, default: 0 },
    contingency: { type: Number, default: 0 }
  },
  { _id: false }
);

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    category: { type: String, required: true },
    description: { type: String, required: true },
    date: { type: Date, required: true },
    venue: { type: String, required: true },
    organizer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    capacity: { type: Number, required: true },
    approvalStatus: {
      type: String,
      enum: ["draft", "pending", "approved", "rejected"],
      default: "pending"
    },
    budgetRequested: { type: Number, default: 0 },
    budgetApproved: { type: Number, default: 0 },
    budgetBreakdown: { type: budgetSchema, default: () => ({}) },
    aiForecastTurnout: { type: Number, default: 0 },
    aiVolunteerNote: { type: String, default: "" },
    attendeesCheckedIn: { type: Number, default: 0 },
    coPoTags: [{ type: String }]
  },
  { timestamps: true }
);

export const Event = mongoose.model("Event", eventSchema);

