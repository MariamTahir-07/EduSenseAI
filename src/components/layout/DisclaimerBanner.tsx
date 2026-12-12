"use client";

import { AlertTriangle } from "lucide-react";
import { DISCLAIMER_TEXT } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface DisclaimerBannerProps {
  className?: string;
  compact?: boolean;
}

/** Medical disclaimer shown across the application */
export const DisclaimerBanner = ({
  className,
  compact = false,
}: DisclaimerBannerProps) => {
  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/10 px-4 py-3",
        compact ? "text-xs" : "text-sm",
        className
      )}
    >
      <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
      <p className="text-amber-200/90 leading-relaxed">{DISCLAIMER_TEXT}</p>
    </div>
  );
};
