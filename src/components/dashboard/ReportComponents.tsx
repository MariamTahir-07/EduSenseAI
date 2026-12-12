"use client";

import { motion } from "framer-motion";
import { Clock, Heart, FileText, Sparkles } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { getEmotionColor } from "@/lib/utils";
import type { BehaviourTimelineEntry } from "@/types";

/** Timeline of observed behaviours during video */
export const BehaviourTimeline = ({
  entries,
}: {
  entries: BehaviourTimelineEntry[];
}) => {
  if (!entries || entries.length === 0) return null;

  return (
    <Card>
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
          <Clock className="h-5 w-5 text-purple-400" />
          Behaviour Timeline
        </h3>
        <div className="relative">
          <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gradient-to-b from-purple-500 to-blue-500" />
          <div className="space-y-6">
            {entries.map((entry, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="relative pl-10"
              >
                <div
                  className="absolute left-2.5 top-1.5 h-3 w-3 rounded-full border-2 border-[#0f0f1a]"
                  style={{ backgroundColor: getEmotionColor(entry.emotion) }}
                />
                <div className="rounded-xl bg-white/5 p-4 border border-white/10">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-mono text-purple-400">
                      {entry.timestamp}
                    </span>
                    <span
                      className="text-xs font-medium px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor: `${getEmotionColor(entry.emotion)}20`,
                        color: getEmotionColor(entry.emotion),
                      }}
                    >
                      {entry.emotion}
                    </span>
                  </div>
                  <p className="text-sm text-gray-300">{entry.behaviour}</p>
                  <div className="flex items-center gap-1 mt-2 text-xs text-gray-500">
                    <Heart className="h-3 w-3" />
                    {Math.round(entry.confidence * 100)}% confidence
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

/** Track 2: Factual scene summary used as ground truth for captions */
export const SceneSummaryCard = ({ summary }: { summary: string }) => (
  <Card className="border-purple-500/20">
    <CardContent className="p-6">
      <h3 className="text-lg font-semibold text-[var(--foreground)] mb-2 flex items-center gap-2">
        <FileText className="h-5 w-5 text-purple-400" />
        Scene Summary
      </h3>
      <p className="text-sm text-muted mb-3">
        Factual description extracted from the video before caption styling
      </p>
      <p className="text-sm text-[var(--foreground)] leading-relaxed rounded-xl theme-card p-4 border">
        {summary}
      </p>
    </CardContent>
  </Card>
);

/** Track 2: Display four caption styles */
export const CaptionStylesCard = ({
  captions,
}: {
  captions: {
    formal: string;
    sarcastic: string;
    humorousTech: string;
    humorousNonTech: string;
  };
}) => {
  const styles = [
    {
      key: "formal" as const,
      label: "Formal",
      desc: "Professional, objective description",
      color: "from-slate-600 to-slate-700",
    },
    {
      key: "sarcastic" as const,
      label: "Sarcastic",
      desc: "Playful irony and dry wit",
      color: "from-orange-600 to-red-600",
    },
    {
      key: "humorousTech" as const,
      label: "Humorous (Tech)",
      desc: "Programming & AI-themed humor",
      color: "from-green-600 to-emerald-600",
    },
    {
      key: "humorousNonTech" as const,
      label: "Humorous (Everyday)",
      desc: "General everyday humor",
      color: "from-blue-600 to-cyan-600",
    },
  ];

  return (
    <Card className="border-purple-500/30">
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold text-[var(--foreground)] mb-2 flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-purple-400" />
          Four Video Caption Styles
        </h3>
        <p className="text-sm text-muted mb-6">
          The same scene described in four tones — formal, sarcastic, tech humor,
          and everyday humor
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {styles.map((style, i) => (
            <motion.div
              key={style.key}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="rounded-xl border border-[var(--border)] overflow-hidden"
            >
              <div className={`bg-gradient-to-r ${style.color} px-4 py-2`}>
                <span className="text-sm font-medium text-white block">
                  {style.label}
                </span>
                <span className="text-xs text-white/80">{style.desc}</span>
              </div>
              <p className="p-4 text-sm text-[var(--foreground)] leading-relaxed">
                {captions[style.key]}
              </p>
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

/** Recommendation list card */
export const RecommendationList = ({
  title,
  items,
  icon,
}: {
  title: string;
  items: string[];
  icon: React.ReactNode;
}) => (
  <Card>
    <CardContent className="p-6">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        {icon}
        {title}
      </h3>
      <ul className="space-y-3">
        {items.map((item, i) => (
          <motion.li
            key={i}
            initial={{ opacity: 0, x: -5 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="flex items-start gap-3 text-sm text-gray-300"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-purple-500/20 text-xs font-bold text-purple-400">
              {i + 1}
            </span>
            {item}
          </motion.li>
        ))}
      </ul>
    </CardContent>
  </Card>
);
