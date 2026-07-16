"use client";

import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/lib/store/auth-store";
import { STUDENT_NAV, TEACHER_NAV, ADMIN_NAV } from "@/constants";
import type { UserSession } from "@/types";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  CalendarCheck,
  BookOpen,
  Clock,
  FileText,
  Bell,
  User,
  ClipboardCheck,
  History,
  Users,
  BarChart3,
  FileBarChart,
  GraduationCap,
  Building2,
  UserCog,
  ScrollText,
  Shield,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  X
} from "lucide-react";

const iconMap: Record<string, any> = {
  LayoutDashboard,
  CalendarCheck,
  BookOpen,
  Clock,
  FileText,
  Bell,
  User,
  ClipboardCheck,
  History,
  Users,
  BarChart3,
  FileBarChart,
  GraduationCap,
  Building2,
  UserCog,
  ScrollText,
  Shield,
  Settings,
};

interface SidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: (value: boolean) => void;
  isOpen: boolean;
  setIsOpen: (value: boolean) => void;
  user: UserSession;
}

export function Sidebar({
  isCollapsed,
  setIsCollapsed,
  isOpen,
  setIsOpen,
  user,
}: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const logout = useAuthStore((state) => state.logout);

  const getNavItems = () => {
    switch (user.role) {
      case "admin":
        return ADMIN_NAV;
      case "teacher":
        return TEACHER_NAV;
      case "student":
        return STUDENT_NAV;
      default:
        return [];
    }
  };

  const navItems = getNavItems();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    logout();
    router.push("/login");
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-card/60 backdrop-blur-xl border-r border-border/40 relative">
      {/* Header / Logo */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-border/20">
        <Link
          href={`/${user.role}`}
          className="flex items-center gap-3 select-none"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-md shadow-violet-500/20">
            <GraduationCap className="h-5 w-5 text-white" />
          </div>
          {!isCollapsed && (
            <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
              SVICA
            </span>
          )}
        </Link>

        {/* Mobile Close Button */}
        <button
          onClick={() => setIsOpen(false)}
          className="lg:hidden p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Nav List */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-1.5 custom-scrollbar">
        {navItems.map((item) => {
          const itemHref = `/${user.role}${item.href}`;
          const isActive = pathname === itemHref;
          const Icon = iconMap[item.icon] || LayoutDashboard;

          return (
            <Link
              key={item.label}
              href={itemHref}
              className={cn(
                "group flex items-center gap-3.5 px-3 py-3 rounded-xl text-sm font-medium transition-all relative overflow-hidden",
                isActive
                  ? "text-white"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
              )}
            >
              {/* Active Background Glow */}
              {isActive && (
                <motion.div
                  layoutId="activeNavIndicator"
                  className="absolute inset-0 bg-gradient-to-r from-violet-600 to-indigo-600 -z-10"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}

              <Icon
                className={cn(
                  "h-5 w-5 shrink-0 transition-transform group-hover:scale-105 duration-200",
                  isActive ? "text-white" : "text-muted-foreground group-hover:text-foreground"
                )}
              />

              {!isCollapsed && (
                <span className="truncate tracking-wide">{item.label}</span>
              )}

              {/* Collapsed Tooltip */}
              {isCollapsed && (
                <div className="absolute left-16 scale-0 rounded bg-[#0f0f1b] border border-border/40 p-2 text-xs font-semibold text-white group-hover:scale-100 transition-all duration-150 origin-left z-[100] shadow-xl whitespace-nowrap">
                  {item.label}
                </div>
              )}
            </Link>
          );
        })}
      </div>

      {/* Footer / Profile */}
      <div className="p-4 border-t border-border/20 space-y-4">
        {/* User Card */}
        <div
          className={cn(
            "flex items-center gap-3 p-2 rounded-xl bg-background/20 border border-border/10",
            isCollapsed && "justify-center"
          )}
        >
          <div className="relative shrink-0 select-none">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-violet-500/20 to-indigo-500/20 border border-violet-500/30 flex items-center justify-center font-bold text-violet-500 text-sm">
              {user.name.split(" ").map(n => n[0]).join("")}
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-card bg-emerald-500" />
          </div>
          {!isCollapsed && (
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold truncate">{user.name}</p>
              <p className="text-xs text-muted-foreground capitalize truncate">
                {user.role}
              </p>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-1">
          {/* Collapse Button */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className={cn(
              "hidden lg:flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted/40 cursor-pointer w-full transition-all"
            )}
          >
            {isCollapsed ? (
              <ChevronRight className="h-4.5 w-4.5 shrink-0" />
            ) : (
              <>
                <ChevronLeft className="h-4.5 w-4.5 shrink-0" />
                <span>Collapse Sidebar</span>
              </>
            )}
          </button>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-rose-500 hover:text-rose-400 hover:bg-rose-500/5 cursor-pointer w-full transition-all"
          >
            <LogOut className="h-4.5 w-4.5 shrink-0" />
            {!isCollapsed && <span>Log Out</span>}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar Container */}
      <aside
        className={cn(
          "hidden lg:block shrink-0 transition-all duration-300 z-30 h-screen",
          isCollapsed ? "w-[80px]" : "w-[260px]"
        )}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {isOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          {/* Backdrop Overlay */}
          <div
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300"
          />

          {/* Sidebar Drawer */}
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 220 }}
            className="relative flex flex-col w-[280px] max-w-[85vw] h-full"
          >
            {sidebarContent}
          </motion.div>
        </div>
      )}
    </>
  );
}
