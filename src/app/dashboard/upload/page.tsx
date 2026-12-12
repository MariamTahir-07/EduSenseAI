"use client";

import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { PageTransition } from "@/components/ui/skeleton";
import { VideoUploader } from "@/components/dashboard/VideoUploader";
import { Card, CardContent } from "@/components/ui/card";
import { useAppStore } from "@/store/useAppStore";

export default function UploadPage() {
  const { children, activeChildId } = useAppStore();
  const activeChild = children.find((c) => c.id === activeChildId);

  return (
    <PageTransition>
      <DashboardHeader
        title="Upload Video"
        subtitle="Short classroom or home clips, 30 seconds to 2 minutes"
      />

      <div className="p-6 lg:p-8 max-w-3xl mx-auto space-y-6">
        {activeChild ? (
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div
                className="h-10 w-10 rounded-full flex items-center justify-center text-white font-bold"
                style={{ backgroundColor: activeChild.avatarColor ?? "#8b5cf6" }}
              >
                {activeChild.name.charAt(0)}
              </div>
              <div>
                <p className="text-sm text-muted">Analyzing for</p>
                <p className="font-medium text-[var(--foreground)]">
                  {activeChild.name}
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="p-4 text-sm text-amber-200">
              Add your child&apos;s name in{" "}
              <a href="/dashboard/child-profile" className="underline">
                My Child
              </a>{" "}
              for more personalized results.
            </CardContent>
          </Card>
        )}

        <VideoUploader />
      </div>
    </PageTransition>
  );
}
