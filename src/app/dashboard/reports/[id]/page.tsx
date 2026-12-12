"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { Download, ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { PageTransition } from "@/components/ui/skeleton";
import { EmotionCard } from "@/components/dashboard/Charts";
import {
  CaptionStylesCard,
  SceneSummaryCard,
  RecommendationList,
} from "@/components/dashboard/ReportComponents";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/store/useAppStore";
import { formatDate } from "@/lib/utils";
import { GraduationCap, Users } from "lucide-react";

const MAX_TIPS = 4;

/** Simplified video report for parents and teachers */
export default function ReportPage() {
  const params = useParams();
  const reportId = params.id as string;
  const { reports } = useAppStore();
  const report = reports.find((r) => r.id === reportId);
  const [downloading, setDownloading] = useState(false);

  if (!report) {
    return (
      <PageTransition>
        <DashboardHeader title="Report Not Found" />
        <div className="p-8 text-center">
          <p className="text-muted mb-4">This report could not be found.</p>
          <Link href="/dashboard">
            <Button variant="secondary">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Button>
          </Link>
        </div>
      </PageTransition>
    );
  }

  const { analysis } = report;

  const handleDownloadPDF = async () => {
    setDownloading(true);
    try {
      const { generatePDF } = await import("@/lib/pdf");
      await generatePDF(report);
    } catch (err) {
      console.error("PDF generation failed:", err);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <PageTransition>
      <DashboardHeader
        title={report.childName}
        subtitle={`${formatDate(report.createdAt)} • ${report.videoFileName}`}
      />

      <div className="p-6 lg:p-8 space-y-6 max-w-4xl" id="report-content">
        {report.isDemo && (
          <Card className="border-amber-500/30 bg-amber-500/10">
            <CardContent className="p-4 text-sm text-amber-200">
              Sample report — connect Fireworks AI billing for live analysis per video.
            </CardContent>
          </Card>
        )}

        <div className="flex flex-wrap gap-3">
          <Button onClick={handleDownloadPDF} disabled={downloading}>
            {downloading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            Download PDF
          </Button>
          <Link href="/dashboard">
            <Button variant="secondary">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Button>
          </Link>
        </div>

        {analysis.scene_summary && (
          <SceneSummaryCard summary={analysis.scene_summary} />
        )}

        {analysis.captions && (
          <CaptionStylesCard captions={analysis.captions} />
        )}

        <EmotionCard
          emotion={analysis.dominant_emotion}
          confidence={analysis.confidence}
        />

        {analysis.simple_explanation && (
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-[var(--foreground)] mb-2">
                In Plain Language
              </h3>
              <p className="text-sm text-muted leading-relaxed">
                {analysis.simple_explanation}
              </p>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RecommendationList
            title="Tips for Parents"
            items={analysis.parent_recommendations.slice(0, MAX_TIPS)}
            icon={<Users className="h-5 w-5 text-blue-400" />}
          />
          <RecommendationList
            title="Tips for Teachers"
            items={analysis.teacher_recommendations.slice(0, MAX_TIPS)}
            icon={<GraduationCap className="h-5 w-5 text-purple-400" />}
          />
        </div>
      </div>
    </PageTransition>
  );
}
