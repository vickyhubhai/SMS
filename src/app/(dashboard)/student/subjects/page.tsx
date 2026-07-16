"use client";

import { motion } from "framer-motion";
import { Loader2, BookOpen, User, Calendar } from "lucide-react";
import { useAuthStore } from "@/lib/store/auth-store";
import { useSubjects } from "@/lib/hooks/use-attendance";

export default function StudentSubjectsPage() {
  const user = useAuthStore((s) => s.user);

  // Queries
  const { data: subjects, isLoading } = useSubjects({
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

  const list = subjects || [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">My Subjects</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Courses you are currently enrolled in for this academic term.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {list.length === 0 ? (
          <div className="col-span-full glass-card p-12 text-center text-muted-foreground italic">
            No subjects assigned yet.
          </div>
        ) : (
          list.map((sub) => (
            <div
              key={sub.id}
              className="glass-card p-6 flex flex-col justify-between group"
            >
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div className="p-3 rounded-xl bg-violet-500/10 text-violet-500">
                    <BookOpen className="h-6 w-6" />
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-muted text-muted-foreground border border-border/20">
                    {sub.code}
                  </span>
                </div>
                <h3 className="text-base font-bold leading-snug">{sub.name}</h3>
                <p className="text-[11px] text-muted-foreground mt-2">
                  {sub.department} • {sub.academic_year}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-border/10 flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold text-[9px] shadow-sm">
                  {(sub.profiles as any)?.name?.charAt(0) || <User className="h-4.5 w-4.5" />}
                </div>
                <div>
                  <p className="text-xs font-bold leading-none">{(sub.profiles as any)?.name || "Unassigned"}</p>
                  <p className="text-[9px] text-muted-foreground mt-1">{(sub.profiles as any)?.email || "Faculty"}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </motion.div>
  );
}
