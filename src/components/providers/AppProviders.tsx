"use client";

import { AuthProvider } from "@/contexts/AuthProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";

interface AppProvidersProps {
  children: React.ReactNode;
}

/** Root client providers wrapper */
export const AppProviders = ({ children }: AppProvidersProps) => {
  return (
    <AuthProvider>
      <ThemeProvider>{children}</ThemeProvider>
    </AuthProvider>
  );
};
