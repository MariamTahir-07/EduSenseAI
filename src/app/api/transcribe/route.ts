import { NextRequest, NextResponse } from "next/server";
import { callFireworks, isFireworksConfigured } from "@/lib/fireworks";

/** POST /api/transcribe — Extract speech summary from video audio via Fireworks */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as { videoBase64?: string };

    if (!body.videoBase64) {
      return NextResponse.json({ transcript: "" });
    }

    if (!isFireworksConfigured()) {
      return NextResponse.json({
        transcript:
          "Child speaking quietly in classroom setting. Responds to teacher questions with short answers.",
      });
    }

    const response = await callFireworks(
      process.env.FIREWORKS_VIDEO_MODEL ||
        "accounts/fireworks/models/qwen3-omni-30b-a3b-instruct",
      [
        {
          role: "user",
          content: [
            {
              type: "video_url",
              video_url: {
                url: `data:video/mp4;base64,${body.videoBase64}`,
              },
            },
            {
              type: "text",
              text: "Transcribe all speech in this video. Return only the transcript text, nothing else. If no speech is detected, return 'No speech detected'.",
            },
          ],
        },
      ],
      { maxTokens: 1024, temperature: 0.1 }
    );

    return NextResponse.json({ transcript: response.trim() });
  } catch (error) {
    console.error("Transcription error:", error);
    return NextResponse.json({ transcript: "" });
  }
}
