"use client";

import { useMemo, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  Loader2,
  ArrowLeft,
  Calendar,
  Clock,
  BookOpen,
  Users,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Save,
  X,
} from "lucide-react";
import Link from "next/link";
import { useAuthStore } from "@/lib/store/auth-store";
import { useAttendanceRecords, useUpdateSingleAttendance } from "@/lib/hooks/use-attendance";
import { AttendanceSummaryCard } from "@/components/attendance/AttendanceSummaryCard";
import { AttendanceStatusBadge } from "@/components/attendance/AttendanceStatusBadge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function AdminAttendanceSessionDetailPage() {
  const searchParams = useSearchParams();
  const user = useAuthStore((s) => s.user);
  const updateMutation = useUpdateSingleAttendance();

  const date = searchParams.get("date") || "";
  const slotId = searchParams.get("slotId") || "";
  const subjectName = searchParams.get("subjectName") || "";
  const subjectCode = searchParams.get("subjectCode") || "";
  const section = searchParams.get("section") || "";
  const batch = searchParams.get("batch") || "";
  const teacherName = searchParams.get("teacherName") || "";

  const { data: attendanceResponse, isLoading } = useAttendanceRecords({
    date,
    slotId,
  });

  const records = useMemo(() => {
    const all = (attendanceResponse as any)?.results || (Array.isArray(attendanceResponse) ? attendanceResponse : []) || [];
    return all.filter((r: any) => {
      return r.subjects?.name === subjectName || r.subjects?.code === subjectCode;
    });
  }, [attendanceResponse, subjectName, subjectCode]);

  const [localStatuses, setLocalStatuses] = useState<Record<string, string>>({});
  const [localRemarks, setLocalRemarks] = useState<Record<string, string>>({});

  const getDisplayStatus = useCallback(
    (rec: any) => localStatuses[rec.id] ?? rec.status,
    [localStatuses]
  );

  const getDisplayRemarks = useCallback(
    (rec: any) => localRemarks[rec.id] ?? rec.remarks ?? "",
    [localRemarks]
  );

  const handleStatusChange = (recordId: string, newStatus: string) => {
    setLocalStatuses((prev) => ({ ...prev, [recordId]: newStatus }));
  };

  const handleRemarksChange = (recordId: string, value: string) => {
    setLocalRemarks((prev) => ({ ...prev, [recordId]: value }));
  };

  const hasChanges = Object.keys(localStatuses).length > 0 || Object.keys(localRemarks).length > 0;

  const stats = useMemo(() => {
    const total = records.length;
    const present = records.filter((r: any) => getDisplayStatus(r) === "present").length;
    const absent = records.filter((r: any) => getDisplayStatus(r) === "absent").length;
    const late = records.filter((r: any) => getDisplayStatus(r) === "late").length;
    const percentage = total > 0 ? Math.round((present / total) * 100) : 0;
    return { total, present, absent, late, percentage };
  }, [records, localStatuses]);

  const handleSaveAll = async () => {
    const changedIds = Object.keys(localStatuses);
    if (changedIds.length === 0) return;

    let successCount = 0;
    let failCount = 0;

    for (const recordId of changedIds) {
      try {
        await updateMutation.mutateAsync({
          id: recordId,
          status: localStatuses[recordId],
          remarks: localRemarks[recordId] || undefined,
          updatedBy: user?.id,
        });
        successCount++;
      } catch {
        failCount++;
      }
    }

    setLocalStatuses({});
    setLocalRemarks({});

    if (failCount === 0) {
      toast.success(`${successCount} record(s) updated successfully!`);
    } else {
      toast.warning(`${successCount} updated, ${failCount} failed.`);
    }
  };

  const handleCancel = () => {
    setLocalStatuses({});
    setLocalRemarks({});
  };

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
      className="space-y-8 animate-fade-in pb-32"
    >
      <div className="flex items-center gap-4">
        <Link
          href="/admin/attendance-history"
          className="p-2 rounded-xl hover:bg-muted transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Attendance Detail</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            View and edit individual student attendance records.
          </p>
        </div>
      </div>

      <AttendanceSummaryCard
        subjectName={subjectName}
        subjectCode={subjectCode}
        section={section}
        batch={batch}
        date={date}
        slotId={slotId}
        teacherName={teacherName}
        studentCount={stats.total}
      />

      <div className="glass-card p-6">
        <div className="flex items-center gap-2 mb-6 border-b border-border/10 pb-4">
          <Users className="h-5 w-5 text-violet-500" />
          <h2 className="font-bold text-lg">Student List</h2>
          <span className="ml-auto text-xs text-muted-foreground font-medium">
            {stats.total} Students
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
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
              <AlertTriangle className="h-4 w-4 text-amber-500" />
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

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border/20 text-muted-foreground font-semibold select-none">
                <th className="pb-3">Roll Number</th>
                <th className="pb-3">Student Name</th>
                <th className="pb-3">Status</th>
                <th className="pb-3">Remarks</th>
                <th className="pb-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/10 font-medium">
              {records.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-muted-foreground italic">
                    No attendance records found for this session.
                  </td>
                </tr>
              ) : (
                records.map((rec: any) => {
                  const displayStatus = getDisplayStatus(rec);
                  const isChanged = localStatuses[rec.id] !== undefined;

                  return (
                    <tr
                      key={rec.id}
                      className={`hover:bg-muted/5 transition-colors ${
                        isChanged ? "bg-violet-500/5" : ""
                      }`}
                    >
                      <td className="py-3 font-mono font-semibold text-muted-foreground">
                        {rec.roll_number}
                      </td>
                      <td className="py-3 font-bold text-foreground">
                        {rec.profiles?.name || "Unknown"}
                      </td>
                      <td className="py-3">
                        <AttendanceStatusBadge status={displayStatus as any} />
                        {isChanged && (
                          <span className="ml-1.5 text-[9px] font-bold text-violet-500">
                            (modified)
                          </span>
                        )}
                      </td>
                      <td className="py-3">
                        <input
                          type="text"
                          placeholder="Add remark..."
                          value={getDisplayRemarks(rec)}
                          onChange={(e) => handleRemarksChange(rec.id, e.target.value)}
                          className="w-full max-w-[200px] px-2.5 py-1.5 rounded-lg border border-border/40 bg-background/50 outline-none text-[11px] focus:border-violet-500 transition-colors"
                        />
                      </td>
                      <td className="py-3 text-right">
                        <div className="inline-flex bg-background border border-border/20 rounded-xl p-1 gap-1">
                          {[
                            { value: "present", label: "Present", color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20" },
                            { value: "absent", label: "Absent", color: "text-rose-500 bg-rose-500/10 border-rose-500/20" },
                            { value: "late", label: "Late", color: "text-amber-500 bg-amber-500/10 border-amber-500/20" },
                          ].map((opt) => (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => handleStatusChange(rec.id, opt.value)}
                              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-all ${
                                displayStatus === opt.value
                                  ? opt.color
                                  : "text-muted-foreground hover:bg-muted"
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {hasChanges && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-0 left-0 right-0 z-50 border-t border-border/20 bg-background/95 backdrop-blur-xl shadow-2xl shadow-black/20"
        >
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-violet-500/10">
                <AlertTriangle className="h-4 w-4 text-violet-500" />
              </div>
              <div>
                <p className="text-sm font-bold text-foreground">
                  {Object.keys(localStatuses).length} record(s) modified
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Save changes to update attendance records
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                onClick={handleCancel}
                disabled={updateMutation.isPending}
                className="gap-2"
              >
                <X className="h-4 w-4" />
                Cancel
              </Button>
              <Button
                onClick={handleSaveAll}
                disabled={updateMutation.isPending}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold shadow-lg shadow-violet-500/25 cursor-pointer"
              >
                {updateMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Save Changes
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
