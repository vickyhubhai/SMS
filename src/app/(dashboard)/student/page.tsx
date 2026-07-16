"use client";

import { motion, Variants } from "framer-motion";
import Link from "next/link";
import {
  CalendarCheck,
  UserX,
  FileSpreadsheet,
  Clock,
  MapPin,
  FileCheck2,
  AlertCircle,
  Plus,
  ArrowUpRight,
  Loader2,
} from "lucide-react";
import { useAuthStore } from "@/lib/store/auth-store";
import { useStudentStats } from "@/lib/hooks/use-dashboard-stats";
import { useTodaySchedule, useLeaveRequests } from "@/lib/hooks/use-data";

export default function StudentDashboard() {
  const user = useAuthStore((s) => s.user);
  const { data: studentData, isLoading: statsLoading } = useStudentStats(user?.id);
  const { data: todayClasses, isLoading: scheduleLoading } = useTodaySchedule({
    department: user?.department,
    academicYear: user?.academicYear,
  });
  const { data: leaveRequests, isLoading: leavesLoading } = useLeaveRequests({ studentId: user?.id });

  const stats = studentData?.stats;
  const subjectStats = studentData?.subjectAttendance || [];

  const loading = statsLoading;

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100 } },
  };

  const getThresholdColor = (pct: number) => {
    if (pct >= 85) return "#10b981";
    if (pct >= 75) return "#f59e0b";
    return "#ef4444";
  };

  const getSubjectColor = (pct: number) => {
    if (pct >= 85) return "#10b981";
    if (pct >= 75) return "#f59e0b";
    if (pct >= 65) return "#f97316";
    return "#ef4444";
  };

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground/50" />
      </div>
    );
  }

  const overallPct = stats?.overallPercentage ?? 0;
  const ringColor = getThresholdColor(overallPct);
  const subjects = subjectStats || [];
  const classList = todayClasses || [];
  const leaves = (leaveRequests || []).slice(0, 3);

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-8">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Student Dashboard</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Review your live attendance statistics, classes today, and leave applications.
          </p>
        </div>
        <Link
          href="/student/leave-requests"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold text-sm rounded-xl shadow-lg shadow-violet-500/25 cursor-pointer transition-all hover:scale-[1.01] active:scale-[0.99]"
        >
          <Plus className="h-4.5 w-4.5" />
          Request Leave
        </Link>
      </div>

      {/* Stats Cards */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          { label: "Overall Attendance", val: `${overallPct}%`, icon: CalendarCheck, desc: "Live from database", gradient: "var(--gradient-warm)" },
          { label: "Total Lectures", val: stats?.totalLectures ?? 0, icon: FileSpreadsheet, desc: "Lectures conducted", gradient: "var(--gradient-primary)" },
          { label: "Present Days", val: `${stats?.presentDays ?? 0} Lectures`, icon: FileCheck2, desc: "Lectures attended", gradient: "var(--gradient-success)" },
          { label: "Absent Days", val: `${stats?.absentDays ?? 0} Lectures`, icon: UserX, desc: "Lectures missed", gradient: "var(--gradient-danger)" },
        ].map((stat, idx) => (
          <div key={idx} className="glass-card p-6 relative overflow-hidden group select-none cursor-default">
            <div className="absolute inset-0 opacity-[0.03] group-hover:opacity-[0.07] transition-opacity duration-300 pointer-events-none" style={{ background: stat.gradient }} />
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-semibold text-muted-foreground tracking-wider uppercase">{stat.label}</p>
                <h3 className="text-2xl font-bold mt-2 tracking-tight">{stat.val}</h3>
              </div>
              <div className="p-3 rounded-xl bg-muted/60 text-foreground group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                <stat.icon className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4 flex items-center gap-1.5">
              <span className="text-[10px] text-muted-foreground font-medium">{stat.desc}</span>
            </div>
          </div>
        ))}
      </motion.div>

      {/* Subject Wise Grid & Overall Gauge */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Course Wise Attendance Progress */}
        <div className="glass-card p-6 lg:col-span-2 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-base tracking-tight">Subject-wise Analytics</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Detailed tracking by subject (live from database). Ineligibility limit is under 75%.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
            {statsLoading ? (
              <div className="col-span-full flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground/50" />
              </div>
            ) : subjectStats.length === 0 ? (
              <div className="col-span-full text-center py-8 text-sm text-muted-foreground italic">
                No subjects found for your department.
              </div>
            ) : (
              subjectStats.map((sub: any) => {
                const color = getSubjectColor(sub.attendancePercentage);
                return (
                  <div key={sub.subjectId} className="p-4 rounded-xl border border-border/10 flex flex-col justify-between hover:bg-muted/10 transition-colors">
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-[10px] font-semibold text-muted-foreground">{sub.subjectCode}</span>
                        {sub.attendancePercentage < 75 && (
                          <span className="flex items-center gap-1 text-[9px] font-bold text-rose-500 bg-rose-500/10 border border-rose-500/25 px-2 py-0.5 rounded-full">
                            <AlertCircle className="h-3 w-3" />
                            Low
                          </span>
                        )}
                      </div>
                      <h4 className="text-xs font-bold leading-snug line-clamp-1">{sub.subjectName}</h4>
                      <p className="text-[10px] text-muted-foreground mt-1">
                        Attended: <span className="font-semibold text-foreground">{sub.presentCount}</span> / {sub.totalClasses} classes
                      </p>
                    </div>
                    <div className="mt-4">
                      <div className="flex justify-between items-center text-[10px] font-semibold mb-1">
                        <span>Attendance Rate</span>
                        <span style={{ color }}>{sub.attendancePercentage}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-muted/60 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${sub.attendancePercentage}%`, backgroundColor: color }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Circular Progress Gauge */}
        <div className="glass-card p-6 flex flex-col justify-between items-center text-center">
          <div className="w-full text-left">
            <h3 className="font-bold text-base tracking-tight">Cumulative Attendance</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Live overall percentage gauge.</p>
          </div>

          <div className="relative flex items-center justify-center h-40 w-40 mt-4">
            <svg className="w-full h-full transform -rotate-90">
              <circle cx="80" cy="80" r="65" stroke="currentColor" strokeWidth="10" className="text-muted/20" fill="transparent" />
              <motion.circle
                cx="80"
                cy="80"
                r="65"
                stroke={ringColor}
                strokeWidth="10"
                fill="transparent"
                strokeDasharray="408"
                initial={{ strokeDashoffset: 408 }}
                animate={{ strokeDashoffset: 408 - (408 * overallPct) / 100 }}
                transition={{ duration: 1, ease: "easeOut" }}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute flex flex-col items-center select-none">
              <span className="text-3xl font-extrabold tracking-tight">{overallPct}%</span>
              <span className="text-[10px] text-muted-foreground font-semibold mt-1">TOTAL</span>
            </div>
          </div>

          <div className="text-xs text-muted-foreground mt-2 font-medium leading-relaxed">
            Target: maintain above 75%.
          </div>
        </div>
      </motion.div>

      {/* Timetable and Leave Requests */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Classes Scheduled Today */}
        <div className="glass-card p-6 lg:col-span-2 flex flex-col justify-between min-h-[300px]">
          <div>
            <h3 className="font-bold text-base tracking-tight">Lectures Today</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Live schedule for today from database.</p>
          </div>

          <div className="space-y-4 mt-6 overflow-y-auto max-h-[220px]">
            {scheduleLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground/50" />
              </div>
            ) : classList.length === 0 ? (
              <p className="text-sm text-muted-foreground italic text-center py-4">No classes scheduled today.</p>
            ) : (
              classList.map((item: any) => (
                <div key={item.id} className="flex items-center justify-between p-3.5 rounded-xl border border-border/10 hover:bg-muted/10 transition-colors">
                  <div className="min-w-0 flex-1 space-y-1">
                    <h4 className="text-xs font-bold truncate">{item.subjects?.name || "Subject"}</h4>
                    <div className="flex flex-wrap items-center gap-x-2 text-[10px] text-muted-foreground">
                      <span className="flex items-center gap-0.5">
                        <Clock className="h-3 w-3" />
                        {item.start_time} - {item.end_time}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-0.5">
                        <MapPin className="h-3 w-3" />
                        {item.room || "TBD"}
                      </span>
                      <span>•</span>
                      <span>{item.profiles?.name || "Instructor"}</span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-muted text-muted-foreground border border-border/20">
                    Upcoming
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Submitted Leave Requests */}
        <div className="glass-card p-6 flex flex-col justify-between min-h-[300px]">
          <div>
            <h3 className="font-bold text-base tracking-tight">Leave Requests</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Recent leave applications from database.</p>
          </div>

          <div className="space-y-4 mt-6 overflow-y-auto max-h-[160px] pr-1">
            {leavesLoading ? (
              <div className="flex justify-center py-4">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground/50" />
              </div>
            ) : leaves.length === 0 ? (
              <p className="text-sm text-muted-foreground italic text-center py-4">No leave requests found.</p>
            ) : (
              leaves.map((req: any) => (
                <div key={req.id} className="p-3 rounded-xl border border-border/10 space-y-1 hover:bg-muted/10 transition-colors text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold leading-tight capitalize">{req.type} Leave</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                        req.status === "approved"
                          ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500"
                          : req.status === "rejected"
                          ? "bg-rose-500/10 border-rose-500/20 text-rose-500"
                          : "bg-amber-500/10 border-amber-500/20 text-amber-500"
                      }`}
                    >
                      {req.status === "approved" ? "Approved" : req.status === "rejected" ? "Rejected" : "Pending"}
                    </span>
                  </div>
                  <p className="text-[10px] text-muted-foreground">
                    {req.from_date} to {req.to_date}
                  </p>
                  <p className="text-[10px] text-muted-foreground italic truncate">&ldquo;{req.reason}&rdquo;</p>
                </div>
              ))
            )}
          </div>

          <div className="mt-4 text-center">
            <Link
              href="/student/leave-requests"
              className="text-xs font-semibold text-violet-500 hover:text-violet-400 cursor-pointer inline-flex items-center gap-1"
            >
              View all requests
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
