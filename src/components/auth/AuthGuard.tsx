"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthProvider";
import { DashboardSkeleton } from "@/components/ui/skeleton";

interface AuthGuardProps {
  children: ReactNode;
}

/** Redirect unauthenticated users away from protected dashboard routes */
export const AuthGuard = ({ children }: AuthGuardProps) => {
  const { user, loading, isConfigured } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && isConfigured && !user) {
      router.replace("/login");
    }
  }, [user, loading, isConfigured, router]);

  if (!isConfigured) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="max-w-md rounded-2xl border border-white/10 bg-white/5 p-6 text-center">
          <h2 className="text-lg font-semibold text-white">
            Firebase Not Configured
          </h2>
          <p className="mt-2 text-sm text-gray-400">
            Add your Firebase environment variables to <code>.env.local</code>{" "}
            to enable authentication.
          </p>
        </div>
      </div>
    );
  }

  if (loading || !user) {
    return <DashboardSkeleton />;
  }

  return <>{children}</>;
};
