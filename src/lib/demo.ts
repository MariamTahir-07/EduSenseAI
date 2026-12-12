"use client";

import { useAppStore } from "@/store/useAppStore";
import { generateDemoAnalysis } from "@/lib/fireworks";

/** Seed a demo report for hackathon judges to explore without uploading video */
export const seedDemoReport = (): string => {
  const { addReport, addChild, children, addNotification } = useAppStore.getState();

  let childId = children[0]?.id;
  let childName = children[0]?.name ?? "Emma";

  if (!childId) {
    childId = crypto.randomUUID();
    addChild({
      id: childId,
      name: "Emma",
      age: 6,
      grade: "Kindergarten",
      school: "Sunny Meadows Elementary",
      knownConcerns: ["shyness", "classroom anxiety"],
      avatarColor: "#8b5cf6",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    childName = "Emma";
  }

  const reportId = crypto.randomUUID();
  const analysis = generateDemoAnalysis();

  addReport({
    id: reportId,
    childId,
    childName,
    videoFileName: "demo-classroom-video.mp4",
    videoDuration: 65,
    analysis,
    createdAt: new Date().toISOString(),
    isDemo: true,
  });

  addNotification({
    title: "Demo Report Loaded",
    message: "Explore the full emotional analysis report with sample data.",
    type: "info",
  });

  return reportId;
};
