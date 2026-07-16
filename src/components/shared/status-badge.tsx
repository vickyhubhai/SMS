"use client";

import { cn } from "@/lib/utils";
import type { AttendanceStatus } from "@/types";

interface StatusBadgeProps {
  status: AttendanceStatus | "active" | "inactive" | "pending" | "approved" | "rejected";
  className?: string;
  size?: "sm" | "md";
}

const statusConfig: Record<string, { label: string; classes: string }> = {
  present: {
    label: "Present",
    classes: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  },
  absent: {
    label: "Absent",
    classes: "bg-red-500/10 text-red-500 border-red-500/20",
  },
  late: {
    label: "Late",
    classes: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  },
  medical_leave: {
    label: "Medical Leave",
    classes: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  },
  official_leave: {
    label: "Official Leave",
    classes: "bg-violet-500/10 text-violet-500 border-violet-500/20",
  },
  half_day: {
    label: "Half Day",
    classes: "bg-cyan-500/10 text-cyan-500 border-cyan-500/20",
  },
  active: {
    label: "Active",
    classes: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  },
  inactive: {
    label: "Inactive",
    classes: "bg-zinc-500/10 text-zinc-500 border-zinc-500/20",
  },
  pending: {
    label: "Pending",
    classes: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  },
  approved: {
    label: "Approved",
    classes: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  },
  rejected: {
    label: "Rejected",
    classes: "bg-red-500/10 text-red-500 border-red-500/20",
  },
};

export function StatusBadge({ status, className, size = "md" }: StatusBadgeProps) {
  const config = statusConfig[status] || {
    label: status,
    classes: "bg-zinc-500/10 text-zinc-500 border-zinc-500/20",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-medium",
        size === "sm" ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-xs",
        config.classes,
        className
      )}
    >
      <span
        className={cn(
          "rounded-full",
          size === "sm" ? "h-1.5 w-1.5" : "h-2 w-2",
          status === "present" || status === "active" || status === "approved"
            ? "bg-emerald-500"
            : status === "absent" || status === "rejected" || status === "inactive"
            ? "bg-red-500"
            : status === "late" || status === "pending"
            ? "bg-amber-500"
            : "bg-blue-500"
        )}
      />
      {config.label}
    </span>
  );
}
