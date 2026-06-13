export function computeEngagement({ registered = 0, checkedIn = 0 }) {
  if (!registered) return 0;
  return Number(((checkedIn / registered) * 100).toFixed(2));
}

export function computeBudgetVariance({ approved = 0, actual = 0 }) {
  return Number((actual - approved).toFixed(2));
}

export function recommendVolunteerLoad({ volunteerCount = 1, attendees = 0 }) {
  const ratio = attendees / Math.max(1, volunteerCount);
  if (ratio > 35) return "High load: recruit additional volunteers or reduce task count.";
  if (ratio < 12) return "Low load: merge volunteer duties to improve utilization.";
  return "Balanced load: current volunteer distribution is healthy.";
}

