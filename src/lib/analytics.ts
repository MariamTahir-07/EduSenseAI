import type { AnalysisReport, ProgressMetrics } from "@/types";
import { getEmotionColor } from "./utils";

/** Compute progress metrics from analysis reports */
export const computeProgressMetrics = (
  reports: AnalysisReport[]
): ProgressMetrics => {
  if (reports.length === 0) {
    return {
      weeklyTrend: [],
      monthlyTrend: [],
      emotionHistory: [],
      emotionDistribution: [],
      frequentBehaviours: [],
      strengthProfile: [],
      confidenceGrowth: [],
      participationScores: [],
    };
  }

  const sorted = [...reports].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );

  const weeklyTrend = sorted.slice(-7).map((r) => ({
    date: new Date(r.createdAt).toLocaleDateString("en-US", {
      weekday: "short",
    }),
    emotion: r.analysis.dominant_emotion,
    confidence: Math.round(r.analysis.confidence * 100),
  }));

  const monthlyTrend = sorted.slice(-4).map((r, i) => ({
    week: `Week ${i + 1}`,
    avgConfidence: Math.round(r.analysis.confidence * 100),
    participation: Math.round(
      (r.analysis.observed_behaviours.filter((b) =>
        b.toLowerCase().includes("participat")
      ).length /
        Math.max(r.analysis.observed_behaviours.length, 1)) *
        100
    ),
  }));

  const emotionHistory = sorted.map((r) => ({
    date: new Date(r.createdAt).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    }),
    emotion: r.analysis.dominant_emotion,
  }));

  const emotionCounts: Record<string, number> = {};
  sorted.forEach((r) => {
    const e = r.analysis.dominant_emotion;
    emotionCounts[e] = (emotionCounts[e] ?? 0) + 1;
  });
  const emotionDistribution = Object.entries(emotionCounts).map(
    ([emotion, count]) => ({ emotion, count })
  );

  const behaviourCounts: Record<string, number> = {};
  sorted.forEach((r) => {
    r.analysis.observed_behaviours.forEach((b) => {
      behaviourCounts[b] = (behaviourCounts[b] ?? 0) + 1;
    });
  });
  const frequentBehaviours = Object.entries(behaviourCounts)
    .map(([behaviour, count]) => ({ behaviour, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const strengthCounts: Record<string, number> = {};
  sorted.forEach((r) => {
    r.analysis.positive_strengths.forEach((s) => {
      strengthCounts[s] = (strengthCounts[s] ?? 0) + 1;
    });
  });
  const strengthProfile = Object.entries(strengthCounts)
    .map(([strength, count]) => ({
      strength: strength.length > 25 ? `${strength.slice(0, 25)}...` : strength,
      score: Math.min(count * 20, 100),
    }))
    .slice(0, 6);

  const confidenceGrowth = sorted.map((r) => ({
    date: new Date(r.createdAt).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    }),
    confidence: Math.round(r.analysis.confidence * 100),
  }));

  const participationScores = sorted.map((r) => ({
    date: new Date(r.createdAt).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    }),
    score: Math.round(
      r.analysis.risk_level === "low"
        ? 80 + r.analysis.confidence * 20
        : r.analysis.risk_level === "moderate"
          ? 60 + r.analysis.confidence * 20
          : 40 + r.analysis.confidence * 20
    ),
  }));

  return {
    weeklyTrend,
    monthlyTrend,
    emotionHistory,
    emotionDistribution,
    frequentBehaviours,
    strengthProfile,
    confidenceGrowth,
    participationScores,
  };
};

/** Get chart colors for emotion distribution */
export const getChartColors = (emotions: string[]): string[] => {
  return emotions.map((e) => getEmotionColor(e));
};
