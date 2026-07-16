"use client";

import { motion, Variants } from "framer-motion";
import { cn } from "@/lib/utils";
import Link from "next/link";
import {
  Users,
  GraduationCap,
  Building2,
  Activity,
  UserPlus,
  PlusCircle,
  FileDown,
  History,
  ShieldCheck,
  TrendingUp,
  Loader2,
  BookOpen,
  FileText,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { useAdminStats } from "@/lib/hooks/use-dashboard-stats";
import { useActivityLogs } from "@/lib/hooks/use-data";

export default function AdminDashboard() {
  const { data: adminData, isLoading: statsLoading } = useAdminStats();
  const { data: logs, isLoading: logsLoading } = useActivityLogs(5);

  const stats = adminData?.stats;
  const weeklyData = adminData?.weeklyAttendance || [];
  const deptData = adminData?.departmentEnrollment || [];

  const loading = statsLoading;

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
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

  const statCards = [
    {
      label: "Total Students",
      val: stats?.totalStudents ?? 0,
      icon: GraduationCap,
      trend: "Live from DB",
      gradient: "var(--gradient-primary)",
    },
    {
      label: "Total Teachers",
      val: stats?.totalTeachers ?? 0,
      icon: Users,
      trend: "Live from DB",
      gradient: "var(--gradient-secondary)",
    },
    {
      label: "Departments",
      val: stats?.totalDepartments ?? 0,
      icon: Building2,
      desc: "Active branches",
      gradient: "var(--gradient-accent)",
    },
    {
      label: "Today's Attendance",
      val: `${stats?.todayAttendanceRate ?? 0}%`,
      icon: Activity,
      trend: `${stats?.todayPresentCount ?? 0}/${stats?.todayAttendanceTotal ?? 0} present`,
      gradient: "var(--gradient-success)",
    },
  ];

  const chartData = weeklyData || [];
  const pieData = deptData && deptData.length > 0 ? deptData : [{ name: "No Data", value: 1, color: "#cbd5e1" }];
  const logsList = logs || [];

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-8">
      {/* Welcome Title */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Admin Console</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          System health, analytics overview, and administrative configurations.
        </p>
      </div>

      {/* Stats Cards Grid */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((stat, idx) => (
          <div key={idx} className="glass-card p-6 relative overflow-hidden group select-none cursor-default">
            <div
              className="absolute inset-0 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity duration-300 pointer-events-none"
              style={{ background: stat.gradient }}
            />
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-semibold text-muted-foreground tracking-wider uppercase">{stat.label}</p>
                <h3 className="text-3xl font-bold mt-2 tracking-tight">{stat.val}</h3>
              </div>
              <div className="p-3 rounded-xl bg-muted/60 text-foreground group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                <stat.icon className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4 flex items-center gap-1.5">
              <TrendingUp className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
              <span className="text-[10px] text-muted-foreground font-medium">{stat.trend || stat.desc}</span>
            </div>
          </div>
        ))}
      </motion.div>

      {/* Charts Section */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Attendance Area Chart */}
        <div className="glass-card p-6 lg:col-span-2 flex flex-col justify-between min-h-[350px]">
          <div>
            <h3 className="font-bold text-base tracking-tight">Weekly Attendance Analysis</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Live daily attendance percentages from database (past 7 days).
            </p>
          </div>
          <div className="h-60 mt-6 w-full">
            {chartData.length > 0 && chartData.some((d: any) => d.total > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ left: -20, right: 10, top: 10 }}>
                  <defs>
                    <linearGradient id="attendanceGrad" x1="0" y1="0" x2="0" y2="1">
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
                    fill="url(#attendanceGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-muted-foreground italic">
                No attendance data for the past 7 days.
              </div>
            )}
          </div>
        </div>

        {/* Department Breakdown Pie Chart */}
        <div className="glass-card p-6 flex flex-col justify-between min-h-[350px]">
          <div>
            <h3 className="font-bold text-base tracking-tight">Department Enrollment</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Student distributions by academic stream.</p>
          </div>
          <div className="h-48 mt-4 flex items-center justify-center w-full">
            {statsLoading ? (
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground/50" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                    {pieData.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "12px",
                      fontSize: "11px",
                    }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    height={36}
                    iconType="circle"
                    iconSize={8}
                    formatter={(value) => <span className="text-xs font-semibold text-muted-foreground">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </motion.div>

      {/* Quick Actions & Recent Activities */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="glass-card p-6 flex flex-col gap-4">
          <div>
            <h3 className="font-bold text-base tracking-tight">Quick Operations</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Administrative hotlinks and tasks.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
            {[
              { label: "Add Student", icon: UserPlus, desc: "Enroll new student", color: "text-violet-500 bg-violet-500/10 hover:bg-violet-500/15", href: "/admin/students" },
              { label: "Add Teacher", icon: PlusCircle, desc: "Recruit faculty member", color: "text-blue-500 bg-blue-500/10 hover:bg-blue-500/15", href: "/admin/teachers" },
              { label: "View Reports", icon: FileDown, desc: "Attendance reports", color: "text-emerald-500 bg-emerald-500/10 hover:bg-emerald-500/15", href: "/admin/reports" },
              { label: "Manage Access", icon: ShieldCheck, desc: "Users & roles", color: "text-amber-500 bg-amber-500/10 hover:bg-amber-500/15", href: "/admin/users" },
            ].map((action, idx) => (
              <Link
                key={idx}
                href={action.href}
                className={cn(
                  "flex flex-col items-start p-4 rounded-xl border border-border/10 cursor-pointer transition-all hover:scale-[1.02] text-left",
                  action.color
                )}
              >
                <action.icon className="h-5 w-5 mb-2 shrink-0" />
                <span className="text-xs font-bold leading-tight">{action.label}</span>
                <span className="text-[9px] text-muted-foreground font-medium mt-1 leading-none">{action.desc}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Audit Logs */}
        <div className="glass-card p-6 lg:col-span-2 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-base tracking-tight">Recent Activity Stream</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Audit log of changes and transactions across SVICA (Live from Database).
            </p>
          </div>

          <div className="mt-4 overflow-x-auto w-full">
            {logsLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground/50" />
              </div>
            ) : (
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-border/20 text-muted-foreground select-none font-semibold">
                    <th className="pb-2.5">User</th>
                    <th className="pb-2.5">Action</th>
                    <th className="pb-2.5">Details</th>
                    <th className="pb-2.5 text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/10">
                  {logsList.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-4 text-center text-muted-foreground italic">
                        No recent logs found.
                      </td>
                    </tr>
                  ) : (
                    logsList.map((log: any) => (
                      <tr key={log.id} className="hover:bg-muted/10 transition-colors">
                        <td className="py-3 font-semibold">{log.user_name || "System"}</td>
                        <td className="py-3">
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-muted text-foreground border border-border/20">
                            {log.action}
                          </span>
                        </td>
                        <td className="py-3 text-muted-foreground truncate max-w-[180px]">{log.details}</td>
                        <td className="py-3 text-right text-muted-foreground font-medium">
                          {new Date(log.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </div>

          <div className="mt-4 text-right">
            <Link
              href="/admin/logs"
              className="text-xs font-semibold text-violet-500 hover:text-violet-400 cursor-pointer inline-flex items-center gap-1"
            >
              <History className="h-3.5 w-3.5" />
              View full audit history
            </Link>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
