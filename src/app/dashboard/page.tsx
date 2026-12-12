"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Upload, ArrowRight, Sparkles, Play, FileVideo } from "lucide-react";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { PageTransition } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/store/useAppStore";
import { formatDate } from "@/lib/utils";
import { seedDemoReport } from "@/lib/demo";

export default function DashboardPage() {
  const router = useRouter();
  const { reports } = useAppStore();

  const handleLoadDemo = () => {
    const reportId = seedDemoReport();
    router.push(`/dashboard/reports/${reportId}`);
  };

  return (
    <PageTransition>
      <DashboardHeader
        title="Welcome"
        subtitle="Upload a short video to get caption styles and simple guidance"
      />

      <div className="p-6 lg:p-8 space-y-8 max-w-4xl">
        <Card className="border-purple-500/20">
          <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-[var(--foreground)]">
                Analyze a classroom or home video
              </h2>
              <p className="text-sm text-muted mt-1">
                30 seconds to 2 minutes • MP4, MOV, or AVI
              </p>
            </div>
            <Link href="/dashboard/upload">
              <Button size="lg">
                <Upload className="h-4 w-4" />
                Upload Video
              </Button>
            </Link>
          </CardContent>
        </Card>

        {reports.length === 0 ? (
          <Card className="border-dashed border-2">
            <CardContent className="flex flex-col items-center py-14 text-center">
              <Sparkles className="h-10 w-10 text-purple-400 mb-4" />
              <h3 className="text-lg font-semibold text-[var(--foreground)] mb-2">
                No reports yet
              </h3>
              <p className="text-muted max-w-md mb-6">
                Upload a video to receive four caption styles plus simple tips
                for parents and teachers.
              </p>
              <div className="flex flex-wrap gap-3 justify-center">
                <Link href="/dashboard/upload">
                  <Button>
                    Upload Your First Video
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Button variant="secondary" onClick={handleLoadDemo}>
                  <Play className="h-4 w-4" />
                  View Sample Report
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Your Reports</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {reports.map((report) => (
                <Link
                  key={report.id}
                  href={`/dashboard/reports/${report.id}`}
                  className="flex items-center justify-between rounded-xl theme-card p-4 hover:opacity-90 transition-opacity border"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <FileVideo className="h-5 w-5 text-purple-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[var(--foreground)] truncate">
                        {report.videoFileName}
                      </p>
                      <p className="text-xs text-muted">
                        {report.childName} • {formatDate(report.createdAt)}
                        {report.isDemo ? " • Sample" : ""}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted shrink-0" />
                </Link>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </PageTransition>
  );
}
