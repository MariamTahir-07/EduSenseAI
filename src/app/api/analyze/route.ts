import { NextRequest, NextResponse } from "next/server";
import {
  analyzeVideoWithFireworks,
  generateDemoAnalysis,
  generateDemoAnalysisForClip,
  isFireworksConfigured,
} from "@/lib/fireworks";

export const maxDuration = 120;

/** POST /api/analyze — Run multimodal emotional analysis via Fireworks AI */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as {
      videoBase64?: string;
      frames?: string[];
      transcript?: string;
      forceDemo?: boolean;
      clipMeta?: {
        fileName: string;
        durationSeconds: number;
        childName?: string;
      };
      childContext?: {
        name: string;
        age: number;
        grade: string;
        school: string;
        knownConcerns: string[];
      };
    };

    const { videoBase64, frames, transcript, childContext, forceDemo, clipMeta } =
      body;

    if (!videoBase64 && (!frames || frames.length === 0) && !forceDemo) {
      return NextResponse.json(
        { error: "Video or frames are required for analysis" },
        { status: 400 }
      );
    }

    if (forceDemo) {
      const analysis = clipMeta
        ? generateDemoAnalysisForClip(clipMeta)
        : generateDemoAnalysis();

      return NextResponse.json({
        success: true,
        reportId: crypto.randomUUID(),
        analysis,
        demo: true,
        warning:
          "Fireworks API unavailable — showing sample analysis. Fix billing at https://fireworks.ai/account/billing for real AI results.",
      });
    }

    let analysis;

    if (isFireworksConfigured()) {
      analysis = await analyzeVideoWithFireworks({
        videoBase64,
        frames,
        transcript,
        childContext,
      });
    } else {
      analysis = generateDemoAnalysis();
    }

    const reportId = crypto.randomUUID();

    return NextResponse.json({
      success: true,
      reportId,
      analysis,
      demo: !isFireworksConfigured(),
    });
  } catch (error) {
    console.error("Analysis error:", error);
    const message =
      error instanceof Error ? error.message : "Analysis failed";

    if (!isFireworksConfigured()) {
      return NextResponse.json({
        success: true,
        reportId: crypto.randomUUID(),
        analysis: generateDemoAnalysis(),
        demo: true,
        warning: "Fireworks API key not configured — using sample data.",
      });
    }

    return NextResponse.json(
      {
        error: message,
        billingIssue:
          message.toLowerCase().includes("suspended") ||
          message.toLowerCase().includes("billing"),
        hint: "Fix billing at https://fireworks.ai/account/billing or use sample data to preview the app.",
      },
      { status: 502 }
    );
  }
}
