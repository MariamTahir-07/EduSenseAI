"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { seedDemoReport } from "@/lib/demo";

/** Auto-load demo report when ?demo=true query param is present */
export const DemoAutoLoader = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (searchParams.get("demo") === "true") {
      const reportId = seedDemoReport();
      router.replace(`/dashboard/reports/${reportId}`);
    }
  }, [searchParams, router]);

  return null;
};
