import { NextRequest, NextResponse } from "next/server";
import { callFireworks, isFireworksConfigured } from "@/lib/fireworks";
import { buildVoiceSummaryPrompt } from "@/lib/prompts";

/** POST /api/voice-summary — Generate voice summary script */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as { analysis: Record<string, unknown> };

    if (!body.analysis) {
      return NextResponse.json(
        { error: "Analysis data required" },
        { status: 400 }
      );
    }

    if (!isFireworksConfigured()) {
      return NextResponse.json({
        script: `Based on our analysis, your child shows ${body.analysis.dominant_emotion ?? "positive"} emotions with ${Math.round((body.analysis.confidence as number ?? 0.8) * 100)}% confidence. We noticed some wonderful strengths and have personalized recommendations ready for you. Remember, this is early support, not a diagnosis.`,
      });
    }

    const prompt = buildVoiceSummaryPrompt(body.analysis);
    const script = await callFireworks(
      process.env.FIREWORKS_TEXT_MODEL ||
        "accounts/fireworks/models/llama-v3p3-70b-instruct",
      [
        {
          role: "system",
          content:
            "You write warm, reassuring voice scripts for parents. Keep it under 100 words.",
        },
        { role: "user", content: prompt },
      ],
      { maxTokens: 256, temperature: 0.5 }
    );

    return NextResponse.json({ script: script.trim() });
  } catch (error) {
    console.error("Voice summary error:", error);
    return NextResponse.json(
      { error: "Failed to generate voice summary" },
      { status: 500 }
    );
  }
}
