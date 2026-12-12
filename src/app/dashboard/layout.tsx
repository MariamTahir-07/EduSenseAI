"use client";

import { Suspense } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { DisclaimerBanner } from "@/components/layout/DisclaimerBanner";
import { DemoAutoLoader } from "@/components/dashboard/DemoAutoLoader";
import { AuthGuard } from "@/components/auth/AuthGuard";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <div className="flex min-h-screen">
        <Suspense fallback={null}>
          <DemoAutoLoader />
        </Suspense>
        <Sidebar />
        <main className="flex-1 lg:ml-72">
          {children}
          <div className="px-4 pt-2 pb-6">
            <DisclaimerBanner compact />
          </div>
        </main>
      </div>
    </AuthGuard>
  );
}
