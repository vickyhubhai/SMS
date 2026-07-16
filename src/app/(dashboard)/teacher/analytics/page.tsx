"use client";

import { motion } from "framer-motion";
import { Loader2, TrendingUp, Users, AlertTriangle } from "lucide-react";
import { useAuthStore } from "@/lib/store/auth-store";
import { useTeacherStats } from "@/lib/hooks/use-dashboard-stats";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function TeacherAnalyticsPage() {
  const user = useAuthStore((s) => s.user);
  const { data: teacherData, isLoading: statsLoading } = useTeacherStats(user?.id);

  const stats = teacherData?.stats;
  const criticalStudents = teacherData?.criticalStudents || [];

  const loading = statsLoading;

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground/50" />
      </div>
    );
  }

  // Preprocess stats for chart
  const chartData = [
    { name: "Average Attendance", rate: stats?.avgAttendance ?? 0 },
    { name: "Target threshold", rate: 75 },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Class Analytics</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Detailed metrics, graphs, and warnings regarding class attendance rates.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Statistics Cards */}
        <div className="glass-card p-6 space-y-4 h-fit">
          <h3 className="font-bold text-base tracking-tight flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-violet-500" /> Faculty Briefing
          </h3>
          <div className="space-y-3.5 text-xs">
            <div className="p-3.5 rounded-xl border border-border/10">
              <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Average Attendance Rate</span>
              <h4 className="text-xl font-extrabold mt-1">{stats?.avgAttendance ?? 0}%</h4>
            </div>
            <div className="p-3.5 rounded-xl border border-border/10">
              <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Critical Student Warnings</span>
              <h4 className="text-xl font-extrabold mt-1 text-rose-500">{criticalStudents?.length || 0} Students</h4>
            </div>
          </div>
        </div>

        {/* Attendance Rates Chart */}
        <div className="glass-card p-6 lg:col-span-2 flex flex-col justify-between min-h-[350px]">
          <div>
            <h3 className="font-bold text-base tracking-tight flex items-center gap-2">
              <BarChart className="h-5 w-5 text-violet-500" /> Attendance Benchmark Analysis
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">Average class ratings versus target criteria.</p>
          </div>
          <div className="h-64 mt-6">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ left: -20, right: 10, top: 10 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
                <XAxis dataKey="name" fontSize={11} stroke="var(--muted-foreground)" opacity={0.5} />
                <YAxis fontSize={11} stroke="var(--muted-foreground)" domain={[0, 100]} opacity={0.5} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "12px",
                    fontSize: "11px",
                  }}
                />
                <Bar dataKey="rate" name="Attendance Rate (%)" fill="#7c3aed" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
