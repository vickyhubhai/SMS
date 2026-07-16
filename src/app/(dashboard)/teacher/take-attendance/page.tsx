"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useAuthStore } from "@/lib/store/auth-store";
import { Loader2, ClipboardCheck, Users, Save, CheckCircle2, XCircle } from "lucide-react";
import { useSubjects, useSubmitAttendance } from "@/lib/hooks/use-attendance";
import { useStudents } from "@/lib/hooks/use-students";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

export default function TakeAttendancePage() {
  const user = useAuthStore((s) => s.user);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [attendanceState, setAttendanceState] = useState<Record<string, string>>({});

  // Queries
  const { data: subjects, isLoading: subjectsLoading } = useSubjects({
    teacherId: user?.id,
  });

  const subjectObj = subjects?.find((s) => s.id === selectedSubject);

  const { data: students, isLoading: studentsLoading } = useStudents({
    department: subjectObj?.department,
    academicYear: subjectObj?.academic_year,
  });

  const submitAttendanceMutation = useSubmitAttendance();

  // Reset or setup default attendance values when subject changes or students load
  useEffect(() => {
    if (students && students.length > 0) {
      const state: Record<string, string> = {};
      students.forEach((st: any) => {
        state[st.id] = "present";
      });
      setAttendanceState(state);
    } else {
      setAttendanceState({});
    }
  }, [students]);

  const handleStatusChange = (studentId: string, status: string) => {
    setAttendanceState((prev) => ({
      ...prev,
      [studentId]: status,
    }));
  };

  const submitAttendance = async () => {
    if (!selectedSubject) {
      toast.error("Please select a subject first.");
      return;
    }
    if (!user?.id) {
      toast.error("User session expired. Please sign in again.");
      return;
    }

    const today = new Date().toISOString().split("T")[0];
    const records = Object.keys(attendanceState).map((studentId) => ({
      studentId,
      status: attendanceState[studentId],
    }));

    submitAttendanceMutation.mutate(
      {
        subjectId: selectedSubject,
        date: today,
        markedBy: user.id,
        records,
      },
      {
        onSuccess: () => {
          setSelectedSubject("");
          setAttendanceState({});
        },
      }
    );
  };

  const loading = subjectsLoading;

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground/50" />
      </div>
    );
  }

  const studentsList = students || [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Take Attendance</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Mark students present, absent, late, or leave status for today.
        </p>
      </div>

      <div className="glass-card p-6">
        <div className="flex items-center gap-2 mb-6 border-b border-border/10 pb-4">
          <ClipboardCheck className="h-5 w-5 text-violet-500" />
          <h2 className="font-bold text-lg">Class Register</h2>
        </div>

        <div className="mb-6 space-y-1.5">
          <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Select Assigned Subject</label>
          <div>
            <Select value={selectedSubject} onValueChange={(val) => setSelectedSubject(val || "")}>
              <SelectTrigger className="w-full sm:w-[400px] border-border/40 rounded-xl bg-background/50 text-xs">
                <SelectValue placeholder="-- Select your subject --" />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-border/40">
                {subjects && subjects.length > 0 ? (
                  subjects.map((sub) => (
                    <SelectItem key={sub.id} value={sub.id}>
                      {sub.name} ({sub.code}) — {sub.department}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="none" disabled>No assigned subjects</SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>
        </div>

        {selectedSubject && studentsLoading && (
          <div className="flex justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground/50" />
          </div>
        )}

        {selectedSubject && !studentsLoading && studentsList.length > 0 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between bg-muted/20 p-4 rounded-xl border border-border/10">
              <div className="flex items-center gap-2 text-xs font-semibold">
                <Users className="h-4 w-4 text-violet-500" />
                {studentsList.length} Students Registered in {subjectObj?.department}
              </div>
              <Button
                onClick={submitAttendance}
                disabled={submitAttendanceMutation.isPending}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold shadow-lg shadow-violet-500/25 cursor-pointer"
              >
                {submitAttendanceMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Submit Register
              </Button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-border/20 text-muted-foreground font-semibold select-none">
                    <th className="pb-3">Roll Number</th>
                    <th className="pb-3">Student Name</th>
                    <th className="pb-3 text-right">Attendance Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/10 font-medium">
                  {studentsList.map((stu: any) => (
                    <tr key={stu.id} className="hover:bg-muted/5 transition-colors">
                      <td className="py-3 font-mono font-semibold text-muted-foreground">{stu.roll_number}</td>
                      <td className="py-3 font-bold text-foreground">{stu.profiles?.name}</td>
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
                              onClick={() => handleStatusChange(stu.id, opt.value)}
                              className={`px-3 py-1.5 rounded-lg text-[10px] font-bold cursor-pointer transition-all ${
                                attendanceState[stu.id] === opt.value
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
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {selectedSubject && !studentsLoading && studentsList.length === 0 && (
          <div className="text-center py-12 text-muted-foreground italic">
            No students found enrolled in this subject's department.
          </div>
        )}
      </div>
    </motion.div>
  );
}
