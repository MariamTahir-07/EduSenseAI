import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  AnalysisReport,
  AppNotification,
  AppSettings,
  ChildProfile,
} from "@/types";

interface AppState {
  children: ChildProfile[];
  activeChildId: string | null;
  addChild: (child: ChildProfile) => void;
  updateChild: (id: string, updates: Partial<ChildProfile>) => void;
  deleteChild: (id: string) => void;
  setActiveChild: (id: string | null) => void;

  reports: AnalysisReport[];
  addReport: (report: AnalysisReport) => void;
  deleteReport: (id: string) => void;
  getReportsByChild: (childId: string) => AnalysisReport[];

  notifications: AppNotification[];
  addNotification: (notification: Omit<AppNotification, "id" | "createdAt" | "read">) => void;
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;

  settings: AppSettings;
  updateSettings: (updates: Partial<AppSettings>) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      children: [],
      activeChildId: null,

      addChild: (child) =>
        set((state) => ({
          children: [...state.children, child],
          activeChildId: state.activeChildId ?? child.id,
        })),

      updateChild: (id, updates) =>
        set((state) => ({
          children: state.children.map((c) =>
            c.id === id
              ? { ...c, ...updates, updatedAt: new Date().toISOString() }
              : c
          ),
        })),

      deleteChild: (id) =>
        set((state) => ({
          children: state.children.filter((c) => c.id !== id),
          activeChildId:
            state.activeChildId === id ? null : state.activeChildId,
        })),

      setActiveChild: (id) => set({ activeChildId: id }),

      reports: [],

      addReport: (report) =>
        set((state) => ({
          reports: [report, ...state.reports],
        })),

      deleteReport: (id) =>
        set((state) => ({
          reports: state.reports.filter((r) => r.id !== id),
        })),

      getReportsByChild: (childId) =>
        get().reports.filter((r) => r.childId === childId),

      notifications: [],

      addNotification: (notification) =>
        set((state) => ({
          notifications: [
            {
              ...notification,
              id: crypto.randomUUID(),
              read: false,
              createdAt: new Date().toISOString(),
            },
            ...state.notifications,
          ].slice(0, 20),
        })),

      markNotificationRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
        })),

      clearNotifications: () => set({ notifications: [] }),

      settings: {
        darkMode: true,
        notifications: true,
        voiceSummary: true,
        autoSave: true,
      },

      updateSettings: (updates) =>
        set((state) => ({
          settings: { ...state.settings, ...updates },
        })),
    }),
    {
      name: "edusense-storage",
      partialize: (state) => ({
        children: state.children,
        activeChildId: state.activeChildId,
        reports: state.reports,
        notifications: state.notifications,
        settings: state.settings,
      }),
    }
  )
);
