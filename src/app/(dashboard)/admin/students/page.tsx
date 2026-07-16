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
  Building,
  Calendar,
  AlertCircle,
  Eye,
  EyeOff,
  Copy,
} from "lucide-react";
import { useStudents, useCreateStudent, useUpdateStudent, useDeleteStudent } from "@/lib/hooks/use-students";
import { generateStudentId } from "@/lib/utils/nanoid";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import bcrypt from "bcryptjs";

export default function AdminStudentsPage() {
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("ALL");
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
  const [rollNumber, setRollNumber] = useState("");
  const [enrollmentNumber, setEnrollmentNumber] = useState("");
  const [department, setDepartment] = useState("BCA");
  const [academicYear, setAcademicYear] = useState("Third Year");
  const [phone, setPhone] = useState("");
  const [guardianName, setGuardianName] = useState("");
  const [guardianPhone, setGuardianPhone] = useState("");

  // Queries & Mutations
  const { data: students, isLoading } = useStudents({
    department: departmentFilter === "ALL" ? undefined : departmentFilter,
    academicYear: yearFilter === "ALL" ? undefined : yearFilter,
    search: search || undefined,
  });

  const createMutation = useCreateStudent();
  const updateMutation = useUpdateStudent();
  const deleteMutation = useDeleteStudent();

  const handleOpenCreate = () => {
    setName("");
    setPassword("Student@123"); // default password
    setConfirmPassword("Student@123");
    setShowPassword(false);
    setRollNumber("");
    setEnrollmentNumber(`ENR-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`);
    setDepartment("BCA");
    setAcademicYear("Third Year");
    setPhone("");
    setGuardianName("");
    setGuardianPhone("");
    setCreateOpen(true);
  };

  const handleOpenEdit = (student: any) => {
    setSelectedStudent(student);
    setName(student.profiles?.name || "");
    setRollNumber(student.roll_number || "");
    setEnrollmentNumber(student.enrollment_number || "");
    setDepartment(student.department || "BCA");
    setAcademicYear(student.academic_year || "Third Year");
    setPhone(student.phone || "");
    setGuardianName(student.guardian_name || "");
    setGuardianPhone(student.guardian_phone || "");
    setEditOpen(true);
  };

  const handleOpenDelete = (student: any) => {
    setSelectedStudent(student);
    setDeleteOpen(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !password || !rollNumber || !enrollmentNumber) {
      toast.error("Please fill in all required fields.");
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
        roll_number: rollNumber,
        enrollment_number: enrollmentNumber,
        department,
        academic_year: academicYear,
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
    if (!name) {
      toast.error("Name is required.");
      return;
    }

    updateMutation.mutate(
      {
        id: selectedStudent.id,
        name,
        phone,
        guardian_name: guardianName,
        guardian_phone: guardianPhone,
        department,
        academic_year: academicYear,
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

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Manage Students</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Live database management for SVICA student directory.
          </p>
        </div>
        <Button
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold shadow-lg shadow-violet-500/25 cursor-pointer"
        >
          <Plus className="h-4.5 w-4.5" />
          Enroll Student
        </Button>
      </div>

      {/* Filter and Search Bar */}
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
          <Select value={departmentFilter} onValueChange={(val) => setDepartmentFilter(val || "ALL")}>
            <SelectTrigger className="w-[140px] border-border/40 rounded-xl bg-background/50 text-xs">
              <SelectValue placeholder="Department" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-border/40">
              <SelectItem value="ALL">All Depts</SelectItem>
              <SelectItem value="BCA">BCA</SelectItem>
              <SelectItem value="BSc IT">BSc IT</SelectItem>
            </SelectContent>
          </Select>

          <Select value={yearFilter} onValueChange={(val) => setYearFilter(val || "ALL")}>
            <SelectTrigger className="w-[140px] border-border/40 rounded-xl bg-background/50 text-xs">
              <SelectValue placeholder="Academic Year" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-border/40">
              <SelectItem value="ALL">All Years</SelectItem>
              <SelectItem value="First Year">First Year</SelectItem>
              <SelectItem value="Second Year">Second Year</SelectItem>
              <SelectItem value="Third Year">Third Year</SelectItem>
              <SelectItem value="Fourth Year">Fourth Year</SelectItem>
            </SelectContent>
          </Select>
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
                <th className="p-4">Department / Year</th>
                <th className="p-4">Contact</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/10 font-medium">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground/50" />
                  </td>
                </tr>
              ) : !students || students.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-muted-foreground italic">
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
                      <div className="text-[10px] text-muted-foreground mt-0.5">{student.academic_year}</div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <Phone className="h-3 w-3 shrink-0" />
                        <span>{student.phone || "—"}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      {student.profiles?.is_active ? (
                        <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 hover:bg-emerald-500/20 text-[9px] font-bold">
                          <UserCheck className="h-3 w-3 mr-1" /> Active
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="bg-rose-500/10 text-rose-500 border-rose-500/20 hover:bg-rose-500/20 text-[9px] font-bold">
                          <UserX className="h-3 w-3 mr-1" /> Inactive
                        </Badge>
                      )}
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-2">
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

      {/* CREATE DIALOG */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-xl rounded-2xl border-border/40 bg-card/95 backdrop-blur-xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold">Enroll Student</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground mt-1">
              Add a new student profile and system login to Academy Ledger.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreate} className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Full Name *</label>
                <Input
                  type="text"
                  required
                  placeholder="e.g. Vicky Pandey"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs"
                />
              </div>

              <div className="space-y-1.5 col-span-2">
                <label className="text-xs font-semibold">Password *</label>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="Enter or generate password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs font-mono pr-20"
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
              </div>

              <div className="space-y-1.5 col-span-2">
                <label className="text-xs font-semibold">Confirm Password *</label>
                <div className="flex gap-2">
                  <Input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="Confirm password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs font-mono flex-1"
                  />
                  <Button type="button" variant="outline" className="text-xs cursor-pointer" onClick={generateRandomPassword}>
                    Generate
                  </Button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Roll Number *</label>
                <Input
                  type="text"
                  required
                  placeholder="e.g. BCA-22-001"
                  value={rollNumber}
                  onChange={(e) => setRollNumber(e.target.value)}
                  className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Enrollment Number *</label>
                <Input
                  type="text"
                  required
                  placeholder="e.g. ENR-2026-001"
                  value={enrollmentNumber}
                  onChange={(e) => setEnrollmentNumber(e.target.value)}
                  className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Department *</label>
                <Select value={department} onValueChange={(val) => setDepartment(val || "BCA")}>
                  <SelectTrigger className="rounded-xl border-border/40 bg-background/50 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-border/40">
                    <SelectItem value="BCA">BCA</SelectItem>
                    <SelectItem value="BSc IT">BSc IT</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Academic Year *</label>
                <Select value={academicYear} onValueChange={(val) => setAcademicYear(val || "Third Year")}>
                  <SelectTrigger className="rounded-xl border-border/40 bg-background/50 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-border/40">
                    <SelectItem value="First Year">First Year</SelectItem>
                    <SelectItem value="Second Year">Second Year</SelectItem>
                    <SelectItem value="Third Year">Third Year</SelectItem>
                    <SelectItem value="Fourth Year">Fourth Year</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Phone Number</label>
                <Input
                  type="text"
                  placeholder="e.g. +91 9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Guardian Name</label>
                <Input
                  type="text"
                  placeholder="Parent or guardian name"
                  value={guardianName}
                  onChange={(e) => setGuardianName(e.target.value)}
                  className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Guardian Contact</label>
                <Input
                  type="text"
                  placeholder="Parent or guardian phone"
                  value={guardianPhone}
                  onChange={(e) => setGuardianPhone(e.target.value)}
                  className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs"
                />
              </div>
            </div>

            <DialogFooter className="mt-4 gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setCreateOpen(false)}
                className="rounded-xl text-xs font-semibold cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createMutation.isPending}
                className="rounded-xl text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white cursor-pointer"
              >
                {createMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Enroll Student
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* EDIT DIALOG */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-xl rounded-2xl border-border/40 bg-card/95 backdrop-blur-xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold">Edit Student Details</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground mt-1">
              Modify profiles, guardian contact, stream, and class.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleEdit} className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5 col-span-2">
                <label className="text-xs font-semibold">Full Name *</label>
                <Input
                  type="text"
                  required
                  placeholder="e.g. Vicky Pandey"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Roll Number (Read-only)</label>
                <Input
                  type="text"
                  disabled
                  value={rollNumber}
                  className="rounded-xl border-border/40 bg-background/30 text-xs font-mono cursor-not-allowed opacity-75"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Enrollment Number (Read-only)</label>
                <Input
                  type="text"
                  disabled
                  value={enrollmentNumber}
                  className="rounded-xl border-border/40 bg-background/30 text-xs font-mono cursor-not-allowed opacity-75"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Department *</label>
                <Select value={department} onValueChange={(val) => setDepartment(val || "BCA")}>
                  <SelectTrigger className="rounded-xl border-border/40 bg-background/50 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-border/40">
                    <SelectItem value="BCA">BCA</SelectItem>
                    <SelectItem value="BSc IT">BSc IT</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Academic Year *</label>
                <Select value={academicYear} onValueChange={(val) => setAcademicYear(val || "Third Year")}>
                  <SelectTrigger className="rounded-xl border-border/40 bg-background/50 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-border/40">
                    <SelectItem value="First Year">First Year</SelectItem>
                    <SelectItem value="Second Year">Second Year</SelectItem>
                    <SelectItem value="Third Year">Third Year</SelectItem>
                    <SelectItem value="Fourth Year">Fourth Year</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Phone Number</label>
                <Input
                  type="text"
                  placeholder="e.g. +91 9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Guardian Name</label>
                <Input
                  type="text"
                  placeholder="Parent or guardian name"
                  value={guardianName}
                  onChange={(e) => setGuardianName(e.target.value)}
                  className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs"
                />
              </div>

              <div className="space-y-1.5 col-span-2">
                <label className="text-xs font-semibold">Guardian Contact</label>
                <Input
                  type="text"
                  placeholder="Parent or guardian phone"
                  value={guardianPhone}
                  onChange={(e) => setGuardianPhone(e.target.value)}
                  className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs"
                />
              </div>
            </div>

            <DialogFooter className="mt-4 gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setEditOpen(false)}
                className="rounded-xl text-xs font-semibold cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={updateMutation.isPending}
                className="rounded-xl text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white cursor-pointer"
              >
                {updateMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Changes
              </Button>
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
