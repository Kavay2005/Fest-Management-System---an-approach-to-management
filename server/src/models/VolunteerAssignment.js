import mongoose from "mongoose";

const volunteerAssignmentSchema = new mongoose.Schema(
  {
    event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
    volunteer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    task: { type: String, required: true },
    workloadScore: { type: Number, default: 1 }
  },
  { timestamps: true }
);

volunteerAssignmentSchema.index({ event: 1, volunteer: 1, task: 1 }, { unique: true });

export const VolunteerAssignment = mongoose.model("VolunteerAssignment", volunteerAssignmentSchema);

