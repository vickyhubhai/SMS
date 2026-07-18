"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Loader2, History, CalendarDays, Inbox } from "lucide-react";
import { useAuthStore } from "@/lib/store/auth-store";
import { useAttendanceHistory, useSubjects } from "@/lib/hooks/use-attendance";
import { AttendanceFilterBar } from "@/components/attendance/AttendanceFilterBar";
import { AttendanceHistoryCard } from "@/components/attendance/AttendanceHistoryCard";

export default function AttendanceHistoryPage() {
  const user = useAuthStore((s) => s.user);

  const [filters, setFilters] = useState({
    search: "",
    datePreset: "this-week",
    subjectId: "ALL",
    section: "ALL",
    batch: "ALL",
    slotId: "ALL",
    sort: "newest",
  });

  const { data: subjects } = useSubjects({ teacherId: user?.id });

  const { data: historyData, isLoading } = useAttendanceHistory({
    teacherId: user?.id,
    subjectId: filters.subjectId !== "ALL" ? filters.subjectId : undefined,
    slotId: filters.slotId !== "ALL" ? filters.slotId : undefined,
    datePreset: filters.datePreset,
    search: filters.search || undefined,
    sort: filters.sort,
    section: filters.section !== "ALL" ? filters.section : undefined,
    batch: filters.batch !== "ALL" ? filters.batch : undefined,
  });

  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleReset = () => {
    setFilters({
      search: "",
      datePreset: "this-week",
      subjectId: "ALL",
      section: "ALL",
      batch: "ALL",
      slotId: "ALL",
      sort: "newest",
    });
  };

  const subjectOptions = useMemo(
    () =>
      (subjects || []).map((s: any) => ({
        value: s.id,
        label: `${s.code} — ${s.name}`,
      })),
    [subjects]
  );

  const sessions = historyData?.results || [];

  const totalPresent = sessions.reduce((sum: number, s: any) => sum + s.present_count, 0);
  const totalAbsent = sessions.reduce((sum: number, s: any) => sum + s.absent_count, 0);
  const totalStudents = sessions.reduce((sum: number, s: any) => sum + s.total_students, 0);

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
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Attendance History</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          View all attendance sessions you have recorded.
        </p>
      </div>

      <div className="glass-card p-6">
        <div className="flex items-center gap-2 mb-6 border-b border-border/10 pb-4">
          <History className="h-5 w-5 text-violet-500" />
          <h2 className="font-bold text-lg">Attendance Sessions</h2>
          {sessions.length > 0 && (
            <span className="ml-auto text-xs text-muted-foreground font-medium">
              {sessions.length} sessions • {totalStudents} total students
            </span>
          )}
        </div>

        <AttendanceFilterBar
          subjects={subjectOptions}
          sections={[]}
          batches={[]}
          filters={filters}
          onFilterChange={handleFilterChange}
          onReset={handleReset}
        />

        <div className="mt-6">
          {sessions.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {sessions.map((session: any, index: number) => (
                <AttendanceHistoryCard
                  key={`${session.date}-${session.slot_id}-${session.subject_id}`}
                  session={session}
                  index={index}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
              <div className="p-4 rounded-2xl bg-muted/20 mb-4">
                <Inbox className="h-10 w-10 text-muted-foreground/50" />
              </div>
              <p className="text-sm font-semibold">No attendance sessions found</p>
              <p className="text-xs mt-1">Try adjusting your filters or date range.</p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
