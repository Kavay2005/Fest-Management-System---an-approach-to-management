function heuristicsForecast(input) {
  const historicalAverage = Number(input.historicalAverage || 100);
  const growthRate = Number(input.growthRate || 0.08);
  const socialBuzz = Number(input.socialBuzz || 0.5);
  const examSeasonPenalty = Number(input.examSeasonPenalty || 0.1);
  const turnout = Math.max(
    10,
    Math.round(historicalAverage * (1 + growthRate + socialBuzz * 0.2 - examSeasonPenalty * 0.15))
  );

  const budget = {
    venue: Math.round(turnout * 120),
    logistics: Math.round(turnout * 80),
    hospitality: Math.round(turnout * 60),
    marketing: Math.round(turnout * 40),
    prizes: Math.round(turnout * 35),
    contingency: Math.round(turnout * 25)
  };

  return {
    source: "heuristic",
    turnout,
    budget,
    volunteerAdvice:
      turnout > 300
        ? "Increase gate-management and stage volunteers by 20%."
        : "Use balanced volunteer rotation with hourly swaps."
  };
}

async function callExternalModel(prompt) {
  const apiUrl = process.env.AI_API_URL;
  const model = process.env.AI_MODEL;
  if (!apiUrl || !model) return null;

  const url = `${apiUrl}/${model}`;
  const headers = { "Content-Type": "application/json" };
  if (process.env.AI_API_KEY) headers.Authorization = `Bearer ${process.env.AI_API_KEY}`;

  const res = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify({ inputs: prompt })
  });

  if (!res.ok) {
    throw new Error(`AI API failed with status ${res.status}`);
  }

  const data = await res.json();
  return data;
}

export async function forecastEvent(input) {
  const fallback = heuristicsForecast(input);
  try {
    const prompt = `Forecast turnout and budget for event: ${JSON.stringify(input)}.
Return compact JSON with keys turnout, budget, volunteerAdvice.`;
    const modelResponse = await callExternalModel(prompt);
    return { ...fallback, source: "external-api", modelResponse };
  } catch (err) {
    return { ...fallback, source: "heuristic-fallback", warning: err.message };
  }
}

export async function summarizePostEvent(input) {
  try {
    const prompt = `Generate short post-event analysis from: ${JSON.stringify(input)}.
Include engagement, budget efficiency and 3 recommendations.`;
    const modelResponse = await callExternalModel(prompt);
    return { source: "external-api", modelResponse };
  } catch (err) {
    return {
      source: "heuristic-fallback",
      report: {
        engagementScore: Math.min(100, Math.round((input.checkedIn / input.registered) * 100 || 0)),
        budgetVariance: Number((input.actualSpend - input.budgetApproved).toFixed(2)),
        recommendations: [
          "Open registrations earlier and run reminder campaigns.",
          "Allocate more volunteers at check-in and stage operations.",
          "Track sponsor revenue against each expense category weekly."
        ]
      },
      warning: err.message
    };
  }
}

