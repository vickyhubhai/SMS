"use client";

import { motion, Variants } from "framer-motion";
import Link from "next/link";
import {
  Users,
  AlertTriangle,
  ClipboardCheck,
  Calendar,
  Clock,
  Mail,
  ChevronRight,
  FileBarChart,
  UserCheck,
  Loader2,
} from "lucide-react";
import { useAuthStore } from "@/lib/store/auth-store";
import { useTeacherStats } from "@/lib/hooks/use-dashboard-stats";
import { useTodaySchedule } from "@/lib/hooks/use-data";

export default function TeacherDashboard() {
  const user = useAuthStore((s) => s.user);
  const { data: teacherData, isLoading: statsLoading } = useTeacherStats(user?.id);
  const { data: todayClasses, isLoading: scheduleLoading } = useTodaySchedule({ teacherId: user?.id });

  const stats = teacherData?.stats;
  const criticalStudents = teacherData?.criticalStudents || [];

  const loading = statsLoading || scheduleLoading;

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100 } },
  };

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground/50" />
      </div>
    );
  }

  const classList = todayClasses || [];
  const criticalList = criticalStudents || [];

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-8">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Faculty Dashboard</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Manage student attendance, review class reports, and organize class timetables.
          </p>
        </div>
        <Link
          href="/teacher/take-attendance"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold text-sm rounded-xl shadow-lg shadow-violet-500/25 cursor-pointer transition-all hover:scale-[1.01] active:scale-[0.99]"
        >
          <ClipboardCheck className="h-4.5 w-4.5" />
          Take Attendance Now
        </Link>
      </div>

      {/* Stats Cards */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          {
            label: "Lectures Today",
            val: `${classList.length} Lectures`,
            icon: Calendar,
            desc: "Today's schedule",
            gradient: "var(--gradient-secondary)",
          },
          {
            label: "Assigned Students",
            val: stats?.assignedStudents ?? 0,
            icon: Users,
            desc: `${stats?.department || "All"} department`,
            gradient: "var(--gradient-primary)",
          },
          {
            label: "Average Attendance",
            val: `${stats?.avgAttendance ?? 0}%`,
            icon: UserCheck,
            desc: "Based on marked records",
            gradient: "var(--gradient-success)",
          },
          {
            label: "Attendance Warnings",
            val: `${criticalList.length} Students`,
            icon: AlertTriangle,
            desc: "Attendance below 75%",
            gradient: "var(--gradient-danger)",
          },
        ].map((stat, idx) => (
          <div key={idx} className="glass-card p-6 relative overflow-hidden group select-none cursor-default">
            <div
              className="absolute inset-0 opacity-[0.03] group-hover:opacity-[0.07] transition-opacity duration-300 pointer-events-none"
              style={{ background: stat.gradient }}
            />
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

      {/* Today's Schedule */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-card p-6 lg:col-span-2 flex flex-col justify-between min-h-[350px]">
          <div>
            <h3 className="font-bold text-base tracking-tight">Schedule Today</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Your live lecture slots fetched from the database.
            </p>
          </div>

          <div className="space-y-4 mt-6 overflow-y-auto max-h-[280px] pr-1">
            {classList.length === 0 ? (
              <p className="text-sm text-muted-foreground italic text-center py-4">No classes scheduled today.</p>
            ) : (
              classList.map((lecture: any) => (
                <div
                  key={lecture.id}
                  className="flex items-center justify-between p-3.5 rounded-xl border border-border/10 hover:bg-muted/10 transition-colors"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <h4 className="text-xs font-bold truncate">{lecture.subjects?.name || "Unknown Subject"}</h4>
                    <div className="flex flex-wrap items-center gap-x-2 text-[10px] text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {lecture.start_time} - {lecture.end_time}
                      </span>
                      <span>•</span>
                      <span>{lecture.room || "TBD"}</span>
                    </div>
                  </div>
                  <Link
                    href="/teacher/take-attendance"
                    className="px-2.5 py-1 rounded-lg text-[9px] font-bold bg-violet-600 hover:bg-violet-500 text-white cursor-pointer transition-colors shadow-sm"
                  >
                    Mark
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Links */}
        <div className="glass-card p-6 flex flex-col justify-between min-h-[350px]">
          <div>
            <h3 className="font-bold text-base tracking-tight">Quick Access</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Navigate to key sections.</p>
          </div>
          <div className="space-y-3 mt-6">
            {[
              { label: "Take Attendance", href: "/teacher/take-attendance", icon: ClipboardCheck },
              { label: "Attendance History", href: "/teacher/attendance-history", icon: Calendar },
              { label: "Student Directory", href: "/teacher/students", icon: Users },
              { label: "Reports", href: "/teacher/reports", icon: FileBarChart },
            ].map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="flex items-center justify-between p-3 rounded-xl border border-border/10 hover:bg-muted/10 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <link.icon className="h-4 w-4 text-violet-500" />
                  <span className="text-xs font-bold">{link.label}</span>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
              </Link>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Critical Students Warning Panel */}
      <motion.div variants={itemVariants} className="glass-card p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-base tracking-tight text-rose-500 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Low Attendance Warnings (&lt; 75%)
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Students at risk of being ineligible for final exams (live from database).
            </p>
          </div>
        </div>

        <div className="mt-6 overflow-x-auto w-full">
          {statsLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground/50" />
            </div>
          ) : criticalList.length === 0 ? (
            <div className="text-center py-8 text-sm text-muted-foreground italic">
              No students currently below 75% attendance. Great!
            </div>
          ) : (
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-border/20 text-muted-foreground select-none font-semibold">
                  <th className="pb-2.5">Student Name</th>
                  <th className="pb-2.5">Roll Number</th>
                  <th className="pb-2.5">Department</th>
                  <th className="pb-2.5">Present / Total</th>
                  <th className="pb-2.5">Current Attendance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/10">
                {criticalList.map((student: any) => (
                  <tr key={student.id} className="hover:bg-muted/10 transition-colors">
                    <td className="py-3 font-semibold">{student.name}</td>
                    <td className="py-3 text-muted-foreground">{student.rollNumber}</td>
                    <td className="py-3 text-muted-foreground">{student.department}</td>
                    <td className="py-3 text-muted-foreground">
                      {student.presentCount} / {student.totalClasses}
                    </td>
                    <td className="py-3 font-bold text-rose-500">{student.attendancePercentage}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
