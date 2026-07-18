"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Loader2, Calendar, FileText, CheckCircle2, XCircle, Clock } from "lucide-react";
import { useAuthStore } from "@/lib/store/auth-store";
import { useAttendanceRecords } from "@/lib/hooks/use-attendance";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";

export default function StudentAttendancePage() {
  const user = useAuthStore((s) => s.user);

  // Queries
  const { data: attendanceResponse, isLoading } = useAttendanceRecords({
    studentId: user?.id,
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "present":
        return <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />;
      case "absent":
        return <XCircle className="h-3.5 w-3.5 text-rose-500" />;
      case "late":
        return <Clock className="h-3.5 w-3.5 text-amber-500" />;
      default:
        return <FileText className="h-3.5 w-3.5 text-violet-500" />;
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "present":
        return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
      case "absent":
        return "bg-rose-500/10 text-rose-500 border-rose-500/20";
      case "late":
        return "bg-amber-500/10 text-amber-500 border-amber-500/20";
      default:
        return "bg-violet-500/10 text-violet-500 border-violet-500/20";
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground/50" />
      </div>
    );
  }

  const logs = (attendanceResponse as any)?.results || (Array.isArray(attendanceResponse) ? attendanceResponse : []) || [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Attendance History</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Review your detailed lecture attendance logs.
        </p>
      </div>

      <div className="glass-card p-6">
        <div className="flex items-center gap-2 mb-6">
          <Calendar className="h-5 w-5 text-violet-500" />
          <h2 className="font-bold text-lg">All Records</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border/20 text-muted-foreground font-semibold select-none">
                <th className="pb-3">Date</th>
                <th className="pb-3">Subject</th>
                <th className="pb-3">Code</th>
                <th className="pb-3">Status</th>
                <th className="pb-3">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/10 font-medium">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-muted-foreground italic">
                    No attendance records found.
                  </td>
                </tr>
              ) : (
                logs.map((row: any) => (
                  <tr key={row.id} className="hover:bg-muted/5 transition-colors">
                    <td className="py-4 font-mono font-semibold">
                      {format(new Date(row.date), "MMM dd, yyyy")}
                    </td>
                    <td className="py-4 text-foreground">{row.subjects?.name}</td>
                    <td className="py-4 text-muted-foreground font-mono">{row.subjects?.code}</td>
                    <td className="py-4">
                      <Badge
                        variant="secondary"
                        className={`inline-flex items-center gap-1 uppercase tracking-wider text-[9px] font-bold border rounded-full px-2.5 py-1 ${getStatusStyle(
                          row.status
                        )}`}
                      >
                        {getStatusIcon(row.status)}
                        {row.status}
                      </Badge>
                    </td>
                    <td className="py-4 text-muted-foreground italic text-[11px]">
                      {row.remarks || "—"}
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
