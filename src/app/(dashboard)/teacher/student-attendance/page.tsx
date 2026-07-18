"use client";

import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Loader2, ArrowLeft, Calendar, User, CheckCircle2, XCircle, Clock, Inbox } from "lucide-react";
import Link from "next/link";
import { useAuthStore } from "@/lib/store/auth-store";
import { useAttendanceRecords } from "@/lib/hooks/use-attendance";
import { AttendanceStatusBadge } from "@/components/attendance/AttendanceStatusBadge";
import { formatAttendanceDate } from "@/lib/attendance/utils";

export default function TeacherStudentAttendancePage() {
  const searchParams = useSearchParams();
  const user = useAuthStore((s) => s.user);

  const studentId = searchParams.get("studentId") || "";
  const studentName = searchParams.get("studentName") || "";

  const { data: attendanceResponse, isLoading } = useAttendanceRecords({
    studentId,
    markedBy: user?.id,
  });

  const records = useMemo(() => {
    return (attendanceResponse as any)?.results || (Array.isArray(attendanceResponse) ? attendanceResponse : []) || [];
  }, [attendanceResponse]);

  const stats = useMemo(() => {
    const total = records.length;
    const present = records.filter((r: any) => r.status === "present").length;
    const absent = records.filter((r: any) => r.status === "absent").length;
    const late = records.filter((r: any) => r.status === "late").length;
    const percentage = total > 0 ? Math.round((present / total) * 100) : 0;
    return { total, present, absent, late, percentage };
  }, [records]);

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground/50" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 animate-fade-in"
    >
      <div className="flex items-center gap-4">
        <Link
          href="/teacher/students"
          className="p-2 rounded-xl hover:bg-muted transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Student Attendance</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Attendance records for <span className="font-bold text-foreground">{studentName}</span>
          </p>
        </div>
      </div>

      <div className="glass-card p-5">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-violet-500/10">
            <User className="h-4 w-4 text-violet-500" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Student</p>
            <p className="text-sm font-semibold">{studentName}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/10">
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              <span className="text-[10px] font-bold text-muted-foreground uppercase">Present</span>
            </div>
            <p className="text-2xl font-extrabold text-emerald-500">{stats.present}</p>
          </div>
          <div className="p-3 rounded-xl bg-rose-500/5 border border-rose-500/10">
            <div className="flex items-center gap-2 mb-1">
              <XCircle className="h-4 w-4 text-rose-500" />
              <span className="text-[10px] font-bold text-muted-foreground uppercase">Absent</span>
            </div>
            <p className="text-2xl font-extrabold text-rose-500">{stats.absent}</p>
          </div>
          <div className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/10">
            <div className="flex items-center gap-2 mb-1">
              <Clock className="h-4 w-4 text-amber-500" />
              <span className="text-[10px] font-bold text-muted-foreground uppercase">Late</span>
            </div>
            <p className="text-2xl font-extrabold text-amber-500">{stats.late}</p>
          </div>
          <div className="p-3 rounded-xl bg-violet-500/5 border border-violet-500/10">
            <div className="flex items-center gap-2 mb-1">
              <Calendar className="h-4 w-4 text-violet-500" />
              <span className="text-[10px] font-bold text-muted-foreground uppercase">Rate</span>
            </div>
            <p className="text-2xl font-extrabold text-violet-500">{stats.percentage}%</p>
          </div>
        </div>
      </div>

      <div className="glass-card p-6">
        <div className="flex items-center gap-2 mb-6 border-b border-border/10 pb-4">
          <Calendar className="h-5 w-5 text-violet-500" />
          <h2 className="font-bold text-lg">Attendance Records</h2>
          <span className="ml-auto text-xs text-muted-foreground font-medium">
            {stats.total} records
          </span>
        </div>

        {records.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-border/20 text-muted-foreground font-semibold select-none">
                  <th className="pb-3">Date</th>
                  <th className="pb-3">Day</th>
                  <th className="pb-3">Subject</th>
                  <th className="pb-3">Slot</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/10 font-medium">
                {records.map((rec: any) => (
                  <tr key={rec.id} className="hover:bg-muted/5 transition-colors">
                    <td className="py-3 font-mono font-semibold">{formatAttendanceDate(rec.date)}</td>
                    <td className="py-3 text-muted-foreground">{rec.day_name}</td>
                    <td className="py-3 text-foreground">{rec.subjects?.name} <span className="text-muted-foreground">({rec.subjects?.code})</span></td>
                    <td className="py-3 text-muted-foreground text-[11px]">{rec.slot_start} - {rec.slot_end}</td>
                    <td className="py-3"><AttendanceStatusBadge status={rec.status} /></td>
                    <td className="py-3 text-muted-foreground italic text-[11px]">{rec.remarks || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
            <div className="p-4 rounded-2xl bg-muted/20 mb-4">
              <Inbox className="h-10 w-10 text-muted-foreground/50" />
            </div>
            <p className="text-sm font-semibold">No attendance records found</p>
            <p className="text-xs mt-1">This student has no attendance records marked by you.</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
