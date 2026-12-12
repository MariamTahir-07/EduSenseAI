"use client";

import { motion } from "framer-motion";

/** Animated loading skeleton placeholder */
export const Skeleton = ({
  className = "",
}: {
  className?: string;
}) => (
  <div
    className={`animate-pulse rounded-xl bg-white/10 ${className}`}
  />
);

/** Full page loading skeleton for dashboard */
export const DashboardSkeleton = () => (
  <div className="space-y-6 p-6">
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="h-32" />
      ))}
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Skeleton className="h-80" />
      <Skeleton className="h-80" />
    </div>
  </div>
);

/** Animated page wrapper */
export const PageTransition = ({
  children,
}: {
  children: React.ReactNode;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, ease: "easeOut" }}
  >
    {children}
  </motion.div>
);
