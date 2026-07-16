"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Loader2, Users, Search, Mail } from "lucide-react";
import { useStudents } from "@/lib/hooks/use-students";
import { Input } from "@/components/ui/input";

export default function TeacherStudentsPage() {
  const [search, setSearch] = useState("");
  const { data: students, isLoading } = useStudents({
    search: search || undefined,
  });

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground/50" />
      </div>
    );
  }

  const list = students || [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Students Directory</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            List of enrolled students across departments.
          </p>
        </div>
        <div className="relative w-full sm:w-[280px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search students..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 border-border/40 rounded-xl bg-background/50 text-xs focus-visible:ring-violet-500/20"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {list.map((stu) => (
          <div
            key={stu.id}
            className="glass-card p-6 flex flex-col items-center text-center group transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-violet-500/10"
          >
            <div className="h-20 w-20 rounded-full bg-gradient-to-br from-violet-500/20 to-indigo-500/20 flex items-center justify-center text-violet-500 font-bold text-2xl mb-4 border border-violet-500/30">
              {(stu.profiles as any)?.name?.charAt(0) || "U"}
            </div>
            <h3 className="font-bold leading-tight">{(stu.profiles as any)?.name}</h3>
            <p className="text-[11px] text-muted-foreground mt-1 flex items-center gap-1">
              <Mail className="h-3 w-3 shrink-0" /> {(stu.profiles as any)?.email}
            </p>

            <div className="mt-4 pt-4 border-t border-border/10 w-full flex justify-between items-center text-[10px] uppercase font-bold tracking-wider text-muted-foreground">
              <span>{stu.roll_number}</span>
              <span className="text-violet-500">{stu.department}</span>
            </div>
          </div>
        ))}

        {list.length === 0 && (
          <div className="col-span-full py-12 text-center text-muted-foreground italic">
            No students found matching your search.
          </div>
        )}
      </div>
    </motion.div>
  );
}
