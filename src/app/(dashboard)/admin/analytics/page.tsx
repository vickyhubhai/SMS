"use client";

import { motion } from "framer-motion";
import {
  Loader2,
  TrendingUp,
  Award,
  Users,
  Building2,
  PieChart as PieIcon,
  BarChart4,
} from "lucide-react";
import { useAdminStats } from "@/lib/hooks/use-dashboard-stats";
import { useSubjects } from "@/lib/hooks/use-attendance";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
  Cell,
} from "recharts";

export default function AdminAnalyticsPage() {
  const { data: adminData, isLoading: statsLoading } = useAdminStats();
  const { data: subjects } = useSubjects();

  const stats = adminData?.stats;
  const weeklyData = adminData?.weeklyAttendance || [];
  const deptData = adminData?.departmentEnrollment || [];

  const loading = statsLoading;

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground/50" />
      </div>
    );
  }

  // Preprocess subjects credits distribution
  const subjectDistribution = subjects?.reduce((acc: any[], sub) => {
    const existing = acc.find((item) => item.name === sub.department);
    if (existing) {
      existing.count += 1;
      existing.credits += sub.credits;
    } else {
      acc.push({ name: sub.department, count: 1, credits: sub.credits });
    }
    return acc;
  }, []) || [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">System Performance & Analytics</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Comprehensive visual analytics, trends, and statistics across SVICA.
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          { label: "Today's Attendance Rate", val: `${stats?.todayAttendanceRate ?? 0}%`, icon: TrendingUp, color: "text-emerald-500" },
          { label: "Total Active Subjects", val: stats?.totalSubjects ?? 0, icon: Award, color: "text-violet-500" },
          { label: "Assigned Faculty Count", val: stats?.totalTeachers ?? 0, icon: Users, color: "text-blue-500" },
          { label: "Academic Departments", val: stats?.totalDepartments ?? 0, icon: Building2, color: "text-amber-500" },
        ].map((stat, idx) => (
          <div key={idx} className="glass-card p-6 flex justify-between items-center select-none">
            <div>
              <p className="text-[10px] font-bold text-muted-foreground tracking-wider uppercase">{stat.label}</p>
              <h3 className="text-2xl font-bold mt-2 tracking-tight">{stat.val}</h3>
            </div>
            <div className={`p-3.5 rounded-xl bg-muted/50 ${stat.color}`}>
              <stat.icon className="h-5 w-5" />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Attendance Area Chart */}
        <div className="glass-card p-6 flex flex-col justify-between min-h-[350px]">
          <div>
            <h3 className="font-bold text-base tracking-tight flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-violet-500" /> Attendance Trends (Weekly)
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">Historical daily attendance analysis.</p>
          </div>
          <div className="h-64 mt-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyData || []} margin={{ left: -20, right: 10, top: 10 }}>
                <defs>
                  <linearGradient id="attendanceGrad2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#7c3aed" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
                <XAxis dataKey="day" fontSize={11} stroke="var(--muted-foreground)" opacity={0.5} />
                <YAxis fontSize={11} stroke="var(--muted-foreground)" domain={[0, 100]} opacity={0.5} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "12px",
                    fontSize: "11px",
                  }}
                  formatter={(value: any) => [`${value}%`, "Attendance"]}
                />
                <Area
                  type="monotone"
                  dataKey="attendance"
                  stroke="#7c3aed"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#attendanceGrad2)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Department Subject & Credits Distribution */}
        <div className="glass-card p-6 flex flex-col justify-between min-h-[350px]">
          <div>
            <h3 className="font-bold text-base tracking-tight flex items-center gap-2">
              <BarChart4 className="h-5 w-5 text-blue-500" /> Department Courses & Credits
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">Module load distribution by department.</p>
          </div>
          <div className="h-64 mt-6">
            {subjectDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={subjectDistribution} margin={{ left: -20, right: 10, top: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
                  <XAxis dataKey="name" fontSize={11} stroke="var(--muted-foreground)" opacity={0.5} />
                  <YAxis fontSize={11} stroke="var(--muted-foreground)" opacity={0.5} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "12px",
                      fontSize: "11px",
                    }}
                  />
                  <Legend verticalAlign="top" height={36} iconType="circle" iconSize={8} />
                  <Bar dataKey="count" name="Courses" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="credits" name="Total Credits" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-muted-foreground italic">
                No active subjects found.
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
