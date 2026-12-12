import { NextResponse } from "next/server";
import { checkFireworksAccount, isFireworksConfigured } from "@/lib/fireworks";

/** GET /api/fireworks-status — Check Fireworks API key and account status */
export async function GET() {
  if (!isFireworksConfigured()) {
    return NextResponse.json({
      configured: false,
      ok: false,
      message: "FIREWORKS_API_KEY is not set. The app will use demo sample data.",
    });
  }

  const status = await checkFireworksAccount();

  return NextResponse.json({
    configured: true,
    ok: status.ok,
    message: status.message,
  });
}
