"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useAuthStore } from "@/lib/store/auth-store";
import {
  Loader2,
  ClipboardCheck,
  Users,
  Save,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import {
  useSubjects,
  useSubmitAttendance,
  useCheckExistingAttendance,
} from "@/lib/hooks/use-attendance";
import { useStudents } from "@/lib/hooks/use-students";
import { useAcademicSetup } from "@/lib/hooks/use-data";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { Button } from "@/components/ui/button";
import { AttendanceDatePicker } from "@/components/attendance/AttendanceDatePicker";
import { AttendanceSlotSelect } from "@/components/attendance/AttendanceSlotSelect";
import { AttendanceSummaryCard } from "@/components/attendance/AttendanceSummaryCard";
import { AttendanceStatusBadge } from "@/components/attendance/AttendanceStatusBadge";
import { getTodayString } from "@/lib/attendance/utils";
import { toast } from "sonner";

export default function TakeAttendancePage() {
  const user = useAuthStore((s) => s.user);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const [selectedBatch, setSelectedBatch] = useState("");
  const [selectedDate, setSelectedDate] = useState(getTodayString());
  const [selectedSlot, setSelectedSlot] = useState("");
  const [attendanceState, setAttendanceState] = useState<Record<string, string>>({});
  const [remarksState, setRemarksState] = useState<Record<string, string>>({});

  const { data: academicSetup, isLoading: setupLoading } = useAcademicSetup();
  const { data: subjects, isLoading: subjectsLoading } = useSubjects({
    teacherId: user?.id,
  });

  const subjectObj = subjects?.find((s: any) => s.id === selectedSubject);

  const { data: students, isLoading: studentsLoading } = useStudents({
    department: subjectObj?.department_id,
    course: subjectObj?.course_id,
    academicYear: subjectObj?.academic_year_id,
    semester: subjectObj?.semester_id,
    section: selectedSection || undefined,
    batch: selectedBatch || undefined,
  });

  const submitAttendanceMutation = useSubmitAttendance();

  const { data: existingAttendance, isLoading: checkingExisting } =
    useCheckExistingAttendance({
      date: selectedDate,
      slotId: selectedSlot,
      subjectId: subjectObj?._id || "",
      markedBy: user?.id || "",
      sectionId: selectedSection || undefined,
      batchId: selectedBatch || undefined,
    });

  useEffect(() => {
    if (students && students.length > 0) {
      const attState: Record<string, string> = {};
      const remState: Record<string, string> = {};
      students.forEach((st: any) => {
        attState[st.id] = "present";
        remState[st.id] = "";
      });
      setTimeout(() => {
        setAttendanceState(attState);
        setRemarksState(remState);
      }, 0);
    } else {
      setTimeout(() => {
        setAttendanceState({});
        setRemarksState({});
      }, 0);
    }
  }, [students]);

  useEffect(() => {
    setTimeout(() => {
      setSelectedSection("");
      setSelectedBatch("");
    }, 0);
  }, [selectedSubject]);

  useEffect(() => {
    setTimeout(() => {
      setSelectedSlot("");
    }, 0);
  }, [selectedDate, selectedSubject]);

  const handleStatusChange = (studentId: string, status: string) => {
    setAttendanceState((prev) => ({ ...prev, [studentId]: status }));
  };

  const handleRemarksChange = (studentId: string, remark: string) => {
    setRemarksState((prev) => ({ ...prev, [studentId]: remark }));
  };

  const submitAttendance = async () => {
    if (!selectedSubject) {
      toast.error("Please select a subject.");
      return;
    }
    if (!selectedSection) {
      toast.error("Please select a section.");
      return;
    }
    if (!selectedSlot) {
      toast.error("Please select a time slot.");
      return;
    }
    if (!user?.id) {
      toast.error("Session expired. Please sign in again.");
      return;
    }

    if (existingAttendance?.exists) {
      toast.error("Attendance already submitted for this date and slot.");
      return;
    }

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
        subjectId: subjectObj._id,
        date: selectedDate,
        markedBy: user.id,
        slotId: selectedSlot,
        sectionId: selectedSection || undefined,
        batchId: selectedBatch || undefined,
        records,
      },
      {
        onSuccess: () => {
          setSelectedSubject("");
          setSelectedSection("");
          setSelectedBatch("");
          setSelectedSlot("");
          setAttendanceState({});
          setRemarksState({});
        },
      }
    );
  };

  const subjectOptions = (subjects || []).map((sub: any) => ({
    value: sub.id,
    label: `${sub.code} — ${sub.name} (${sub.department})`,
  }));

  const sectionOptions = (academicSetup?.sections || [])
    .filter((sec: any) => !subjectObj || sec.semester === subjectObj.semester_id)
    .map((sec: any) => ({
      value: sec._id,
      label: sec.name,
    }));

  const batchOptions = (academicSetup?.batches || [])
    .filter((b: any) => !selectedSection || b.section === selectedSection)
    .map((b: any) => ({
      value: b._id,
      label: b.name,
    }));

  const loading = subjectsLoading || setupLoading;
  const studentsList = students || [];
  const allFieldsSelected = selectedSubject && selectedSection && selectedSlot && selectedDate;
  const alreadySubmitted = existingAttendance?.exists || false;

  const stats = {
    total: Object.keys(attendanceState).length,
    present: Object.values(attendanceState).filter((s) => s === "present").length,
    absent: Object.values(attendanceState).filter((s) => s === "absent").length,
    late: Object.values(attendanceState).filter((s) => s === "late").length,
  };

  if (loading) {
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
        <h1 className="text-3xl font-extrabold tracking-tight">Take Attendance</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Select subject, section, date, and time slot to mark attendance.
        </p>
      </div>

      <div className="glass-card p-6">
        <div className="flex items-center gap-2 mb-6 border-b border-border/10 pb-4">
          <ClipboardCheck className="h-5 w-5 text-violet-500" />
          <h2 className="font-bold text-lg">Class Register</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
              Subject <span className="text-rose-500">*</span>
            </label>
            <SearchableSelect
              options={subjectOptions}
              value={selectedSubject}
              onValueChange={setSelectedSubject}
              placeholder="-- Select Subject --"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
              Section <span className="text-rose-500">*</span>
            </label>
            <SearchableSelect
              options={sectionOptions}
              value={selectedSection}
              onValueChange={setSelectedSection}
              placeholder={selectedSubject ? "-- Select Section --" : "Select subject first..."}
              disabled={!selectedSubject}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
              Date <span className="text-rose-500">*</span>
            </label>
            <AttendanceDatePicker
              value={selectedDate}
              onChange={setSelectedDate}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
              Time Slot <span className="text-rose-500">*</span>
            </label>
            <AttendanceSlotSelect
              value={selectedSlot}
              onChange={setSelectedSlot}
              disabled={!selectedSubject || !selectedDate}
              showCurrentIndicator
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-1 gap-4 mb-6">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
              Batch (Practical)
            </label>
            <SearchableSelect
              options={[{ value: "", label: "All Batches" }, ...batchOptions]}
              value={selectedBatch}
              onValueChange={setSelectedBatch}
              placeholder={selectedSection ? "All Batches" : "Select section first..."}
              disabled={!selectedSection}
            />
          </div>
        </div>

        {allFieldsSelected && checkingExisting && (
          <div className="flex items-center gap-2 py-3 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Checking existing attendance...
          </div>
        )}

        {alreadySubmitted && (
          <div className="flex items-center gap-3 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 mb-6">
            <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0" />
            <div>
              <p className="text-sm font-bold text-amber-500">Attendance Already Submitted</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Attendance for this subject, date, and slot has already been recorded. You can edit it from the history page.
              </p>
            </div>
          </div>
        )}

        {allFieldsSelected && !alreadySubmitted && !checkingExisting && (
          <>
            {subjectObj && (
              <AttendanceSummaryCard
                subjectName={subjectObj.name}
                subjectCode={subjectObj.code}
                section={sectionOptions.find((s) => s.value === selectedSection)?.label || ""}
                batch={batchOptions.find((b) => b.value === selectedBatch)?.label || ""}
                date={selectedDate}
                slotId={selectedSlot}
                teacherName={user?.name || "Teacher"}
                studentCount={studentsList.length}
              />
            )}

            {studentsLoading && (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground/50" />
              </div>
            )}

            {!studentsLoading && studentsList.length > 0 && (
              <div className="space-y-4 mt-6">
                <div className="flex items-center justify-between bg-muted/20 p-4 rounded-xl border border-border/10">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 text-xs font-semibold">
                      <Users className="h-4 w-4 text-violet-500" />
                      {studentsList.length} Students
                    </div>
                    <div className="flex items-center gap-3 text-[11px] font-medium">
                      <span className="text-emerald-500">
                        <CheckCircle2 className="h-3.5 w-3.5 inline mr-0.5" />
                        {stats.present} Present
                      </span>
                      <span className="text-rose-500">{stats.absent} Absent</span>
                      <span className="text-amber-500">{stats.late} Late</span>
                    </div>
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
                          <td className="py-3 font-mono font-semibold text-muted-foreground">
                            {stu.roll_number}
                          </td>
                          <td className="py-3 font-bold text-foreground">
                            {stu.profiles?.name}
                            <div className="text-[9px] text-muted-foreground mt-0.5">
                              {stu.section} {stu.batch ? `• ${stu.batch}` : ""}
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

            {!studentsLoading && studentsList.length === 0 && (
              <div className="text-center py-12 text-muted-foreground italic">
                No students found enrolled in this subject with the selected filters.
              </div>
            )}
          </>
        )}
      </div>
    </motion.div>
  );
}
