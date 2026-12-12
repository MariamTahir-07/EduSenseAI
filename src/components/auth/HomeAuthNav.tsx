"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthProvider";
import { UserProfileMenu } from "@/components/auth/UserProfileMenu";
import { Button } from "@/components/ui/button";

/** Home page navigation auth controls */
export const HomeAuthNav = () => {
  const { user, loading } = useAuth();
  const router = useRouter();

  if (loading) {
    return (
      <div className="h-8 w-24 animate-pulse rounded-lg bg-white/10" />
    );
  }

  if (user) {
    return (
      <div className="flex items-center gap-3">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => router.push("/dashboard")}
        >
          Dashboard
        </Button>
        <UserProfileMenu variant="header" />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link href="/login">
        <Button variant="ghost" size="sm">
          Log In
        </Button>
      </Link>
      <Link href="/login">
        <Button size="sm">Get Started</Button>
      </Link>
    </div>
  );
};
