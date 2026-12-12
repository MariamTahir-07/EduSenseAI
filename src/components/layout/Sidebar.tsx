"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Home, Upload, User, Settings, Brain, Menu, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { UserProfileMenu } from "@/components/auth/UserProfileMenu";

const navItems = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/dashboard/upload", label: "Upload Video", icon: Upload },
  { href: "/dashboard/child-profile", label: "My Child", icon: User },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

/** Dashboard sidebar navigation */
export const Sidebar = () => {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const NavContent = () => (
    <>
      <Link
        href="/"
        onClick={() => setMobileOpen(false)}
        className="flex items-center gap-3 px-4 py-6 border-b border-[var(--border)]"
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 to-blue-600">
          <Brain className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-[var(--foreground)]">EduSense AI</h1>
          <p className="text-xs text-muted">For parents & teachers</p>
        </div>
      </Link>

      <nav className="flex-1 space-y-1 p-4 overflow-y-auto">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-gradient-to-r from-purple-600/30 to-blue-600/30 text-[var(--foreground)] border border-purple-500/30"
                  : "text-muted hover:bg-[var(--surface)] hover:text-[var(--foreground)]"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
              {isActive && (
                <motion.div
                  layoutId="sidebar-indicator"
                  className="ml-auto h-2 w-2 rounded-full bg-purple-400"
                />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-[var(--border)] p-4">
        <UserProfileMenu variant="sidebar" />
      </div>
    </>
  );

  return (
    <>
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="fixed top-4 left-4 z-50 lg:hidden flex h-10 w-10 items-center justify-center rounded-xl theme-card backdrop-blur-sm border text-[var(--foreground)]"
        aria-label="Toggle menu"
      >
        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={cn(
          "theme-sidebar fixed left-0 top-0 z-40 flex h-full w-72 flex-col border-r backdrop-blur-xl transition-transform duration-300 lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <NavContent />
      </aside>
    </>
  );
};
