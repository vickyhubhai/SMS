"use client";

import { CheckCircle2, XCircle, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface AttendanceStatusBadgeProps {
  status: "present" | "absent" | "late";
  size?: "sm" | "md";
}

const STATUS_CONFIG = {
  present: {
    icon: CheckCircle2,
    label: "Present",
    className: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
  },
  absent: {
    icon: XCircle,
    label: "Absent",
    className: "text-rose-500 bg-rose-500/10 border-rose-500/20",
  },
  late: {
    icon: Clock,
    label: "Late",
    className: "text-amber-500 bg-amber-500/10 border-amber-500/20",
  },
};

export function AttendanceStatusBadge({ status, size = "sm" }: AttendanceStatusBadgeProps) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.present;
  const Icon = config.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full font-bold border uppercase tracking-wider",
        config.className,
        size === "sm" ? "px-2 py-0.5 text-[9px]" : "px-2.5 py-1 text-[10px]"
      )}
    >
      <Icon className={cn(size === "sm" ? "h-3 w-3" : "h-3.5 w-3.5")} />
      {config.label}
    </span>
  );
}
