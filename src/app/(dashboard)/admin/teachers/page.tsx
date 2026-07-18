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
  GraduationCap,
  Award,
  BookOpen,
  Eye,
  EyeOff,
} from "lucide-react";
import { useTeachers, useCreateTeacher, useUpdateTeacher, useDeleteTeacher } from "@/lib/hooks/use-teachers";
import { useSubjects } from "@/lib/hooks/use-attendance";
import { useAcademicSetup } from "@/lib/hooks/use-data";
import { generateTeacherId } from "@/lib/utils/nanoid";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import bcrypt from "bcryptjs";

export default function AdminTeachersPage() {
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("ALL");

  // Dialog states
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<any>(null);

  // Form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [qualification, setQualification] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [designation, setDesignation] = useState("");
  const [phone, setPhone] = useState("");
  const [joiningDate, setJoiningDate] = useState("");
  const [status, setStatus] = useState("ACTIVE");

  // Multiple selection arrays
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [selectedDept, setSelectedDept] = useState("");
  const [selectedCourses, setSelectedCourses] = useState<string[]>([]);
  const [selectedYears, setSelectedYears] = useState<string[]>([]);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);

  // Search lists
  const [subjectSearch, setSubjectSearch] = useState("");

  // Weak password check
  const weakPasswords = ["teacher@123", "password", "123456", "admin@123", "student@123", "password123", "qwerty", "letmein", "welcome", "monkey"];
  const isWeakPassword = weakPasswords.includes(password.toLowerCase());

  // Queries
  const { data: academicSetup, isLoading: setupLoading } = useAcademicSetup();
  const { data: allSubjects, isLoading: subjectsLoading } = useSubjects({ activeOnly: false });
  const { data: teachers, isLoading: teachersLoading } = useTeachers({
    department: departmentFilter === "ALL" ? undefined : departmentFilter,
    search: search || undefined,
  });

  const createMutation = useCreateTeacher();
  const updateMutation = useUpdateTeacher();
  const deleteMutation = useDeleteTeacher();

  const handleOpenCreate = () => {
    setName("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setEmployeeId(`EMP-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`);
    setQualification("");
    setSpecialization("");
    setDesignation("Assistant Professor");
    setPhone("");
    setJoiningDate(new Date().toISOString().split("T")[0]);
    setStatus("ACTIVE");
    
    setSelectedDept("");
    setSelectedCourses([]);
    setSelectedYears([]);
    setSelectedSubjects([]);
    setSubjectSearch("");
    setShowPassword(false);
    setShowConfirmPassword(false);
    
    setCreateOpen(true);
  };

  const handleOpenEdit = (teacher: any) => {
    setSelectedTeacher(teacher);
    setName(teacher.profiles?.name || "");
    setEmail(teacher.profiles?.email || "");
    setEmployeeId(teacher.employee_id || "");
    setQualification(teacher.qualification || "");
    setSpecialization(teacher.specialization || "");
    setDesignation(teacher.designation || "Assistant Professor");
    setPhone(teacher.phone || "");
    setJoiningDate(teacher.joining_date ? new Date(teacher.joining_date).toISOString().split("T")[0] : "");
    setStatus(teacher.status || "ACTIVE");
    
    setSelectedDept(teacher.department_id || "");
    setSelectedCourses(teacher.course_ids || []);
    setSelectedYears(teacher.academic_year_ids || []);
    setSelectedSubjects(teacher.subject_ids || []);
    setSubjectSearch("");
    
    setEditOpen(true);
  };

  const handleOpenDelete = (teacher: any) => {
    setSelectedTeacher(teacher);
    setDeleteOpen(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password || !confirmPassword || !employeeId || !selectedDept) {
      toast.error("Please fill in all required fields.");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    const id = generateTeacherId();
    const password_hash = bcrypt.hashSync(password, 10);

    createMutation.mutate(
      {
        id,
        name,
        email: email.trim().toLowerCase(),
        password_hash,
        employee_id: employeeId.trim().toUpperCase(),
        department: selectedDept,
        courses: selectedCourses,
        academic_years: selectedYears,
        subjects: selectedSubjects,
        qualification,
        specialization,
        designation,
        phone: phone || undefined,
        joining_date: joiningDate || undefined,
        status,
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
    if (!name || !email || !selectedDept) {
      toast.error("Name, Email, and Department are required.");
      return;
    }

    updateMutation.mutate(
      {
        id: selectedTeacher.id,
        name,
        email: email.trim().toLowerCase(),
        phone,
        department: selectedDept,
        courses: selectedCourses,
        academic_years: selectedYears,
        subjects: selectedSubjects,
        qualification,
        specialization,
        designation,
        status,
      },
      {
        onSuccess: () => {
          setEditOpen(false);
        },
      }
    );
  };

  const toggleCourse = (courseId: string) => {
    setSelectedCourses((prev) =>
      prev.includes(courseId) ? prev.filter((id) => id !== courseId) : [...prev, courseId]
    );
  };

  const toggleYear = (yearId: string) => {
    setSelectedYears((prev) =>
      prev.includes(yearId) ? prev.filter((id) => id !== yearId) : [...prev, yearId]
    );
  };

  const toggleSubject = (subId: string) => {
    setSelectedSubjects((prev) =>
      prev.includes(subId) ? prev.filter((id) => id !== subId) : [...prev, subId]
    );
  };

  const handleDelete = () => {
    if (!selectedTeacher) return;
    deleteMutation.mutate(selectedTeacher.id, {
      onSuccess: () => {
        setDeleteOpen(false);
      },
    });
  };

  // Options lists
  const deptOptions = (academicSetup?.departments || []).map((d: any) => ({
    value: d._id,
    label: d.code,
  }));

  const filteredSubjectsList = (allSubjects || []).filter((sub: any) => {
    // Filter subjects by selected department if any
    const matchDept = !selectedDept || sub.department_id === selectedDept;
    const matchSearch =
      sub.name.toLowerCase().includes(subjectSearch.toLowerCase()) ||
      sub.code.toLowerCase().includes(subjectSearch.toLowerCase());
    return matchDept && matchSearch;
  });

  const loading = teachersLoading || setupLoading || subjectsLoading;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 animate-fade-in"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Manage Teachers</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Live database management for SVICA faculty directory.
          </p>
        </div>
        <Button
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold shadow-lg shadow-violet-500/25 cursor-pointer"
        >
          <Plus className="h-4.5 w-4.5" />
          Add Faculty
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center gap-4 bg-card/45 border border-border/20 p-4 rounded-2xl backdrop-blur-md">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search by name, email, employee ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 border-border/40 rounded-xl bg-background/50 focus-visible:ring-violet-500/20 text-xs"
          />
        </div>

        <div className="flex items-center gap-3">
          <SearchableSelect
            options={[{ value: "ALL", label: "All Depts" }, ...deptOptions]}
            value={departmentFilter}
            onValueChange={setDepartmentFilter}
            placeholder="Filter Department"
            isLoading={setupLoading}
            className="w-[140px]"
          />
        </div>
      </div>

      {/* Faculty Data Grid */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border/20 text-muted-foreground font-semibold select-none">
                <th className="p-4">Employee ID</th>
                <th className="p-4">Name</th>
                <th className="p-4">Department / Designation</th>
                <th className="p-4">Credentials</th>
                <th className="p-4">Assigned Subjects</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/10 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground/50" />
                  </td>
                </tr>
              ) : !teachers || teachers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-muted-foreground italic">
                    No faculty found matching current filters.
                  </td>
                </tr>
              ) : (
                teachers.map((teacher: any) => (
                  <tr key={teacher.id} className="hover:bg-muted/5 transition-colors">
                    <td className="p-4 font-mono font-bold text-foreground">{teacher.employee_id}</td>
                    <td className="p-4">
                      <div className="font-bold text-foreground">{teacher.profiles?.name}</div>
                      <div className="text-[10px] text-muted-foreground font-medium flex items-center gap-1 mt-0.5">
                        <Mail className="h-3 w-3" /> {teacher.profiles?.email}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="font-semibold">{teacher.department}</div>
                      <div className="text-[10px] text-muted-foreground mt-0.5">{teacher.designation || "Faculty"}</div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-1 text-foreground">
                        <GraduationCap className="h-3.5 w-3.5 text-violet-500 shrink-0" />
                        <span>{teacher.qualification || "—"}</span>
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-muted-foreground mt-0.5">
                        <Award className="h-3 w-3 text-purple-400 shrink-0" />
                        <span>{teacher.specialization || "—"}</span>
                      </div>
                    </td>
                    <td className="p-4 max-w-[200px]">
                      <div className="flex flex-wrap gap-1">
                        {teacher.subjects && teacher.subjects.length > 0 ? (
                          teacher.subjects.map((subName: string, i: number) => (
                            <Badge key={i} variant="secondary" className="bg-violet-500/10 text-violet-500 border-violet-500/20 text-[9px] hover:bg-violet-500/20">
                              {subName}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-muted-foreground italic text-[10px]">None Assigned</span>
                        )}
                      </div>
                    </td>
                    <td className="p-4">
                      {teacher.status === "ACTIVE" ? (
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
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenEdit(teacher)}
                          className="h-7 w-7 rounded-lg hover:bg-muted/80 text-muted-foreground hover:text-foreground cursor-pointer"
                        >
                          <Edit className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenDelete(teacher)}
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

      {/* ADD FACULTY DIALOG */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-4xl rounded-2xl border-border/40 bg-card/95 backdrop-blur-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Add Faculty Member</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground mt-1">
              Add a new professor credentials and define dynamic academic assignments.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreate} className="space-y-6 py-2">
            <div className="space-y-6">
              
              {/* Faculty Credentials — Top Section */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-violet-500 uppercase tracking-wider border-b border-border/10 pb-1">Faculty Credentials</h3>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Full Name *</label>
                  <Input
                    type="text"
                    required
                    placeholder="e.g. Prof. Rajesh Sharma"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs py-2.5"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Employee ID *</label>
                  <Input
                    type="text"
                    disabled
                    value={employeeId}
                    className="rounded-xl border-border/40 bg-background/30 text-xs font-mono cursor-not-allowed opacity-75 py-2.5"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Email Address *</label>
                  <Input
                    type="email"
                    required
                    placeholder="teacher@academy-ledger.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs py-2.5"
                  />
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
                        className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs font-mono py-2.5 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {password && isWeakPassword && (
                      <p className="text-[11px] text-rose-500 font-medium mt-1">This password is too common. Please choose a stronger password.</p>
                    )}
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

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Qualification</label>
                    <Input
                      type="text"
                      placeholder="e.g. PhD, M.Tech"
                      value={qualification}
                      onChange={(e) => setQualification(e.target.value)}
                      className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs py-2.5"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Specialization</label>
                    <Input
                      type="text"
                      placeholder="e.g. Algorithms"
                      value={specialization}
                      onChange={(e) => setSpecialization(e.target.value)}
                      className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs py-2.5"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Designation</label>
                    <Input
                      type="text"
                      placeholder="e.g. Associate Professor"
                      value={designation}
                      onChange={(e) => setDesignation(e.target.value)}
                      className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs py-2.5"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Phone Number</label>
                    <Input
                      type="text"
                      placeholder="+91 9876543210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs py-2.5"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Joining Date</label>
                    <Input
                      type="date"
                      value={joiningDate}
                      onChange={(e) => setJoiningDate(e.target.value)}
                      className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs py-2.5"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Status</label>
                    <SearchableSelect
                      options={[
                        { value: "ACTIVE", label: "Active" },
                        { value: "INACTIVE", label: "Inactive" },
                      ]}
                      value={status}
                      onValueChange={setStatus}
                    />
                  </div>
                </div>
              </div>

              {/* Academic Assignments — Bottom Section */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-violet-500 uppercase tracking-wider border-b border-border/10 pb-1">Academic Assignments</h3>
                
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Primary Department *</label>
                  <SearchableSelect
                    options={deptOptions}
                    value={selectedDept}
                    onValueChange={setSelectedDept}
                    placeholder="-- Select Department --"
                    isLoading={setupLoading}
                  />
                </div>

                {/* Courses and Years side by side */}
                <div className="grid grid-cols-2 gap-4">
                  {/* Courses Multi-Select */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Teaches in Courses</label>
                    <div className="border border-border/40 bg-background/30 rounded-xl p-2.5 max-h-[90px] overflow-y-auto space-y-1.5">
                      {academicSetup?.courses?.map((course: any) => (
                        <label key={course._id} className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                          <input
                            type="checkbox"
                            checked={selectedCourses.includes(course._id)}
                            onChange={() => toggleCourse(course._id)}
                            className="h-3.5 w-3.5 rounded text-violet-600 focus:ring-violet-500"
                          />
                          <span>{course.code} ({course.name})</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Years Multi-Select */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Academic Years</label>
                    <div className="border border-border/40 bg-background/30 rounded-xl p-2.5 max-h-[90px] overflow-y-auto space-y-1.5">
                      {academicSetup?.academicYears?.map((year: any) => (
                      <label key={year._id} className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedYears.includes(year._id)}
                          onChange={() => toggleYear(year._id)}
                          className="h-3.5 w-3.5 rounded text-violet-600 focus:ring-violet-500"
                        />
                        <span>{year.name}</span>
                      </label>
                    ))}
                    </div>
                  </div>
                </div>

                {/* Subjects Multi-Select Checkboxes with Search */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Assigned Subjects (Multi-Select)</label>
                  <div className="relative mb-1">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/60" />
                    <Input
                      type="text"
                      placeholder="Search subjects..."
                      value={subjectSearch}
                      onChange={(e) => setSubjectSearch(e.target.value)}
                      className="pl-8 py-1.5 h-8 border-border/40 rounded-lg bg-background/50 focus-visible:ring-violet-500/20 text-xs"
                    />
                  </div>
                  <div className="border border-border/40 bg-background/30 rounded-xl p-2.5 max-h-[140px] overflow-y-auto space-y-2">
                    {subjectsLoading ? (
                      <div className="text-center py-4 text-xs text-muted-foreground">Loading...</div>
                    ) : filteredSubjectsList.length === 0 ? (
                      <div className="text-center py-4 text-xs text-muted-foreground italic">No matching subjects</div>
                    ) : (
                      filteredSubjectsList.map((sub: any) => (
                        <label key={sub._id} className="flex items-start gap-2 text-xs font-medium cursor-pointer">
                          <input
                            type="checkbox"
                            checked={selectedSubjects.includes(sub._id)}
                            onChange={() => toggleSubject(sub._id)}
                            className="h-3.5 w-3.5 rounded text-violet-600 focus:ring-violet-500 mt-0.5"
                          />
                          <div>
                            <span className="font-bold text-foreground">{sub.code}</span> — {sub.name}
                            {sub.semester && <div className="text-[10px] text-muted-foreground mt-0.5">{sub.semester}</div>}
                          </div>
                        </label>
                      ))
                    )}
                  </div>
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
                const isDisabled = createMutation.isPending || !name || !email || !password || !confirmPassword || !selectedDept || password !== confirmPassword || isWeakPassword;
                const missingFields: string[] = [];
                if (!name) missingFields.push("Full Name");
                if (!email) missingFields.push("Email");
                if (!password) missingFields.push("Password");
                if (!confirmPassword) missingFields.push("Confirm Password");
                if (!selectedDept) missingFields.push("Primary Department");
                if (password && confirmPassword && password !== confirmPassword) missingFields.push("Passwords do not match");
                if (password && isWeakPassword) missingFields.push("Password is too common");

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
                        Add Faculty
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
                    Add Faculty
                  </Button>
                );
              })()}
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* EDIT FACULTY DIALOG */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-4xl rounded-2xl border-border/40 bg-card/95 backdrop-blur-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Edit Faculty Details</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground mt-1">
              Modify credentials, primary department, qualifications, and teach subjects.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleEdit} className="space-y-6 py-2">
            <div className="space-y-6">
              
              {/* Faculty Credentials — Top Section */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-violet-500 uppercase tracking-wider border-b border-border/10 pb-1">Faculty Credentials</h3>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Full Name *</label>
                  <Input
                    type="text"
                    required
                    placeholder="e.g. Prof. Rajesh Sharma"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs py-2.5"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Employee ID (Read-only)</label>
                  <Input
                    type="text"
                    disabled
                    value={employeeId}
                    className="rounded-xl border-border/40 bg-background/30 text-xs font-mono cursor-not-allowed opacity-75 py-2.5"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Email Address *</label>
                  <Input
                    type="email"
                    required
                    placeholder="teacher@academy-ledger.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs py-2.5"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Qualification</label>
                  <Input
                    type="text"
                    placeholder="e.g. PhD, M.Tech"
                    value={qualification}
                    onChange={(e) => setQualification(e.target.value)}
                    className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs py-2.5"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Specialization</label>
                  <Input
                    type="text"
                    placeholder="e.g. Algorithms"
                    value={specialization}
                    onChange={(e) => setSpecialization(e.target.value)}
                    className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs py-2.5"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Designation</label>
                    <Input
                      type="text"
                      placeholder="e.g. Associate Professor"
                      value={designation}
                      onChange={(e) => setDesignation(e.target.value)}
                      className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs py-2.5"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Phone Number</label>
                    <Input
                      type="text"
                      placeholder="+91 9876543210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs py-2.5"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Joining Date (Read-only)</label>
                    <Input
                      type="date"
                      disabled
                      value={joiningDate}
                      className="rounded-xl border-border/40 bg-background/30 text-xs cursor-not-allowed opacity-75 py-2.5"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Status</label>
                    <SearchableSelect
                      options={[
                        { value: "ACTIVE", label: "Active" },
                        { value: "INACTIVE", label: "Inactive" },
                      ]}
                      value={status}
                      onValueChange={setStatus}
                    />
                  </div>
                </div>
              </div>

              {/* Academic Assignments — Bottom Section */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-violet-500 uppercase tracking-wider border-b border-border/10 pb-1">Academic Assignments</h3>
                
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Primary Department *</label>
                  <SearchableSelect
                    options={deptOptions}
                    value={selectedDept}
                    onValueChange={setSelectedDept}
                    placeholder="-- Select Department --"
                    isLoading={setupLoading}
                  />
                </div>

                {/* Courses and Years side by side */}
                <div className="grid grid-cols-2 gap-4">
                  {/* Courses */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Teaches in Courses</label>
                    <div className="border border-border/40 bg-background/30 rounded-xl p-2.5 max-h-[90px] overflow-y-auto space-y-1.5">
                      {academicSetup?.courses?.map((course: any) => (
                        <label key={course._id} className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                          <input
                            type="checkbox"
                            checked={selectedCourses.includes(course._id)}
                            onChange={() => toggleCourse(course._id)}
                            className="h-3.5 w-3.5 rounded text-violet-600 focus:ring-violet-500"
                          />
                          <span>{course.code} ({course.name})</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Years */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold">Academic Years</label>
                    <div className="border border-border/40 bg-background/30 rounded-xl p-2.5 max-h-[90px] overflow-y-auto space-y-1.5">
                      {academicSetup?.academicYears?.map((year: any) => (
                        <label key={year._id} className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                          <input
                            type="checkbox"
                            checked={selectedYears.includes(year._id)}
                            onChange={() => toggleYear(year._id)}
                            className="h-3.5 w-3.5 rounded text-violet-600 focus:ring-violet-500"
                          />
                          <span>{year.name}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Subjects */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Assigned Subjects (Multi-Select)</label>
                  <div className="relative mb-1">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/60" />
                    <Input
                      type="text"
                      placeholder="Search subjects..."
                      value={subjectSearch}
                      onChange={(e) => setSubjectSearch(e.target.value)}
                      className="pl-8 py-1.5 h-8 border-border/40 rounded-lg bg-background/50 focus-visible:ring-violet-500/20 text-xs"
                    />
                  </div>
                  <div className="border border-border/40 bg-background/30 rounded-xl p-2.5 max-h-[140px] overflow-y-auto space-y-2">
                    {subjectsLoading ? (
                      <div className="text-center py-4 text-xs text-muted-foreground">Loading...</div>
                    ) : filteredSubjectsList.length === 0 ? (
                      <div className="text-center py-4 text-xs text-muted-foreground italic">No matching subjects</div>
                    ) : (
                      filteredSubjectsList.map((sub: any) => (
                        <label key={sub._id} className="flex items-start gap-2 text-xs font-medium cursor-pointer">
                          <input
                            type="checkbox"
                            checked={selectedSubjects.includes(sub._id)}
                            onChange={() => toggleSubject(sub._id)}
                            className="h-3.5 w-3.5 rounded text-violet-600 focus:ring-violet-500 mt-0.5"
                          />
                          <div>
                            <span className="font-bold text-foreground">{sub.code}</span> — {sub.name}
                            {sub.semester && <div className="text-[10px] text-muted-foreground mt-0.5">{sub.semester}</div>}
                          </div>
                        </label>
                      ))
                    )}
                  </div>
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
                const isDisabled = updateMutation.isPending || !name || !email || !selectedDept;
                const missingFields: string[] = [];
                if (!name) missingFields.push("Full Name");
                if (!email) missingFields.push("Email Address");
                if (!selectedDept) missingFields.push("Primary Department");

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
        title="Remove Faculty Member?"
        description={`Are you absolutely sure you want to remove the instructor profile for "${selectedTeacher?.profiles?.name || ""}"? This will permanently delete their account, database records, and assigned subjects from SVICA.`}
        onConfirm={handleDelete}
        isLoading={deleteMutation.isPending}
        variant="destructive"
      />
    </motion.div>
  );
}
