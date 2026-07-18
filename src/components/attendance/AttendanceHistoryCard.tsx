"use client";

import { motion } from "framer-motion";
import { Calendar, Clock, BookOpen, Users, User, CheckCircle2, XCircle, AlertTriangle, ArrowRight } from "lucide-react";
import { formatAttendanceDate, getSlotDisplay } from "@/lib/attendance/utils";
import Link from "next/link";

interface AttendanceHistoryCardProps {
  session: {
    date: string;
    day_name: string;
    slot_id: string;
    slot_start: string;
    slot_end: string;
    subject_name: string;
    subject_code: string;
    section?: string;
    batch?: string;
    teacher_name: string;
    total_students: number;
    present_count: number;
    absent_count: number;
    late_count: number;
    attendance_percentage: number;
    record_ids: string[];
  };
  index: number;
  adminMode?: boolean;
}

export function AttendanceHistoryCard({ session, index, adminMode }: AttendanceHistoryCardProps) {
  const attendanceColor =
    session.attendance_percentage >= 85
      ? "text-emerald-500"
      : session.attendance_percentage >= 65
      ? "text-amber-500"
      : "text-rose-500";

  const attendanceBg =
    session.attendance_percentage >= 85
      ? "bg-emerald-500/10"
      : session.attendance_percentage >= 65
      ? "bg-amber-500/10"
      : "bg-rose-500/10";

  const detailBase = adminMode ? "/admin/attendance-history" : "/teacher/attendance-history";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      className="glass-card rounded-2xl p-5 hover:shadow-xl hover:shadow-violet-500/5 transition-all duration-300 group"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 text-violet-500" />
            <span className="text-sm font-bold text-foreground">
              {formatAttendanceDate(session.date)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-xs text-muted-foreground font-medium">
              {getSlotDisplay(session.slot_id)}
            </span>
          </div>
        </div>

        <div className={`px-3 py-1.5 rounded-xl ${attendanceBg}`}>
          <span className={`text-lg font-extrabold ${attendanceColor}`}>
            {session.attendance_percentage}%
          </span>
        </div>
      </div>

      <div className="mb-3">
        <h3 className="text-base font-bold text-foreground">{session.subject_name}</h3>
        <p className="text-xs text-muted-foreground font-medium mt-0.5">
          {session.subject_code}
          {session.section && ` • ${session.section}`}
          {session.batch && ` • ${session.batch}`}
        </p>
      </div>

      {adminMode && session.teacher_name && (
        <div className="flex items-center gap-2 mb-3">
          <User className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="text-xs text-muted-foreground font-medium">{session.teacher_name}</span>
        </div>
      )}

      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="flex items-center gap-1.5 p-2 rounded-lg bg-emerald-500/5">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
          <div>
            <p className="text-[10px] text-muted-foreground font-semibold">Present</p>
            <p className="text-sm font-bold text-emerald-500">{session.present_count}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 p-2 rounded-lg bg-rose-500/5">
          <XCircle className="h-3.5 w-3.5 text-rose-500" />
          <div>
            <p className="text-[10px] text-muted-foreground font-semibold">Absent</p>
            <p className="text-sm font-bold text-rose-500">{session.absent_count}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 p-2 rounded-lg bg-amber-500/5">
          <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
          <div>
            <p className="text-[10px] text-muted-foreground font-semibold">Late</p>
            <p className="text-sm font-bold text-amber-500">{session.late_count}</p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-border/10">
        <div className="flex items-center gap-2">
          <Users className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="text-xs text-muted-foreground font-medium">
            {session.total_students} Students
          </span>
        </div>

        <Link
          href={`${detailBase}/session?date=${session.date}&slotId=${session.slot_id}&slotStart=${session.slot_start}&slotEnd=${session.slot_end}&subjectName=${encodeURIComponent(session.subject_name)}&subjectCode=${encodeURIComponent(session.subject_code)}&section=${session.section || ""}&batch=${session.batch || ""}&teacherName=${encodeURIComponent(session.teacher_name)}`}
          className="inline-flex items-center gap-1 text-xs font-bold text-violet-500 hover:text-violet-400 transition-colors group/link"
        >
          Manage
          <ArrowRight className="h-3.5 w-3.5 group-hover/link:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </motion.div>
  );
}
