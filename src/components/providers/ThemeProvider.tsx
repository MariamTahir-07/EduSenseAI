"use client";

import { useEffect } from "react";
import { useAppStore } from "@/store/useAppStore";

interface ThemeProviderProps {
  children: React.ReactNode;
}

/** Syncs dark/light theme class on <html> from persisted settings */
export const ThemeProvider = ({ children }: ThemeProviderProps) => {
  const darkMode = useAppStore((state) => state.settings.darkMode);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("dark", "light");
    root.classList.add(darkMode ? "dark" : "light");
  }, [darkMode]);

  return <>{children}</>;
};

/** Toggle between dark and light theme */
export const useTheme = () => {
  const { settings, updateSettings } = useAppStore();

  const toggleTheme = () => {
    updateSettings({ darkMode: !settings.darkMode });
  };

  const setDarkMode = (enabled: boolean) => {
    updateSettings({ darkMode: enabled });
  };

  return {
    darkMode: settings.darkMode,
    toggleTheme,
    setDarkMode,
  };
};
