import mongoose from "mongoose";

const approvalStepSchema = new mongoose.Schema(
  {
    role: { type: String, required: true },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    comment: { type: String, default: "" },
    actedAt: { type: Date }
  },
  { _id: false }
);

const proposalSchema = new mongoose.Schema(
  {
    event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
    submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    summary: { type: String, required: true },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    approvalFlow: {
      type: [approvalStepSchema],
      default: () => [
        { role: "department-head", status: "pending" },
        { role: "dean", status: "pending" },
        { role: "finance", status: "pending" }
      ]
    }
  },
  { timestamps: true }
);

export const Proposal = mongoose.model("Proposal", proposalSchema);

