"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useAuthStore } from "@/lib/store/auth-store";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { cn } from "@/lib/utils";
import {
  Menu,
  Search,
  Bell,
  ChevronDown,
  User,
  Settings,
  LogOut,
  Sparkles,
  BookOpen,
  Calendar
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { UserSession } from "@/types";
import { useNotifications, useMarkNotificationRead, useMarkAllNotificationsRead } from "@/lib/hooks/use-data";

interface HeaderProps {
  isSidebarCollapsed: boolean;
  setIsSidebarCollapsed: (value: boolean) => void;
  setMobileSidebarOpen: (value: boolean) => void;
  user: UserSession;
}

export function Header({
  isSidebarCollapsed,
  setIsSidebarCollapsed,
  setMobileSidebarOpen,
  user,
}: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const logout = useAuthStore((state) => state.logout);
  const [searchFocused, setSearchFocused] = useState(false);

  // Generate page title / breadcrumbs
  const getBreadcrumbs = () => {
    const paths = pathname.split("/").filter(Boolean);
    if (paths.length === 0) return [{ label: "Home", active: true }];

    return paths.map((path: string, idx: number) => {
      // Clean up strings (e.g. attendance-history -> Attendance History)
      const label = path
        .split("-")
        .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
      return {
        label,
        active: idx === paths.length - 1,
        href: "/" + paths.slice(0, idx + 1).join("/"),
      };
    });
  };

  const breadcrumbs = getBreadcrumbs();
  const currentTitle = breadcrumbs[breadcrumbs.length - 1]?.label || "Dashboard";

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    logout();
    router.push("/login");
  };

  // Live Notifications
  const { data: notificationsData } = useAuthStore().user ? useNotifications(useAuthStore().user?.id) : { data: [] };
  const notifications = notificationsData || [];
  const unreadCount = notifications.filter((n) => !n.is_read).length;
  const markReadMutation = useMarkNotificationRead();
  const markAllReadMutation = useMarkAllNotificationsRead();

  return (
    <header className="h-16 shrink-0 flex items-center justify-between px-6 border-b border-border/20 bg-card/25 backdrop-blur-md z-20">
      {/* Left section: Hamburger & Breadcrumbs */}
      <div className="flex items-center gap-4">
        {/* Toggle Sidebar on Desktop */}
        <button
          onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          className="hidden lg:flex p-1.5 rounded-lg hover:bg-muted/60 text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
          aria-label="Toggle sidebar"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Hamburger Menu on Mobile */}
        <button
          onClick={() => setMobileSidebarOpen(true)}
          className="lg:hidden p-1.5 rounded-lg hover:bg-muted/60 text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
          aria-label="Open sidebar"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Breadcrumbs */}
        <div className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground font-medium select-none">
          {breadcrumbs.map((crumb: any, idx: number) => (
            <div key={crumb.label} className="flex items-center gap-1.5">
              {idx > 0 && <span className="text-muted-foreground/30">/</span>}
              <span
                className={cn(
                  crumb.active
                    ? "text-foreground font-semibold"
                    : "hover:text-foreground/80 transition-colors"
                )}
              >
                {crumb.label}
              </span>
            </div>
          ))}
        </div>
        <h1 className="sm:hidden font-bold text-sm tracking-tight">{currentTitle}</h1>
      </div>

      {/* Right section: Search, Actions, Profile */}
      <div className="flex items-center gap-4">
        {/* Search Bar */}
        <div
          className={cn(
            "hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl border bg-background/30 transition-all duration-200",
            searchFocused
              ? "border-violet-500/60 ring-2 ring-violet-500/15 w-64"
              : "border-border/40 w-48"
          )}
        >
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search anything..."
            className="bg-transparent border-none text-xs outline-none w-full"
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
          />
        </div>

        {/* Theme Toggle */}
        <ThemeToggle />

        {/* Notifications Popover */}
        <Popover>
          <PopoverTrigger
            className="relative p-2 rounded-lg border border-border/40 bg-background/50 hover:bg-muted/60 transition-colors cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4 text-muted-foreground hover:text-foreground transition-colors" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 flex h-2 w-2 rounded-full bg-violet-600 ring-2 ring-background" />
            )}
          </PopoverTrigger>
          <PopoverContent className="w-80 p-0 rounded-xl overflow-hidden shadow-2xl border-border/40 bg-card/95 backdrop-blur-xl">
            <div className="px-4 py-3 border-b border-border/20 bg-muted/20 flex items-center justify-between">
              <span className="font-semibold text-xs">Announcements</span>
              <span className="text-[10px] bg-violet-500/10 text-violet-500 px-2 py-0.5 rounded-full font-medium">
                {unreadCount} New
              </span>
            </div>
            <div className="divide-y divide-border/20 max-h-[300px] overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-4 text-center text-xs text-muted-foreground italic">
                  No notifications found.
                </div>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => {
                      if (!n.is_read) markReadMutation.mutate(n.id);
                      if (n.link) router.push(n.link);
                    }}
                    className={cn(
                      "p-4 text-xs transition-colors hover:bg-muted/30 cursor-pointer",
                      !n.is_read && "bg-violet-500/5"
                    )}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold">{n.title}</span>
                      <span className="text-[10px] text-muted-foreground">
                        {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-muted-foreground leading-relaxed">
                      {n.message}
                    </p>
                  </div>
                ))
              )}
            </div>
            {unreadCount > 0 && user?.id && (
              <div className="p-2 border-t border-border/20 bg-muted/10 text-center">
                <button
                  onClick={() => markAllReadMutation.mutate(user.id)}
                  className="text-[10px] font-semibold text-violet-500 hover:text-violet-400 cursor-pointer"
                >
                  Mark all as read
                </button>
              </div>
            )}
          </PopoverContent>
        </Popover>

        {/* User Account Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-2.5 p-1 rounded-xl border border-border/30 bg-background/30 hover:bg-muted/30 transition-all cursor-pointer select-none">
            <div className="h-7 w-7 rounded-lg bg-gradient-to-tr from-violet-500/20 to-indigo-500/20 border border-violet-500/30 flex items-center justify-center font-bold text-violet-500 text-xs">
              {user.name.split(" ").map((n) => n[0]).join("")}
            </div>
            <span className="hidden sm:inline text-xs font-semibold max-w-[100px] truncate">
              {user.name.split(" ")[0]}
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-56 rounded-xl shadow-2xl border-border/40 bg-card/95 backdrop-blur-xl"
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-xs font-semibold leading-none">{user.name}</p>
                  <p className="text-[10px] leading-none text-muted-foreground">
                    {user.email}
                  </p>
                </div>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator className="border-border/20" />
            <DropdownMenuItem
              onClick={() => router.push(`/${user.role}/profile`)}
              className="text-xs focus:bg-violet-500/10 focus:text-violet-500 cursor-pointer rounded-lg m-1"
            >
              <User className="h-4 w-4 mr-2" />
              <span>My Profile</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => router.push(`/${user.role}/settings`)}
              className="text-xs focus:bg-violet-500/10 focus:text-violet-500 cursor-pointer rounded-lg m-1"
            >
              <Settings className="h-4 w-4 mr-2" />
              <span>Settings</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="border-border/20" />
            <DropdownMenuItem
              onClick={handleLogout}
              className="text-xs focus:bg-rose-500/10 text-rose-500 focus:text-rose-500 cursor-pointer rounded-lg m-1"
            >
              <LogOut className="h-4 w-4 mr-2" />
              <span>Log Out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
