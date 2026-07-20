"use client";

import { useState, useEffect } from "react";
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
  Building,
  Calendar,
  AlertCircle,
  Eye,
  EyeOff,
  Copy,
  CalendarCheck,
} from "lucide-react";
import { useStudents, useCreateStudent, useUpdateStudent, useDeleteStudent } from "@/lib/hooks/use-students";
import { useAcademicSetup } from "@/lib/hooks/use-data";
import { generateStudentId } from "@/lib/utils/nanoid";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { toast } from "sonner";
import Link from "next/link";

export default function AdminStudentsPage() {
  const [search, setSearch] = useState("");
  
  // Filter states
  const [deptFilter, setDeptFilter] = useState("ALL");
  const [courseFilter, setCourseFilter] = useState("ALL");
  const [yearFilter, setYearFilter] = useState("ALL");

  // Dialog states
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<any>(null);

  // Form states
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

  // Queries
  const { data: academicSetup, isLoading: setupLoading } = useAcademicSetup();
  const { data: students, isLoading: studentsLoading } = useStudents({
    department: deptFilter === "ALL" ? undefined : deptFilter,
    course: courseFilter === "ALL" ? undefined : courseFilter,
    academicYear: yearFilter === "ALL" ? undefined : yearFilter,
    search: search || undefined,
  });

  const createMutation = useCreateStudent();
  const updateMutation = useUpdateStudent();
  const deleteMutation = useDeleteStudent();

  // Reset dependent selections in cascade
  useEffect(() => {
    setTimeout(() => {
      setSelectedCourse("");
      setSelectedSem("");
      setSelectedSec("");
      setSelectedBatch("");
    }, 0);
  }, [selectedDept]);

  useEffect(() => {
    setTimeout(() => {
      setSelectedSem("");
      setSelectedSec("");
      setSelectedBatch("");
    }, 0);
  }, [selectedCourse, selectedYear]);

  useEffect(() => {
    setTimeout(() => {
      setSelectedSec("");
      setSelectedBatch("");
    }, 0);
  }, [selectedSem]);

  useEffect(() => {
    setTimeout(() => {
      setSelectedBatch("");
    }, 0);
  }, [selectedSec]);

  // Derived filter options
  const deptOptions = (academicSetup?.departments || []).map((d: any) => ({
    value: d._id,
    label: d.code,
  }));

  const courseOptions = (academicSetup?.courses || [])
    .filter((c: any) => !selectedDept || c.department === selectedDept)
    .map((c: any) => ({
      value: c._id,
      label: c.code,
    }));

  const yearOptions = (academicSetup?.academicYears || []).map((y: any) => ({
    value: y._id,
    label: y.name,
  }));

  const semesterOptions = (academicSetup?.semesters || [])
    .filter((s: any) => {
      const matchCourse = !selectedCourse || s.course === selectedCourse;
      const matchYear = !selectedYear || s.academicYear === selectedYear;
      return matchCourse && matchYear;
    })
    .map((s: any) => ({
      value: s._id,
      label: s.name,
    }));

  const sectionOptions = (academicSetup?.sections || [])
    .filter((s: any) => !selectedSem || s.semester === selectedSem)
    .map((s: any) => ({
      value: s._id,
      label: s.name,
    }));

  const batchOptions = (academicSetup?.batches || [])
    .filter((b: any) => !selectedSec || b.section === selectedSec)
    .map((b: any) => ({
      value: b._id,
      label: b.name,
    }));

  const handleOpenCreate = () => {
    setName("");
    setPassword("");
    setConfirmPassword("");
    setShowPassword(false);
    setRollNumber("");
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
    setName(student.profiles?.name || "");
    setRollNumber(student.roll_number || "");
    setEnrollmentNumber(student.enrollment_number || "");
    setPhone(student.phone || "");
    setGuardianName(student.guardian_name || "");
    setGuardianPhone(student.guardian_phone || "");
    
    setSelectedDept(student.department_id || "");
    setSelectedCourse(student.course_id || "");
    setSelectedYear(student.academic_year_id || "");
    setSelectedSem(student.semester_id || "");
    setSelectedSec(student.section_id || "");
    setSelectedBatch(student.batch_id || "");
    
    setEditOpen(true);
  };

  const handleOpenDelete = (student: any) => {
    setSelectedStudent(student);
    setDeleteOpen(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !password || !rollNumber || !enrollmentNumber || !selectedDept || !selectedCourse || !selectedYear || !selectedSem || !selectedSec || !selectedBatch) {
      toast.error("Please fill in all required fields and dynamic selectors.");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    const id = generateStudentId();

    createMutation.mutate(
      {
        id,
        name,
        password,
        roll_number: rollNumber.trim().toUpperCase(),
        enrollment_number: enrollmentNumber.trim().toUpperCase(),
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
      {
        onSuccess: () => {
          setCreateOpen(false);
        },
      }
    );
  };

  const handleEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !selectedDept || !selectedCourse || !selectedYear || !selectedSem || !selectedSec || !selectedBatch) {
      toast.error("All dynamic selectors are required.");
      return;
    }

    updateMutation.mutate(
      {
        id: selectedStudent.id,
        name,
        phone,
        guardian_name: guardianName,
        guardian_phone: guardianPhone,
        department: selectedDept,
        course: selectedCourse,
        academic_year: selectedYear,
        semester: selectedSem,
        section: selectedSec,
        batch: selectedBatch,
      },
      {
        onSuccess: () => {
          setEditOpen(false);
        },
      }
    );
  };

  const generateRandomPassword = () => {
    const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
    let genPassword = "";
    for (let i = 0, n = charset.length; i < 10; ++i) {
      genPassword += charset.charAt(Math.floor(Math.random() * n));
    }
    setPassword(genPassword);
    setConfirmPassword(genPassword);
  };

  const copyCredentials = () => {
    const creds = `Enrollment Number:\n${enrollmentNumber}\n\nPassword:\n${password}`;
    navigator.clipboard.writeText(creds).then(() => {
      toast.success("Credentials copied to clipboard!");
    });
  };

  const handleDelete = () => {
    if (!selectedStudent) return;
    deleteMutation.mutate(selectedStudent.id, {
      onSuccess: () => {
        setDeleteOpen(false);
      },
    });
  };

  const loading = studentsLoading || setupLoading;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 animate-fade-in"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Manage Students</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Live database management for SVICA student directory.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/admin/students/profile">
            <Button
              variant="outline"
              className="inline-flex items-center gap-2 rounded-xl border-blue-500/30 text-blue-400 hover:bg-blue-500/10 font-semibold cursor-pointer"
            >
              <UserCheck className="h-4.5 w-4.5" />
              Student Profile Card
            </Button>
          </Link>

          <Button
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold shadow-lg shadow-violet-500/25 cursor-pointer"
          >
            <Plus className="h-4.5 w-4.5" />
            Enroll Student
          </Button>
        </div>

      </div>

      {/* Dynamic Filter Panel */}
      <div className="flex flex-col md:flex-row md:items-center gap-4 bg-card/45 border border-border/20 p-4 rounded-2xl backdrop-blur-md">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search by name, email, roll number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 border-border/40 rounded-xl bg-background/50 focus-visible:ring-violet-500/20 text-xs"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <SearchableSelect
            options={[{ value: "ALL", label: "All Depts" }, ...deptOptions]}
            value={deptFilter}
            onValueChange={setDeptFilter}
            placeholder="Filter Department"
            isLoading={setupLoading}
            className="w-[140px]"
          />

          <SearchableSelect
            options={[{ value: "ALL", label: "All Courses" }, ...(academicSetup?.courses || [])
              .filter((c: any) => deptFilter === "ALL" || c.department === deptFilter)
              .map((c: any) => ({ value: c._id, label: c.code }))]}
            value={courseFilter}
            onValueChange={setCourseFilter}
            placeholder="Filter Course"
            isLoading={setupLoading}
            className="w-[140px]"
          />

          <SearchableSelect
            options={[{ value: "ALL", label: "All Years" }, ...yearOptions]}
            value={yearFilter}
            onValueChange={setYearFilter}
            placeholder="Filter Year"
            isLoading={setupLoading}
            className="w-[140px]"
          />
        </div>
      </div>

      {/* Students Data Grid */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border/20 text-muted-foreground font-semibold select-none">
                <th className="p-4">Roll Number</th>
                <th className="p-4">Enrollment Number</th>
                <th className="p-4">Name</th>
                <th className="p-4">Department / Course</th>
                <th className="p-4">Year / Semester</th>
                <th className="p-4">Section / Batch</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/10 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground/50" />
                  </td>
                </tr>
              ) : !students || students.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-muted-foreground italic">
                    No students found matching current filters.
                  </td>
                </tr>
              ) : (
                students.map((student: any) => (
                  <tr key={student.id} className="hover:bg-muted/5 transition-colors">
                    <td className="p-4 font-mono font-bold text-foreground">{student.roll_number}</td>
                    <td className="p-4 text-muted-foreground font-mono">{student.enrollment_number}</td>
                    <td className="p-4">
                      <div className="font-bold text-foreground">{student.profiles?.name}</div>
                      <div className="text-[10px] text-muted-foreground font-medium flex items-center gap-1 mt-0.5">
                        <Mail className="h-3 w-3" /> {student.profiles?.email}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="font-semibold">{student.department}</div>
                      <div className="text-[10px] text-muted-foreground mt-0.5">{student.course || "—"}</div>
                    </td>
                    <td className="p-4">
                      <div className="font-semibold">{student.academic_year}</div>
                      <div className="text-[10px] text-muted-foreground mt-0.5">{student.semester || "—"}</div>
                    </td>
                    <td className="p-4">
                      <div className="font-semibold">Sec {student.section || "—"}</div>
                      <div className="text-[10px] text-muted-foreground mt-0.5">{student.batch || "—"}</div>
                    </td>
                    <td className="p-4">
                      {student.profiles?.is_active ? (
                        <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 hover:bg-emerald-500/20 text-[9px] font-bold">
                          <UserCheck className="h-3.5 w-3.5 mr-1" /> Active
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="bg-rose-500/10 text-rose-500 border-rose-500/20 hover:bg-rose-500/20 text-[9px] font-bold">
                          <UserX className="h-3.5 w-3.5 mr-1" /> Inactive
                        </Badge>
                      )}
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <Link
                          href={`/admin/student-attendance?studentId=${student.id}&studentName=${encodeURIComponent(student.profiles?.name || "")}`}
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
                          onClick={() => handleOpenEdit(student)}
                          className="h-7 w-7 rounded-lg hover:bg-muted/80 text-muted-foreground hover:text-foreground cursor-pointer"
                        >
                          <Edit className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenDelete(student)}
                          className="h-7 w-7 rounded-lg hover:bg-rose-500/10 text-muted-foreground hover:text-rose-500 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ENROLL STUDENT DIALOG (Redesigned Wide Modal Grid) */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-3xl rounded-2xl border-border/40 bg-card/95 backdrop-blur-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Enroll Student</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground mt-1">
              Enroll a new student and generate system credentials linked dynamically to academic configurations.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreate} className="space-y-6 py-2">
            <div className="space-y-6">
              
              {/* Personal Details — Top Section */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-violet-500 uppercase tracking-wider border-b border-border/10 pb-1">Personal Details</h3>
                
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Full Name *</label>
                  <Input
                    type="text"
                    required
                    placeholder="Student Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs py-2.5"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Roll Number *</label>
                    <Input
                      type="text"
                      required
                      placeholder="e.g. BCA-22-001"
                      value={rollNumber}
                      onChange={(e) => setRollNumber(e.target.value)}
                      className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs font-mono py-2.5"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Enrollment Number *</label>
                    <Input
                      type="text"
                      disabled
                      value={enrollmentNumber}
                      className="rounded-xl border-border/40 bg-background/30 text-xs font-mono cursor-not-allowed opacity-75 py-2.5"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Password *</label>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      required
                      placeholder="e.g. teacher@123"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs font-mono pr-20 py-2.5"
                    />
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                      <Button type="button" variant="ghost" size="icon" className="h-6 w-6 cursor-pointer" onClick={() => setShowPassword(!showPassword)}>
                        {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      </Button>
                      <Button type="button" variant="ghost" size="icon" className="h-6 w-6 cursor-pointer text-violet-500 hover:text-violet-600" onClick={copyCredentials} title="Copy Credentials">
                        <Copy className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                  <div className="text-right mt-1">
                    <button type="button" className="text-[10px] text-violet-500 font-bold hover:underline" onClick={generateRandomPassword}>
                      Generate Secure Password
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Confirm Password *</label>
                  <div className="relative">
                    <Input
                      type={showConfirmPassword ? "text" : "password"}
                      required
                      placeholder="e.g. teacher@123"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs font-mono py-2.5 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {confirmPassword && password !== confirmPassword && (
                    <p className="text-[11px] text-rose-500 font-medium mt-1">Passwords do not match</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Phone Number</label>
                  <Input
                    type="text"
                    placeholder="e.g. +91 9876543210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs py-2.5"
                  />
                </div>
              </div>

              {/* Academic Assignment — Bottom Section */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-violet-500 uppercase tracking-wider border-b border-border/10 pb-1">Academic Assignment</h3>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Department *</label>
                    <SearchableSelect
                      options={deptOptions}
                      value={selectedDept}
                      onValueChange={setSelectedDept}
                      placeholder="-- Select Department --"
                      isLoading={setupLoading}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Course *</label>
                    <SearchableSelect
                      options={courseOptions}
                      value={selectedCourse}
                      onValueChange={setSelectedCourse}
                      placeholder={selectedDept ? "-- Select Course --" : "Select Department first..."}
                      isLoading={setupLoading}
                      disabled={!selectedDept}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Academic Year *</label>
                    <SearchableSelect
                      options={yearOptions}
                      value={selectedYear}
                      onValueChange={setSelectedYear}
                      placeholder="-- Select Year --"
                      isLoading={setupLoading}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Semester *</label>
                    <SearchableSelect
                      options={semesterOptions}
                      value={selectedSem}
                      onValueChange={setSelectedSem}
                      placeholder={selectedCourse && selectedYear ? "-- Select Sem --" : "Select setup..."}
                      isLoading={setupLoading}
                      disabled={!selectedCourse || !selectedYear}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Section *</label>
                    <SearchableSelect
                      options={sectionOptions}
                      value={selectedSec}
                      onValueChange={setSelectedSec}
                      placeholder={selectedSem ? "-- Select Section --" : "Select Sem first..."}
                      isLoading={setupLoading}
                      disabled={!selectedSem}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Batch *</label>
                    <SearchableSelect
                      options={batchOptions}
                      value={selectedBatch}
                      onValueChange={setSelectedBatch}
                      placeholder={selectedSec ? "-- Select Batch --" : "Select Section first..."}
                      isLoading={setupLoading}
                      disabled={!selectedSec}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Guardian Name</label>
                  <Input
                    type="text"
                    placeholder="Guardian Name"
                    value={guardianName}
                    onChange={(e) => setGuardianName(e.target.value)}
                    className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs py-2.5"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Guardian Phone</label>
                  <Input
                    type="text"
                    placeholder="Guardian Phone"
                    value={guardianPhone}
                    onChange={(e) => setGuardianPhone(e.target.value)}
                    className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs py-2.5"
                  />
                </div>
              </div>

            </div>

            <DialogFooter className="mt-6 border-t border-border/10 pt-4 gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setCreateOpen(false)}
                className="rounded-xl text-xs font-semibold cursor-pointer"
              >
                Cancel
              </Button>
              {(() => {
                const isDisabled = createMutation.isPending || !name || !rollNumber || !password || !confirmPassword || !selectedDept || !selectedCourse || !selectedYear || !selectedSem || !selectedSec || !selectedBatch || password !== confirmPassword;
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

                const tooltipMsg = missingFields.length > 0
                  ? `Missing: ${missingFields.join(", ")}`
                  : "";

                if (isDisabled) {
                  return (
                    <Tooltip>
                      <TooltipTrigger render={<Button
                        type="submit"
                        disabled
                        className="rounded-xl text-xs font-semibold bg-violet-600 text-white px-5 opacity-50 cursor-not-allowed"
                      />}>
                        {createMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Enroll Student
                      </TooltipTrigger>
                      <TooltipContent>{tooltipMsg}</TooltipContent>
                    </Tooltip>
                  );
                }

                return (
                  <Button
                    type="submit"
                    className="rounded-xl text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white cursor-pointer px-5"
                  >
                    Enroll Student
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
              Modify personal details, guardian contacts, and department setup references.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleEdit} className="space-y-6 py-2">
            <div className="space-y-6">
              
              {/* Personal Details — Top Section */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-violet-500 uppercase tracking-wider border-b border-border/10 pb-1">Personal Details</h3>
                
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Full Name *</label>
                  <Input
                    type="text"
                    required
                    placeholder="e.g. Vicky Pandey"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs py-2.5"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Roll Number</label>
                    <Input
                      type="text"
                      disabled
                      value={rollNumber}
                      className="rounded-xl border-border/40 bg-background/30 text-xs font-mono cursor-not-allowed opacity-75 py-2.5"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Enrollment Number</label>
                    <Input
                      type="text"
                      disabled
                      value={enrollmentNumber}
                      className="rounded-xl border-border/40 bg-background/30 text-xs font-mono cursor-not-allowed opacity-75 py-2.5"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Phone Number</label>
                  <Input
                    type="text"
                    placeholder="e.g. +91 9876543210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs py-2.5"
                  />
                </div>
              </div>

              {/* Academic Assignment — Bottom Section */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-violet-500 uppercase tracking-wider border-b border-border/10 pb-1">Academic Assignment</h3>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Department *</label>
                    <SearchableSelect
                      options={deptOptions}
                      value={selectedDept}
                      onValueChange={setSelectedDept}
                      placeholder="-- Select Department --"
                      isLoading={setupLoading}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Course *</label>
                    <SearchableSelect
                      options={courseOptions}
                      value={selectedCourse}
                      onValueChange={setSelectedCourse}
                      placeholder={selectedDept ? "-- Select Course --" : "Select Department first..."}
                      isLoading={setupLoading}
                      disabled={!selectedDept}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Academic Year *</label>
                    <SearchableSelect
                      options={yearOptions}
                      value={selectedYear}
                      onValueChange={setSelectedYear}
                      placeholder="-- Select Year --"
                      isLoading={setupLoading}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Semester *</label>
                    <SearchableSelect
                      options={semesterOptions}
                      value={selectedSem}
                      onValueChange={setSelectedSem}
                      placeholder={selectedCourse && selectedYear ? "-- Select Sem --" : "Select setup..."}
                      isLoading={setupLoading}
                      disabled={!selectedCourse || !selectedYear}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Section *</label>
                    <SearchableSelect
                      options={sectionOptions}
                      value={selectedSec}
                      onValueChange={setSelectedSec}
                      placeholder={selectedSem ? "-- Select Section --" : "Select Sem first..."}
                      isLoading={setupLoading}
                      disabled={!selectedSem}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Batch *</label>
                    <SearchableSelect
                      options={batchOptions}
                      value={selectedBatch}
                      onValueChange={setSelectedBatch}
                      placeholder={selectedSec ? "-- Select Batch --" : "Select Section first..."}
                      isLoading={setupLoading}
                      disabled={!selectedSec}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Guardian Name</label>
                  <Input
                    type="text"
                    placeholder="Guardian Name"
                    value={guardianName}
                    onChange={(e) => setGuardianName(e.target.value)}
                    className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs py-2.5"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Guardian Phone</label>
                  <Input
                    type="text"
                    placeholder="Guardian Phone"
                    value={guardianPhone}
                    onChange={(e) => setGuardianPhone(e.target.value)}
                    className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs py-2.5"
                  />
                </div>
              </div>

            </div>

            <DialogFooter className="mt-6 border-t border-border/10 pt-4 gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setEditOpen(false)}
                className="rounded-xl text-xs font-semibold cursor-pointer"
              >
                Cancel
              </Button>
              {(() => {
                const isDisabled = updateMutation.isPending || !name || !selectedDept || !selectedCourse || !selectedYear || !selectedSem || !selectedSec || !selectedBatch;
                const missingFields: string[] = [];
                if (!name) missingFields.push("Full Name");
                if (!selectedDept) missingFields.push("Department");
                if (!selectedCourse) missingFields.push("Course");
                if (!selectedYear) missingFields.push("Academic Year");
                if (!selectedSem) missingFields.push("Semester");
                if (!selectedSec) missingFields.push("Section");
                if (!selectedBatch) missingFields.push("Batch");

                const tooltipMsg = missingFields.length > 0
                  ? `Missing: ${missingFields.join(", ")}`
                  : "";

                if (isDisabled) {
                  return (
                    <Tooltip>
                      <TooltipTrigger render={<Button
                        type="submit"
                        disabled
                        className="rounded-xl text-xs font-semibold bg-violet-600 text-white px-5 opacity-50 cursor-not-allowed"
                      />}>
                        {updateMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save Changes
                      </TooltipTrigger>
                      <TooltipContent>{tooltipMsg}</TooltipContent>
                    </Tooltip>
                  );
                }

                return (
                  <Button
                    type="submit"
                    className="rounded-xl text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white cursor-pointer px-5"
                  >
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
        title="Delete Student Profile?"
        description={`Are you absolutely sure you want to delete the student profile for "${selectedStudent?.profiles?.name || ""}"? This will permanently remove their records, attendance logs, and system credentials from SVICA.`}
        onConfirm={handleDelete}
        isLoading={deleteMutation.isPending}
        variant="destructive"
      />
    </motion.div>
  );
}
