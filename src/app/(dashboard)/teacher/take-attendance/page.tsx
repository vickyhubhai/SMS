"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useAuthStore } from "@/lib/store/auth-store";
import { Loader2, ClipboardCheck, Users, Save, CheckCircle2, XCircle, Clock } from "lucide-react";
import { useSubjects, useSubmitAttendance } from "@/lib/hooks/use-attendance";
import { useStudents } from "@/lib/hooks/use-students";
import { useAcademicSetup } from "@/lib/hooks/use-data";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

export default function TakeAttendancePage() {
  const user = useAuthStore((s) => s.user);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const [selectedBatch, setSelectedBatch] = useState("");
  const [attendanceState, setAttendanceState] = useState<Record<string, string>>({});
  const [remarksState, setRemarksState] = useState<Record<string, string>>({});

  // Queries
  const { data: academicSetup, isLoading: setupLoading } = useAcademicSetup();
  const { data: subjects, isLoading: subjectsLoading } = useSubjects({
    teacherId: user?.id,
  });

  const subjectObj = subjects?.find((s) => s.id === selectedSubject);

  const { data: students, isLoading: studentsLoading } = useStudents({
    department: subjectObj?.department_id,
    course: subjectObj?.course_id,
    academicYear: subjectObj?.academic_year_id,
    semester: subjectObj?.semester_id,
    section: selectedSection || undefined,
    batch: selectedBatch || undefined,
  });

  const submitAttendanceMutation = useSubmitAttendance();

  // Reset or setup default attendance values when students load
  useEffect(() => {
    if (students && students.length > 0) {
      const attState: Record<string, string> = {};
      const remState: Record<string, string> = {};
      students.forEach((st: any) => {
        attState[st.id] = "present";
        remState[st.id] = "";
      });
      setAttendanceState(attState);
      setRemarksState(remState);
    } else {
      setAttendanceState({});
      setRemarksState({});
    }
  }, [students]);

  // Reset section and batch when subject changes
  useEffect(() => {
    setSelectedSection("");
    setSelectedBatch("");
  }, [selectedSubject]);

  const handleStatusChange = (studentId: string, status: string) => {
    setAttendanceState((prev) => ({
      ...prev,
      [studentId]: status,
    }));
  };

  const handleRemarksChange = (studentId: string, remark: string) => {
    setRemarksState((prev) => ({
      ...prev,
      [studentId]: remark,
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
      remarks: remarksState[studentId] || undefined,
    }));

    if (records.length === 0) {
      toast.error("No students to submit attendance for.");
      return;
    }

    submitAttendanceMutation.mutate(
      {
        subjectId: subjectObj._id, // use Subject's database ObjectId
        date: today,
        markedBy: user.id,
        records,
      },
      {
        onSuccess: () => {
          setSelectedSubject("");
          setSelectedSection("");
          setSelectedBatch("");
          setAttendanceState({});
          setRemarksState({});
        },
      }
    );
  };

  // derived lists
  const subjectOptions = (subjects || []).map((sub: any) => ({
    value: sub.id,
    label: `${sub.code} — ${sub.name} (${sub.department})`,
  }));

  const sectionOptions = (academicSetup?.sections || [])
    .filter((sec: any) => !subjectObj || sec.semester === subjectObj.semester_id)
    .map((sec: any) => ({
      value: sec._id,
      label: `Section ${sec.name}`,
    }));

  const batchOptions = (academicSetup?.batches || [])
    .filter((b: any) => !selectedSection || b.section === selectedSection)
    .map((b: any) => ({
      value: b._id,
      label: `Batch ${b.name}`,
    }));

  const loading = subjectsLoading || setupLoading;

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
      className="space-y-8 animate-fade-in"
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Select Assigned Subject</label>
            <SearchableSelect
              options={subjectOptions}
              value={selectedSubject}
              onValueChange={setSelectedSubject}
              placeholder="-- Select Subject --"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Filter Section</label>
            <SearchableSelect
              options={[{ value: "", label: "All Sections" }, ...sectionOptions]}
              value={selectedSection}
              onValueChange={setSelectedSection}
              placeholder={selectedSubject ? "All Sections" : "Select Subject first..."}
              disabled={!selectedSubject}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Filter Batch (Practical)</label>
            <SearchableSelect
              options={[{ value: "", label: "All Batches" }, ...batchOptions]}
              value={selectedBatch}
              onValueChange={setSelectedBatch}
              placeholder={selectedSection ? "All Batches" : "Select Section first..."}
              disabled={!selectedSection}
            />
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
                {studentsList.length} Students Matching Filters in {subjectObj?.course} — {subjectObj?.semester}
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
                    <th className="pb-3">Remarks / Reason</th>
                    <th className="pb-3 text-right">Attendance Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/10 font-medium">
                  {studentsList.map((stu: any) => (
                    <tr key={stu.id} className="hover:bg-muted/5 transition-colors">
                      <td className="py-3 font-mono font-semibold text-muted-foreground">{stu.roll_number}</td>
                      <td className="py-3 font-bold text-foreground">
                        {stu.profiles?.name}
                        <div className="text-[9px] text-muted-foreground mt-0.5">
                          Sec {stu.section} • {stu.batch}
                        </div>
                      </td>
                      <td className="py-3">
                        <input
                          type="text"
                          placeholder="Add remark..."
                          value={remarksState[stu.id] || ""}
                          onChange={(e) => handleRemarksChange(stu.id, e.target.value)}
                          className="w-full max-w-[240px] px-2.5 py-1.5 rounded-lg border border-border/40 bg-background/50 outline-none text-[11px] focus:border-violet-500 transition-colors"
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
            No students found enrolled in this subject's matching department and section.
          </div>
        )}
      </div>
    </motion.div>
  );
}
