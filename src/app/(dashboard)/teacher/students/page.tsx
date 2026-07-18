"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Loader2,
  Plus,
  Search,
  Edit,
  Trash2,
  UserCheck,
  UserX,
  Mail,
  Phone,
  Eye,
  EyeOff,
  Copy,
  CalendarCheck,
} from "lucide-react";
import { useTeacherStudents, useTeacherCreateStudent, useTeacherUpdateStudent, useTeacherDeleteStudent } from "@/lib/hooks/use-teacher-students";
import { useAcademicSetup } from "@/lib/hooks/use-data";
import { generateStudentId } from "@/lib/utils/nanoid";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { toast } from "sonner";
import Link from "next/link";

export default function TeacherStudentsPage() {
  const [search, setSearch] = useState("");

  // Dialog states
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<any>(null);

  // Create form states
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [rollNumber, setRollNumber] = useState("");
  const [enrollmentNumber, setEnrollmentNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [guardianName, setGuardianName] = useState("");
  const [guardianPhone, setGuardianPhone] = useState("");

  // Cascading dropdown states
  const [selectedDept, setSelectedDept] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  const [selectedSem, setSelectedSem] = useState("");
  const [selectedSec, setSelectedSec] = useState("");
  const [selectedBatch, setSelectedBatch] = useState("");

  // Edit form states
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editGuardianName, setEditGuardianName] = useState("");
  const [editGuardianPhone, setEditGuardianPhone] = useState("");

  // Queries
  const { data: academicSetup, isLoading: setupLoading } = useAcademicSetup();
  const { data: studentsData, isLoading: studentsLoading } = useTeacherStudents({ search: search || undefined });

  const createMutation = useTeacherCreateStudent();
  const updateMutation = useTeacherUpdateStudent();
  const deleteMutation = useTeacherDeleteStudent();

  const students = studentsData?.data || studentsData || [];

  // Cascade resets
  const handleDeptChange = (val: string) => {
    setSelectedDept(val);
    setSelectedCourse("");
    setSelectedSem("");
    setSelectedSec("");
    setSelectedBatch("");
  };

  const handleCourseChange = (val: string) => {
    setSelectedCourse(val);
    setSelectedSem("");
    setSelectedSec("");
    setSelectedBatch("");
  };

  const handleYearChange = (val: string) => {
    setSelectedYear(val);
    setSelectedSem("");
    setSelectedSec("");
    setSelectedBatch("");
  };

  const handleSemChange = (val: string) => {
    setSelectedSem(val);
    setSelectedSec("");
    setSelectedBatch("");
  };

  const handleSecChange = (val: string) => {
    setSelectedSec(val);
    setSelectedBatch("");
  };

  // Options
  const deptOptions = (academicSetup?.departments || []).map((d: any) => ({ value: d._id, label: d.code }));
  const courseOptions = (academicSetup?.courses || [])
    .filter((c: any) => !selectedDept || c.department === selectedDept)
    .map((c: any) => ({ value: c._id, label: c.code }));
  const yearOptions = (academicSetup?.academicYears || []).map((y: any) => ({ value: y._id, label: y.name }));
  const semesterOptions = (academicSetup?.semesters || [])
    .filter((s: any) => (!selectedCourse || s.course === selectedCourse) && (!selectedYear || s.academicYear === selectedYear))
    .map((s: any) => ({ value: s._id, label: s.name }));
  const sectionOptions = (academicSetup?.sections || [])
    .filter((s: any) => !selectedSem || s.semester === selectedSem)
    .map((s: any) => ({ value: s._id, label: s.name }));
  const batchOptions = (academicSetup?.batches || [])
    .filter((b: any) => !selectedSec || b.section === selectedSec)
    .map((b: any) => ({ value: b._id, label: b.name }));

  const handleOpenCreate = () => {
    setName("");
    setPassword("");
    setConfirmPassword("");
    setShowPassword(false);
    setShowConfirmPassword(false);
    setRollNumber(`ROL-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`);
    setEnrollmentNumber(`ENR-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`);
    setPhone("");
    setGuardianName("");
    setGuardianPhone("");
    setSelectedDept("");
    setSelectedCourse("");
    setSelectedYear("");
    setSelectedSem("");
    setSelectedSec("");
    setSelectedBatch("");
    setCreateOpen(true);
  };

  const handleOpenEdit = (student: any) => {
    setSelectedStudent(student);
    setEditName(student.profiles?.name || "");
    setEditEmail(student.profiles?.email || "");
    setEditPhone(student.phone || "");
    setEditGuardianName(student.guardian_name || "");
    setEditGuardianPhone(student.guardian_phone || "");
    setEditOpen(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !rollNumber || !enrollmentNumber || !password || !confirmPassword || !selectedDept || !selectedCourse || !selectedYear || !selectedSem || !selectedSec || !selectedBatch) {
      toast.error("Please fill in all required fields.");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    createMutation.mutate(
      {
        id: generateStudentId(),
        password,
        name,
        enrollment_number: enrollmentNumber,
        roll_number: rollNumber,
        department: selectedDept,
        course: selectedCourse,
        academic_year: selectedYear,
        semester: selectedSem,
        section: selectedSec,
        batch: selectedBatch,
        phone: phone || undefined,
        guardian_name: guardianName || undefined,
        guardian_phone: guardianPhone || undefined,
      },
      { onSuccess: () => setCreateOpen(false) }
    );
  };

  const handleEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;

    updateMutation.mutate(
      {
        id: selectedStudent.id,
        name: editName,
        email: editEmail,
        phone: editPhone,
        guardian_name: editGuardianName,
        guardian_phone: editGuardianPhone,
      },
      { onSuccess: () => setEditOpen(false) }
    );
  };

  const handleDelete = () => {
    if (!selectedStudent) return;
    deleteMutation.mutate(selectedStudent.id, {
      onSuccess: () => setDeleteOpen(false),
    });
  };

  const copyCredentials = () => {
    navigator.clipboard.writeText(`${enrollmentNumber}\n${password}`);
    toast.success("Credentials copied to clipboard!");
  };

  const weakPasswords = ["teacher@123", "password", "123456", "admin@123", "student@123", "password123", "qwerty", "letmein", "welcome", "monkey"];
  const isWeakPassword = weakPasswords.includes(password.toLowerCase());

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 animate-fade-in"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">My Students</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Manage students from your assigned subjects.
          </p>
        </div>
        <Button
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold shadow-lg shadow-violet-500/25 cursor-pointer"
        >
          <Plus className="h-4.5 w-4.5" />
          Add Student
        </Button>
      </div>

      {/* Search Bar */}
      <div className="bg-card/45 border border-border/20 p-4 rounded-2xl backdrop-blur-md">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search by name, email, enrollment number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 border-border/40 rounded-xl bg-background/50 focus-visible:ring-violet-500/20 text-xs"
          />
        </div>
      </div>

      {/* Students Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {studentsLoading ? (
          <div className="col-span-full flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground/50" />
          </div>
        ) : students.length === 0 ? (
          <div className="col-span-full py-12 text-center text-muted-foreground italic">
            No students found in your assigned subjects.
          </div>
        ) : (
          students.map((stu: any) => (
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

              {stu.subjects && stu.subjects.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-3 justify-center">
                  {stu.subjects.map((sub: string, i: number) => (
                    <Badge key={i} variant="secondary" className="bg-violet-500/10 text-violet-500 border-violet-500/20 text-[9px]">
                      {sub}
                    </Badge>
                  ))}
                </div>
              )}

              <div className="mt-4 pt-4 border-t border-border/10 w-full flex justify-between items-center text-[10px] uppercase font-bold tracking-wider text-muted-foreground">
                <span>{stu.roll_number}</span>
                <span className="text-violet-500">{stu.department}</span>
              </div>

              <div className="flex items-center justify-center gap-2 mt-3">
                <Link
                  href={`/teacher/student-attendance?studentId=${stu.id}&studentName=${encodeURIComponent((stu.profiles as any)?.name || "")}`}
                >
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 rounded-lg hover:bg-violet-500/10 text-muted-foreground hover:text-violet-500 cursor-pointer"
                  >
                    <CalendarCheck className="h-3.5 w-3.5" />
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleOpenEdit(stu)}
                  className="h-7 w-7 rounded-lg hover:bg-muted/80 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <Edit className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => { setSelectedStudent(stu); setDeleteOpen(true); }}
                  className="h-7 w-7 rounded-lg hover:bg-rose-500/10 text-muted-foreground hover:text-rose-500 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* ADD STUDENT DIALOG */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-3xl rounded-2xl border-border/40 bg-card/95 backdrop-blur-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Add Student</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground mt-1">
              Enroll a student into your assigned subjects&apos; classes.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreate} className="space-y-6 py-2">
            <div className="space-y-6">
              {/* Personal Details */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-violet-500 uppercase tracking-wider border-b border-border/10 pb-1">Personal Details</h3>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Full Name *</label>
                  <Input type="text" required placeholder="Student Name" value={name} onChange={(e) => setName(e.target.value)} className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs py-2.5" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Roll Number *</label>
                    <Input type="text" required placeholder="e.g. BCA-22-001" value={rollNumber} onChange={(e) => setRollNumber(e.target.value)} className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs font-mono py-2.5" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Enrollment Number *</label>
                    <Input type="text" disabled value={enrollmentNumber} className="rounded-xl border-border/40 bg-background/30 text-xs font-mono cursor-not-allowed opacity-75 py-2.5" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Password *</label>
                  <div className="relative">
                    <Input type={showPassword ? "text" : "password"} required placeholder="e.g. teacher@123" value={password} onChange={(e) => setPassword(e.target.value)} className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs font-mono pr-10 py-2.5" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {password && isWeakPassword && <p className="text-[11px] text-rose-500 font-medium mt-1">This password is too common.</p>}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Confirm Password *</label>
                  <div className="relative">
                    <Input type={showConfirmPassword ? "text" : "password"} required placeholder="e.g. teacher@123" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs font-mono py-2.5 pr-10" />
                    <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                      {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {confirmPassword && password !== confirmPassword && <p className="text-[11px] text-rose-500 font-medium mt-1">Passwords do not match</p>}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Phone Number</label>
                  <Input type="text" placeholder="e.g. +91 9876543210" value={phone} onChange={(e) => setPhone(e.target.value)} className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs py-2.5" />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Guardian Name</label>
                  <Input type="text" placeholder="Guardian Name" value={guardianName} onChange={(e) => setGuardianName(e.target.value)} className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs py-2.5" />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Guardian Phone</label>
                  <Input type="text" placeholder="Guardian Phone" value={guardianPhone} onChange={(e) => setGuardianPhone(e.target.value)} className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs py-2.5" />
                </div>
              </div>

              {/* Academic Assignment */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-violet-500 uppercase tracking-wider border-b border-border/10 pb-1">Academic Assignment</h3>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Department *</label>
                    <SearchableSelect options={deptOptions} value={selectedDept} onValueChange={handleDeptChange} placeholder="-- Select Department --" isLoading={setupLoading} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Course *</label>
                    <SearchableSelect options={courseOptions} value={selectedCourse} onValueChange={handleCourseChange} placeholder={selectedDept ? "-- Select Course --" : "Select Department first..."} isLoading={setupLoading} disabled={!selectedDept} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Academic Year *</label>
                    <SearchableSelect options={yearOptions} value={selectedYear} onValueChange={handleYearChange} placeholder="-- Select Year --" isLoading={setupLoading} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Semester *</label>
                    <SearchableSelect options={semesterOptions} value={selectedSem} onValueChange={handleSemChange} placeholder={selectedCourse && selectedYear ? "-- Select Sem --" : "Select setup..."} isLoading={setupLoading} disabled={!selectedCourse || !selectedYear} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Section *</label>
                    <SearchableSelect options={sectionOptions} value={selectedSec} onValueChange={handleSecChange} placeholder={selectedSem ? "-- Select Section --" : "Select Sem first..."} isLoading={setupLoading} disabled={!selectedSem} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Batch *</label>
                    <SearchableSelect options={batchOptions} value={selectedBatch} onValueChange={setSelectedBatch} placeholder={selectedSec ? "-- Select Batch --" : "Select Section first..."} isLoading={setupLoading} disabled={!selectedSec} />
                  </div>
                </div>
              </div>
            </div>

            <DialogFooter className="mt-6 border-t border-border/10 pt-4 gap-2">
              <Button type="button" variant="ghost" onClick={() => setCreateOpen(false)} className="rounded-xl text-xs font-semibold cursor-pointer">Cancel</Button>
              {(() => {
                const isDisabled = createMutation.isPending || !name || !rollNumber || !password || !confirmPassword || !selectedDept || !selectedCourse || !selectedYear || !selectedSem || !selectedSec || !selectedBatch || password !== confirmPassword || isWeakPassword;
                const missingFields: string[] = [];
                if (!name) missingFields.push("Full Name");
                if (!rollNumber) missingFields.push("Roll Number");
                if (!password) missingFields.push("Password");
                if (!confirmPassword) missingFields.push("Confirm Password");
                if (!selectedDept) missingFields.push("Department");
                if (!selectedCourse) missingFields.push("Course");
                if (!selectedYear) missingFields.push("Academic Year");
                if (!selectedSem) missingFields.push("Semester");
                if (!selectedSec) missingFields.push("Section");
                if (!selectedBatch) missingFields.push("Batch");
                if (password && confirmPassword && password !== confirmPassword) missingFields.push("Passwords do not match");
                if (password && isWeakPassword) missingFields.push("Password is too common");

                const tooltipMsg = missingFields.length > 0 ? `Missing: ${missingFields.join(", ")}` : "";

                if (isDisabled) {
                  return (
                    <Tooltip>
                      <TooltipTrigger render={<Button type="submit" disabled className="rounded-xl text-xs font-semibold bg-violet-600 text-white px-5 opacity-50 cursor-not-allowed" />}>
                        Add Student
                      </TooltipTrigger>
                      <TooltipContent>{tooltipMsg}</TooltipContent>
                    </Tooltip>
                  );
                }
                return (
                  <Button type="submit" className="rounded-xl text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white cursor-pointer px-5">
                    Add Student
                  </Button>
                );
              })()}
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* EDIT STUDENT DIALOG */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-3xl rounded-2xl border-border/40 bg-card/95 backdrop-blur-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Edit Student Details</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground mt-1">
              Modify student personal details and guardian contacts.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleEdit} className="space-y-6 py-2">
            <div className="space-y-6">
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-violet-500 uppercase tracking-wider border-b border-border/10 pb-1">Personal Details</h3>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Full Name *</label>
                  <Input type="text" required value={editName} onChange={(e) => setEditName(e.target.value)} className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs py-2.5" />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Email</label>
                  <Input type="email" disabled value={editEmail} className="rounded-xl border-border/40 bg-background/30 text-xs cursor-not-allowed opacity-75 py-2.5" />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Phone Number</label>
                  <Input type="text" placeholder="e.g. +91 9876543210" value={editPhone} onChange={(e) => setEditPhone(e.target.value)} className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs py-2.5" />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Guardian Name</label>
                  <Input type="text" placeholder="Guardian Name" value={editGuardianName} onChange={(e) => setEditGuardianName(e.target.value)} className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs py-2.5" />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Guardian Phone</label>
                  <Input type="text" placeholder="Guardian Phone" value={editGuardianPhone} onChange={(e) => setEditGuardianPhone(e.target.value)} className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs py-2.5" />
                </div>
              </div>
            </div>

            <DialogFooter className="mt-6 border-t border-border/10 pt-4 gap-2">
              <Button type="button" variant="ghost" onClick={() => setEditOpen(false)} className="rounded-xl text-xs font-semibold cursor-pointer">Cancel</Button>
              {(() => {
                const isDisabled = updateMutation.isPending || !editName;
                if (isDisabled) {
                  return (
                    <Tooltip>
                      <TooltipTrigger render={<Button type="submit" disabled className="rounded-xl text-xs font-semibold bg-violet-600 text-white px-5 opacity-50 cursor-not-allowed" />}>
                        Save Changes
                      </TooltipTrigger>
                      <TooltipContent>Full Name is required</TooltipContent>
                    </Tooltip>
                  );
                }
                return (
                  <Button type="submit" className="rounded-xl text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white cursor-pointer px-5">
                    Save Changes
                  </Button>
                );
              })()}
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* DELETE CONFIRM DIALOG */}
      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Remove Student?"
        description={`Are you sure you want to remove "${selectedStudent?.profiles?.name || ""}"? This will permanently delete their account and records.`}
        onConfirm={handleDelete}
        isLoading={deleteMutation.isPending}
        variant="destructive"
      />
    </motion.div>
  );
}
