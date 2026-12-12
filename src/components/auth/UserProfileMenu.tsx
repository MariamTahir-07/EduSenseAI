"use client";

import { useRouter } from "next/navigation";
import { LogOut, LayoutDashboard, User } from "lucide-react";
import { useAuth } from "@/contexts/AuthProvider";
import { getUserInitials } from "@/lib/firebase/auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

interface UserProfileMenuProps {
  variant?: "sidebar" | "header";
  className?: string;
}

/** Profile dropdown with user info and sign out */
export const UserProfileMenu = ({
  variant = "header",
  className,
}: UserProfileMenuProps) => {
  const { user, signOut } = useAuth();
  const router = useRouter();

  if (!user) return null;

  const initials = getUserInitials(user);
  const displayName = user.displayName || "User";
  const email = user.email ?? "";

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
  };

  const isSidebar = variant === "sidebar";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn(
            "flex items-center gap-3 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500",
            isSidebar
              ? "w-full border border-white/10 bg-white/5 px-3 py-2.5 hover:bg-white/10"
              : "h-10 w-10 justify-center hover:bg-white/10",
            className
          )}
          aria-label="Open profile menu"
        >
          <Avatar className={cn(isSidebar ? "h-9 w-9" : "h-8 w-8")}>
            {user.photoURL ? (
              <AvatarImage src={user.photoURL} alt={displayName} />
            ) : null}
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          {isSidebar && (
            <div className="min-w-0 flex-1 text-left">
              <p className="truncate text-sm font-medium text-white">
                {displayName}
              </p>
              <p className="truncate text-xs text-gray-400">{email}</p>
            </div>
          )}
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align={isSidebar ? "start" : "end"}
        side={isSidebar ? "top" : "bottom"}
        className="w-64"
      >
        <DropdownMenuLabel className="font-normal">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              {user.photoURL ? (
                <AvatarImage src={user.photoURL} alt={displayName} />
              ) : null}
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate font-medium text-white">{displayName}</p>
              <p className="truncate text-xs text-gray-400">{email}</p>
            </div>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        <DropdownMenuItem onClick={() => router.push("/dashboard")}>
          <LayoutDashboard className="h-4 w-4" />
          Home
        </DropdownMenuItem>

        <DropdownMenuItem onClick={() => router.push("/dashboard/child-profile")}>
          <User className="h-4 w-4" />
          My Child
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          onClick={handleSignOut}
          className="text-red-300 focus:text-red-200"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
