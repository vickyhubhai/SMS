"use client";

import { BookOpen, Users, Calendar, Clock, User, Hash } from "lucide-react";
import { formatAttendanceDate, getSlotDisplay } from "@/lib/attendance/utils";

interface AttendanceSummaryCardProps {
  subjectName: string;
  subjectCode: string;
  section?: string;
  batch?: string;
  date: string;
  slotId: string;
  teacherName: string;
  studentCount?: number;
}

export function AttendanceSummaryCard({
  subjectName,
  subjectCode,
  section,
  batch,
  date,
  slotId,
  teacherName,
  studentCount,
}: AttendanceSummaryCardProps) {
  const items = [
    { icon: BookOpen, label: "Subject", value: `${subjectName} (${subjectCode})` },
    { icon: Users, label: "Section", value: section || "N/A" },
    ...(batch ? [{ icon: Hash, label: "Batch", value: batch }] : []),
    { icon: Calendar, label: "Date", value: formatAttendanceDate(date) },
    { icon: Clock, label: "Time", value: getSlotDisplay(slotId) },
    { icon: User, label: "Teacher", value: teacherName },
    ...(studentCount !== undefined
      ? [{ icon: Users, label: "Students", value: String(studentCount) }]
      : []),
  ];

  return (
    <div className="glass-card p-5 rounded-2xl">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item) => (
          <div key={item.label} className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-violet-500/10 shrink-0">
              <item.icon className="h-4 w-4 text-violet-500" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                {item.label}
              </p>
              <p className="text-sm font-semibold text-foreground truncate mt-0.5">
                {item.value}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
