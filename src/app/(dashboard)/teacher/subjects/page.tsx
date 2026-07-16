"use client";

import { motion } from "framer-motion";
import { Loader2, BookOpen, Clock } from "lucide-react";
import { useAuthStore } from "@/lib/store/auth-store";
import { useSubjects } from "@/lib/hooks/use-attendance";

export default function TeacherSubjectsPage() {
  const user = useAuthStore((s) => s.user);

  // Queries
  const { data: subjects, isLoading } = useSubjects({
    teacherId: user?.id,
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
        <h1 className="text-3xl font-extrabold tracking-tight">Managed Course Modules</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Overview of subjects currently assigned to you for teaching.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {list.length === 0 ? (
          <div className="col-span-full glass-card p-12 text-center text-muted-foreground italic">
            No subjects currently assigned to your profile.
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

              <div className="mt-6 pt-4 border-t border-border/10 flex items-center justify-between text-xs text-muted-foreground font-semibold">
                <span className="flex items-center gap-1">
                  <Clock className="h-4.5 w-4.5 text-emerald-500" />
                  {sub.credits} Course Credits
                </span>
                <span className="text-[10px] bg-violet-500/10 text-violet-500 px-2 py-0.5 rounded-full font-bold">
                  Active
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </motion.div>
  );
}
