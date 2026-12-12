"use client";

import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/providers/ThemeProvider";

interface DashboardHeaderProps {
  title: string;
  subtitle?: string;
}

/** Dashboard top header bar */
export const DashboardHeader = ({ title, subtitle }: DashboardHeaderProps) => {
  const { darkMode, toggleTheme } = useTheme();

  return (
    <header className="theme-header sticky top-0 z-30 flex items-center justify-between gap-4 border-b backdrop-blur-xl px-6 py-4 lg:px-8">
      <div className="flex items-center gap-4 pl-12 lg:pl-0">
        <div>
          <h1 className="text-2xl font-bold text-[var(--foreground)]">{title}</h1>
          {subtitle && <p className="text-sm text-muted mt-0.5">{subtitle}</p>}
        </div>
      </div>

      <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle theme">
        {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </Button>
    </header>
  );
};
