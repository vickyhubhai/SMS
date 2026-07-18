"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Loader2,
  Plus,
  Search,
  Edit,
  Trash2,
  BookOpen,
  User,
  GraduationCap,
  Award,
  BookMarked,
  Clock,
  Activity,
} from "lucide-react";
import { useSubjects, useCreateSubject, useUpdateSubject, useDeleteSubject } from "@/lib/hooks/use-attendance";
import { useTeachers } from "@/lib/hooks/use-teachers";
import { useAcademicSetup } from "@/lib/hooks/use-data";
import { generatePublicId } from "@/lib/utils/nanoid";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { toast } from "sonner";

export default function AdminSubjectsPage() {
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("ALL");
  const [courseFilter, setCourseFilter] = useState("ALL");
  const [yearFilter, setYearFilter] = useState("ALL");

  // Dialog states
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<any>(null);

  // Form states
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [credits, setCredits] = useState("3");
  const [lectureHours, setLectureHours] = useState("45");
  const [teacherId, setTeacherId] = useState("");
  const [isActive, setIsActive] = useState(true);

  // Dynamic setup selectors
  const [selectedDept, setSelectedDept] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  const [selectedSem, setSelectedSem] = useState("");

  // Queries
  const { data: academicSetup, isLoading: setupLoading } = useAcademicSetup();
  const { data: subjects, isLoading: subjectsLoading } = useSubjects({
    department: deptFilter === "ALL" ? undefined : deptFilter,
    course: courseFilter === "ALL" ? undefined : courseFilter,
    academicYear: yearFilter === "ALL" ? undefined : yearFilter,
    activeOnly: false,
  });
  const { data: teachers, isLoading: teachersLoading } = useTeachers();

  const createMutation = useCreateSubject();
  const updateMutation = useUpdateSubject();
  const deleteMutation = useDeleteSubject();

  // Reset cascades on changes
  useEffect(() => {
    setTimeout(() => {
      setSelectedCourse("");
      setSelectedSem("");
    }, 0);
  }, [selectedDept]);

  useEffect(() => {
    setTimeout(() => {
      setSelectedSem("");
    }, 0);
  }, [selectedCourse, selectedYear]);

  // Options lists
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

  const teacherOptions = [
    { value: "unassigned", label: "-- Leave Unassigned --" },
    ...(teachers || []).map((t: any) => ({
      value: t.id,
      label: `${t.profiles?.name || "Teacher"} (${t.employee_id})`,
    })),
  ];

  const handleOpenCreate = () => {
    setName("");
    setCode("");
    setCredits("3");
    setLectureHours("45");
    setTeacherId("unassigned");
    setIsActive(true);
    
    setSelectedDept("");
    setSelectedCourse("");
    setSelectedYear("");
    setSelectedSem("");
    
    setCreateOpen(true);
  };

  const handleOpenEdit = (subject: any) => {
    setSelectedSubject(subject);
    setName(subject.name || "");
    setCode(subject.code || "");
    setCredits(String(subject.credits || 3));
    setLectureHours(String(subject.lecture_hours || 45));
    setTeacherId(subject.teacher_id || "unassigned");
    setIsActive(subject.is_active !== false);

    setSelectedDept(subject.department_id || "");
    setSelectedCourse(subject.course_id || "");
    setSelectedYear(subject.academic_year_id || "");
    setSelectedSem(subject.semester_id || "");
    
    setEditOpen(true);
  };

  const handleOpenDelete = (subject: any) => {
    setSelectedSubject(subject);
    setDeleteOpen(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !code || !selectedDept || !selectedCourse || !selectedYear || !selectedSem || !credits) {
      toast.error("Please fill in all required fields and selectors.");
      return;
    }

    const id = generatePublicId("sub");

    createMutation.mutate(
      {
        id,
        name,
        code: code.trim().toUpperCase(),
        department: selectedDept,
        course: selectedCourse,
        academic_year: selectedYear,
        semester: selectedSem,
        teacher_id: teacherId === "unassigned" ? undefined : teacherId,
        credits: parseInt(credits, 10),
        lecture_hours: parseInt(lectureHours, 10) || 0,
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
    if (!selectedSubject) return;
    if (!name || !code || !selectedDept || !selectedCourse || !selectedYear || !selectedSem) {
      toast.error("All dynamic parameters are required.");
      return;
    }

    updateMutation.mutate(
      {
        id: selectedSubject.id,
        name,
        code: code.trim().toUpperCase(),
        department: selectedDept,
        course: selectedCourse,
        academic_year: selectedYear,
        semester: selectedSem,
        teacher_id: teacherId,
        credits: parseInt(credits, 10),
        lecture_hours: parseInt(lectureHours, 10) || 0,
        is_active: isActive,
      },
      {
        onSuccess: () => {
          setEditOpen(false);
        },
      }
    );
  };

  const handleDelete = () => {
    if (!selectedSubject) return;
    deleteMutation.mutate(selectedSubject.id, {
      onSuccess: () => {
        setDeleteOpen(false);
      },
    });
  };

  // Search filtering
  const filteredSubjects = (subjects || []).filter((sub) => {
    const s = search.toLowerCase();
    return (
      sub.name.toLowerCase().includes(s) ||
      sub.code.toLowerCase().includes(s) ||
      sub.profiles?.name?.toLowerCase().includes(s)
    );
  });

  const loading = subjectsLoading || setupLoading || teachersLoading;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 animate-fade-in"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Manage Subjects</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Configure academic courses, modules, and teacher assignments.
          </p>
        </div>
        <Button
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold shadow-lg shadow-violet-500/25 cursor-pointer"
        >
          <Plus className="h-4.5 w-4.5" />
          Create Subject
        </Button>
      </div>

      {/* Filters Panel */}
      <div className="flex flex-col md:flex-row md:items-center gap-4 bg-card/45 border border-border/20 p-4 rounded-2xl backdrop-blur-md">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search by subject name, code, or teacher..."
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

      {/* Subjects Grid */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border/20 text-muted-foreground font-semibold select-none">
                <th className="p-4">Code</th>
                <th className="p-4">Subject Name</th>
                <th className="p-4">Department / Course</th>
                <th className="p-4">Year / Semester</th>
                <th className="p-4">Credits / Hours</th>
                <th className="p-4">Assigned Instructor</th>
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
              ) : filteredSubjects.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-muted-foreground italic">
                    No subjects found.
                  </td>
                </tr>
              ) : (
                filteredSubjects.map((sub: any) => (
                  <tr key={sub.id} className="hover:bg-muted/5 transition-colors">
                    <td className="p-4 font-mono font-bold text-foreground">{sub.code}</td>
                    <td className="p-4">
                      <div className="font-bold text-foreground flex items-center gap-1.5">
                        <BookOpen className="h-4 w-4 text-violet-500" />
                        {sub.name}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="font-semibold">{sub.department}</div>
                      <div className="text-[10px] text-muted-foreground mt-0.5">{sub.course || "—"}</div>
                    </td>
                    <td className="p-4">
                      <div className="font-semibold">{sub.academic_year}</div>
                      <div className="text-[10px] text-muted-foreground mt-0.5">{sub.semester || "—"}</div>
                    </td>
                    <td className="p-4 font-mono">
                      <div>{sub.credits} Credits</div>
                      <div className="text-[10px] text-muted-foreground mt-0.5">{sub.lecture_hours || "0"} Lecture Hours</div>
                    </td>
                    <td className="p-4">
                      {sub.profiles?.name ? (
                        <div className="flex items-center gap-2">
                          <div className="h-6 w-6 rounded-full bg-violet-500/10 text-violet-500 flex items-center justify-center font-bold text-[9px]">
                            {sub.profiles.name.charAt(0)}
                          </div>
                          <div>
                            <div className="font-semibold">{sub.profiles.name}</div>
                            <div className="text-[9px] text-muted-foreground">{sub.profiles.email}</div>
                          </div>
                        </div>
                      ) : (
                        <span className="text-muted-foreground italic text-[10px]">Unassigned</span>
                      )}
                    </td>
                    <td className="p-4">
                      {sub.is_active !== false ? (
                        <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-[9px] font-bold">
                          Active
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="bg-rose-500/10 text-rose-500 border-rose-500/20 text-[9px] font-bold">
                          Inactive
                        </Badge>
                      )}
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenEdit(sub)}
                          className="h-7 w-7 rounded-lg hover:bg-muted/80 text-muted-foreground hover:text-foreground cursor-pointer"
                        >
                          <Edit className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenDelete(sub)}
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
        <DialogContent className="max-w-xl rounded-2xl border-border/40 bg-card/95 backdrop-blur-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Create Subject</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground mt-1">
              Add a new course curriculum details and assign instructor.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreate} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold">Subject Name *</label>
              <Input
                type="text"
                required
                placeholder="e.g. Operating Systems"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs py-2.5"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold">Subject Code *</label>
              <Input
                type="text"
                required
                placeholder="e.g. BCA-305"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs font-mono uppercase py-2.5"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Credits *</label>
                <Input
                  type="number"
                  min="1"
                  max="10"
                  required
                  value={credits}
                  onChange={(e) => setCredits(e.target.value)}
                  className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs py-2.5"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Hours</label>
                <Input
                  type="number"
                  min="0"
                  value={lectureHours}
                  onChange={(e) => setLectureHours(e.target.value)}
                  className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs py-2.5"
                />
              </div>
            </div>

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
                  placeholder={selectedDept ? "-- Select Course --" : "Select Dept first..."}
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

            <div className="space-y-1.5">
              <label className="text-xs font-semibold">Assign Instructor</label>
              <SearchableSelect
                options={teacherOptions}
                value={teacherId}
                onValueChange={setTeacherId}
                placeholder="-- Select Faculty Member --"
                isLoading={teachersLoading}
              />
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
                const isDisabled = createMutation.isPending || !name || !code || !credits || !selectedDept || !selectedCourse || !selectedYear || !selectedSem;
                const missingFields: string[] = [];
                if (!name) missingFields.push("Subject Name");
                if (!code) missingFields.push("Subject Code");
                if (!credits) missingFields.push("Credits");
                if (!selectedDept) missingFields.push("Department");
                if (!selectedCourse) missingFields.push("Course");
                if (!selectedYear) missingFields.push("Academic Year");
                if (!selectedSem) missingFields.push("Semester");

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
                        Create Subject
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
                    Create Subject
                  </Button>
                );
              })()}
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* EDIT DIALOG */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-xl rounded-2xl border-border/40 bg-card/95 backdrop-blur-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Edit Subject</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground mt-1">
              Modify course parameters, credits, lecture hours, and assigned instructor.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleEdit} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold">Subject Name *</label>
              <Input
                type="text"
                required
                placeholder="e.g. Operating Systems"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs py-2.5"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold">Subject Code *</label>
              <Input
                type="text"
                required
                placeholder="e.g. BCA-305"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs font-mono uppercase py-2.5"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Credits *</label>
                <Input
                  type="number"
                  min="1"
                  max="10"
                  required
                  value={credits}
                  onChange={(e) => setCredits(e.target.value)}
                  className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs py-2.5"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Hours</label>
                <Input
                  type="number"
                  min="0"
                  value={lectureHours}
                  onChange={(e) => setLectureHours(e.target.value)}
                  className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs py-2.5"
                />
              </div>
            </div>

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
                  placeholder={selectedDept ? "-- Select Course --" : "Select Dept first..."}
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

            <div className="grid grid-cols-2 gap-4 items-center">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Assign Instructor</label>
                <SearchableSelect
                  options={teacherOptions}
                  value={teacherId}
                  onValueChange={setTeacherId}
                  placeholder="-- Select Faculty Member --"
                  isLoading={teachersLoading}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Status</label>
                <SearchableSelect
                  options={[
                    { value: "true", label: "Active" },
                    { value: "false", label: "Inactive" },
                  ]}
                  value={String(isActive)}
                  onValueChange={(val) => setIsActive(val === "true")}
                />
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
                const isDisabled = updateMutation.isPending || !name || !code || !credits || !selectedDept || !selectedCourse || !selectedYear || !selectedSem;
                const missingFields: string[] = [];
                if (!name) missingFields.push("Subject Name");
                if (!code) missingFields.push("Subject Code");
                if (!credits) missingFields.push("Credits");
                if (!selectedDept) missingFields.push("Department");
                if (!selectedCourse) missingFields.push("Course");
                if (!selectedYear) missingFields.push("Academic Year");
                if (!selectedSem) missingFields.push("Semester");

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
        title="Remove Subject?"
        description={`Are you absolutely sure you want to delete the course "${selectedSubject?.name || ""}" (${selectedSubject?.code || ""})? All timetables and logs connected to this subject will be removed.`}
        onConfirm={handleDelete}
        isLoading={deleteMutation.isPending}
        variant="destructive"
      />
    </motion.div>
  );
}
