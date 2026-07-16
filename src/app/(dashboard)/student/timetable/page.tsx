"use client";

import { motion } from "framer-motion";
import { Loader2, CalendarDays, Clock, MapPin } from "lucide-react";
import { useAuthStore } from "@/lib/store/auth-store";
import { useTimetable } from "@/lib/hooks/use-data";
import { WEEKDAYS } from "@/constants";

export default function StudentTimetablePage() {
  const user = useAuthStore((s) => s.user);

  // Queries
  const { data: schedule, isLoading } = useTimetable({
    department: user?.department,
    academicYear: user?.academicYear,
  });

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground/50" />
      </div>
    );
  }

  // Group by day
  const groupedSchedule = WEEKDAYS.map((day) => ({
    day,
    classes: (schedule || [])
      .filter((s) => s.day === day)
      .sort((a, b) => a.start_time.localeCompare(b.start_time)),
  }));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Weekly Timetable</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Your class schedule for {user?.department || "all"} department streams.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {groupedSchedule.map((group) => (
          <div key={group.day} className="glass-card p-6 flex flex-col h-full">
            <div className="flex items-center gap-2 mb-6 border-b border-border/10 pb-4">
              <CalendarDays className="h-5 w-5 text-violet-500" />
              <h2 className="font-bold text-lg">{group.day}</h2>
            </div>

            <div className="flex-1 space-y-4">
              {group.classes.length === 0 ? (
                <div className="text-sm text-muted-foreground italic h-full flex items-center justify-center py-8">
                  No classes scheduled
                </div>
              ) : (
                group.classes.map((cls) => (
                  <div
                    key={cls.id}
                    className="p-4 rounded-xl border border-border/10 hover:bg-muted/10 transition-colors"
                  >
                    <h3 className="text-xs font-bold text-foreground mb-2">{(cls.subjects as any)?.name}</h3>
                    <div className="space-y-1.5 text-[10px] text-muted-foreground font-semibold">
                      <div className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-emerald-500" />
                        {cls.start_time} - {cls.end_time}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-blue-500" />
                        {cls.room}
                      </div>
                      <div className="flex items-center gap-1.5 pt-1">
                        <span className="text-[10px] bg-violet-500/10 text-violet-500 px-2 py-0.5 rounded-full">
                          Instructor: {(cls.profiles as any)?.name || "Faculty"}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
