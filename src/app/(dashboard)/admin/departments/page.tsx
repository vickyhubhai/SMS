"use client";

import { motion } from "framer-motion";
import {
  Loader2,
  Building2,
  GraduationCap,
  Users,
  BookOpen,
} from "lucide-react";
import { useStudents } from "@/lib/hooks/use-students";
import { useTeachers } from "@/lib/hooks/use-teachers";
import { useSubjects } from "@/lib/hooks/use-attendance";
import { useAcademicSetup } from "@/lib/hooks/use-data";

export default function AdminDepartmentsPage() {
  const { data: academicSetup, isLoading: setupLoading } = useAcademicSetup();
  const { data: students, isLoading: studentsLoading } = useStudents();
  const { data: teachers, isLoading: teachersLoading } = useTeachers();
  const { data: subjects, isLoading: subjectsLoading } = useSubjects({ activeOnly: false });

  const loading = setupLoading || studentsLoading || teachersLoading || subjectsLoading;

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground/50" />
      </div>
    );
  }

  // Preprocess statistics grouped by dynamic departments
  const departments = academicSetup?.departments || [];
  const deptStats = departments.map((dept: any, idx: number) => {
    const code = dept.code;
    const name = dept.name;

    const sCount = students?.filter((s) => s.department === code).length || 0;
    const tCount = teachers?.filter((t) => t.department === code).length || 0;
    const subCount = subjects?.filter((s) => s.department === code).length || 0;

    const gradients = [
      "from-violet-500 to-indigo-600",
      "from-blue-500 to-cyan-500",
      "from-emerald-500 to-teal-500",
      "from-amber-500 to-orange-500",
      "from-rose-500 to-pink-500",
    ];

    return {
      code,
      name,
      students: sCount,
      teachers: tCount,
      subjects: subCount,
      gradient: gradients[idx % gradients.length],
    };
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 animate-fade-in"
    >
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Academic Departments</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Overview of registered academic streams, enrolled students, faculty strength, and active courses.
        </p>
      </div>

      {deptStats.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground italic bg-card/40 border border-border/10 rounded-2xl">
          No departments registered in the database.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {deptStats.map((dept) => (
            <div
              key={dept.code}
              className="glass-card overflow-hidden relative group p-6 flex flex-col justify-between"
            >
              {/* Top department branding block */}
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <Building2 className="h-6 w-6 text-violet-500" />
                    <h2 className="text-2xl font-extrabold tracking-tight text-foreground">
                      Department of {dept.code}
                    </h2>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 font-semibold">
                    {dept.name}
                  </p>
                </div>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-3 gap-4 mt-8 pt-4 border-t border-border/10">
                <div className="space-y-1">
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <GraduationCap className="h-3.5 w-3.5 text-violet-500" />
                    <span className="text-[10px] font-bold uppercase tracking-wider">Students</span>
                  </div>
                  <h4 className="text-xl font-extrabold">{dept.students}</h4>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Users className="h-3.5 w-3.5 text-indigo-500" />
                    <span className="text-[10px] font-bold uppercase tracking-wider">Faculty</span>
                  </div>
                  <h4 className="text-xl font-extrabold">{dept.teachers}</h4>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <BookOpen className="h-3.5 w-3.5 text-emerald-500" />
                    <span className="text-[10px] font-bold uppercase tracking-wider">Subjects</span>
                  </div>
                  <h4 className="text-xl font-extrabold">{dept.subjects}</h4>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
