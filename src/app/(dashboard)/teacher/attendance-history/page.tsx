"use client";

import { motion } from "framer-motion";
import { Loader2, History, CheckCircle2, XCircle, Clock } from "lucide-react";
import { format } from "date-fns";
import { useAuthStore } from "@/lib/store/auth-store";
import { useAttendanceRecords } from "@/lib/hooks/use-attendance";

export default function AttendanceHistoryPage() {
  const user = useAuthStore((s) => s.user);

  // Queries
  const { data: history, isLoading } = useAttendanceRecords({
    markedBy: user?.id,
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "present":
        return <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />;
      case "absent":
        return <XCircle className="h-3.5 w-3.5 text-rose-500" />;
      default:
        return <Clock className="h-3.5 w-3.5 text-amber-500" />;
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "present":
        return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
      case "absent":
        return "bg-rose-500/10 text-rose-500 border-rose-500/20";
      default:
        return "bg-amber-500/10 text-amber-500 border-amber-500/20";
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground/50" />
      </div>
    );
  }

  const logs = history || [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Attendance History</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Logs of all attendance registers marked by you.
        </p>
      </div>

      <div className="glass-card p-6">
        <div className="flex items-center gap-2 mb-6 border-b border-border/10 pb-4">
          <History className="h-5 w-5 text-violet-500" />
          <h2 className="font-bold text-lg">Recent Logs</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border/20 text-muted-foreground font-semibold select-none">
                <th className="pb-3">Date</th>
                <th className="pb-3">Student Name</th>
                <th className="pb-3">Subject</th>
                <th className="pb-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/10 font-medium">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-muted-foreground italic">
                    No attendance logs found.
                  </td>
                </tr>
              ) : (
                logs.map((row: any) => (
                  <tr key={row.id} className="hover:bg-muted/5 transition-colors">
                    <td className="py-4 font-mono">
                      {format(new Date(row.date), "MMM dd, yyyy")}
                    </td>
                    <td className="py-4 font-bold text-foreground">
                      {row.profiles?.name || "Unknown Student"}
                    </td>
                    <td className="py-4 text-muted-foreground">
                      {row.subjects?.name} ({row.subjects?.code})
                    </td>
                    <td className="py-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[9px] font-bold border uppercase tracking-wider ${getStatusStyle(row.status)}`}>
                        {getStatusIcon(row.status)}
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
