"use client";

import {
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  BarChart,
  Bar,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getChartColors } from "@/lib/analytics";
import { getEmotionColor } from "@/lib/utils";
import type { ProgressMetrics } from "@/types";

interface ChartsProps {
  metrics: ProgressMetrics;
}

const CustomTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { value: number; name: string; color?: string }[];
  label?: string;
}) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg bg-[#1a1a2e] border border-white/10 px-3 py-2 text-sm shadow-xl">
      <p className="text-gray-400 mb-1">{label}</p>
      {payload.map((entry, i) => (
        <p key={i} className="text-white font-medium">
          {entry.name}: {entry.value}
        </p>
      ))}
    </div>
  );
};

/** Emotion distribution pie chart */
export const EmotionPieChart = ({
  data,
}: {
  data: { emotion: string; count: number }[];
}) => {
  const colors = getChartColors(data.map((d) => d.emotion));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Emotion Distribution</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={4}
              dataKey="count"
              nameKey="emotion"
            >
              {data.map((_, index) => (
                <Cell key={`cell-${index}`} fill={colors[index]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

/** Confidence growth line chart */
export const ConfidenceLineChart = ({
  data,
}: {
  data: { date: string; confidence: number }[];
}) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Confidence Growth</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis dataKey="date" stroke="#6b7280" fontSize={12} />
            <YAxis stroke="#6b7280" fontSize={12} domain={[0, 100]} />
            <Tooltip content={<CustomTooltip />} />
            <Line
              type="monotone"
              dataKey="confidence"
              stroke="#8b5cf6"
              strokeWidth={3}
              dot={{ fill: "#8b5cf6", r: 4 }}
              activeDot={{ r: 6 }}
              name="Confidence %"
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

/** Frequent behaviours bar chart */
export const BehaviourBarChart = ({
  data,
}: {
  data: { behaviour: string; count: number }[];
}) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Most Frequent Behaviours</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={data} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis type="number" stroke="#6b7280" fontSize={12} />
            <YAxis
              type="category"
              dataKey="behaviour"
              stroke="#6b7280"
              fontSize={10}
              width={120}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="count" fill="#3b82f6" radius={[0, 4, 4, 0]} name="Count" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

/** Strength profile radar chart */
export const StrengthRadarChart = ({
  data,
}: {
  data: { strength: string; score: number }[];
}) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Strength Profile</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={280}>
          <RadarChart data={data}>
            <PolarGrid stroke="rgba(255,255,255,0.1)" />
            <PolarAngleAxis dataKey="strength" stroke="#6b7280" fontSize={10} />
            <PolarRadiusAxis stroke="#6b7280" fontSize={10} domain={[0, 100]} />
            <Radar
              name="Strength"
              dataKey="score"
              stroke="#8b5cf6"
              fill="#8b5cf6"
              fillOpacity={0.3}
            />
            <Tooltip content={<CustomTooltip />} />
          </RadarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

/** Participation scores chart */
export const ParticipationChart = ({
  data,
}: {
  data: { date: string; score: number }[];
}) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Participation Score</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis dataKey="date" stroke="#6b7280" fontSize={12} />
            <YAxis stroke="#6b7280" fontSize={12} domain={[0, 100]} />
            <Tooltip content={<CustomTooltip />} />
            <Line
              type="monotone"
              dataKey="score"
              stroke="#06b6d4"
              strokeWidth={2}
              dot={{ fill: "#06b6d4" }}
              name="Participation %"
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

/** All analytics charts grid */
export const AnalyticsCharts = ({ metrics }: ChartsProps) => {
  if (metrics.emotionDistribution.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400">
        <p>Upload videos to see analytics charts.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <EmotionPieChart data={metrics.emotionDistribution} />
      <ConfidenceLineChart data={metrics.confidenceGrowth} />
      <BehaviourBarChart data={metrics.frequentBehaviours} />
      <StrengthRadarChart data={metrics.strengthProfile} />
    </div>
  );
};

/** Large emotion display card */
export const EmotionCard = ({
  emotion,
  confidence,
}: {
  emotion: string;
  confidence: number;
}) => {
  const color = getEmotionColor(emotion);
  const percentage = Math.round(confidence * 100);

  return (
    <Card className="relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-10"
        style={{
          background: `radial-gradient(circle at top right, ${color}, transparent 70%)`,
        }}
      />
      <CardContent className="p-8 text-center relative">
        <p className="text-sm text-gray-400 mb-2">Dominant Emotion</p>
        <h2
          className="text-5xl font-bold mb-4"
          style={{ color }}
        >
          {emotion}
        </h2>
        <div className="flex items-center justify-center gap-2">
          <div className="h-2 flex-1 max-w-xs rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-1000"
              style={{ width: `${percentage}%`, backgroundColor: color }}
            />
          </div>
          <span className="text-2xl font-bold text-white">{percentage}%</span>
        </div>
        <p className="text-sm text-gray-400 mt-2">AI Confidence Score</p>
      </CardContent>
    </Card>
  );
};

/** Risk level meter */
export const RiskMeter = ({ level }: { level: string }) => {
  const levels = ["low", "moderate", "elevated", "high"];
  const colors = ["#22c55e", "#f59e0b", "#f97316", "#ef4444"];
  const index = levels.indexOf(level);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Risk Assessment</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex gap-2 mb-4">
          {levels.map((l, i) => (
            <div
              key={l}
              className="flex-1 h-3 rounded-full transition-all duration-300"
              style={{
                backgroundColor: i <= index ? colors[i] : "rgba(255,255,255,0.1)",
                opacity: i <= index ? 1 : 0.3,
              }}
            />
          ))}
        </div>
        <p className="text-center text-lg font-semibold capitalize text-white">
          {level} Risk
        </p>
        <p className="text-center text-sm text-gray-400 mt-1">
          Based on observed emotional patterns
        </p>
      </CardContent>
    </Card>
  );
};
