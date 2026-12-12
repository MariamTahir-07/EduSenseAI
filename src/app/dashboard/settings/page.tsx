"use client";

import { useEffect, useState } from "react";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { PageTransition } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useTheme } from "@/components/providers/ThemeProvider";

export default function SettingsPage() {
  const { darkMode, setDarkMode } = useTheme();
  const [apiStatus, setApiStatus] = useState<{
    configured: boolean;
    ok: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    fetch("/api/fireworks-status")
      .then((res) => res.json() as Promise<{
        configured: boolean;
        ok: boolean;
        message: string;
      }>)
      .then(setApiStatus)
      .catch(() =>
        setApiStatus({
          configured: false,
          ok: false,
          message: "Could not check AI service status.",
        })
      );
  }, []);

  return (
    <PageTransition>
      <DashboardHeader title="Settings" subtitle="Appearance and AI service" />

      <div className="p-6 lg:p-8 max-w-2xl space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Appearance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-[var(--foreground)]">Dark Mode</Label>
                <p className="text-xs text-muted mt-0.5">Easier on the eyes at night</p>
              </div>
              <Switch checked={darkMode} onCheckedChange={setDarkMode} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>AI Service</CardTitle>
          </CardHeader>
          <CardContent>
            {apiStatus ? (
              <div
                className={`rounded-xl border p-4 text-sm ${
                  apiStatus.ok
                    ? "border-green-500/30 bg-green-500/10 text-green-200"
                    : "border-amber-500/30 bg-amber-500/10 text-amber-200"
                }`}
              >
                {apiStatus.message}
              </div>
            ) : (
              <p className="text-sm text-muted">Checking status...</p>
            )}
          </CardContent>
        </Card>
      </div>
    </PageTransition>
  );
}
