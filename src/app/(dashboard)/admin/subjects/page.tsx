"use client";

import { useState } from "react";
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
} from "lucide-react";
import { useSubjects, useCreateSubject, useDeleteSubject } from "@/lib/hooks/use-attendance";
import { useTeachers } from "@/lib/hooks/use-teachers";
import { generatePublicId } from "@/lib/utils/nanoid";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

export default function AdminSubjectsPage() {
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("ALL");
  const [yearFilter, setYearFilter] = useState("ALL");

  // Dialog states
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<any>(null);

  // Form states
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [department, setDepartment] = useState("BCA");
  const [academicYear, setAcademicYear] = useState("Third Year");
  const [teacherId, setTeacherId] = useState("");
  const [credits, setCredits] = useState("3");

  // Queries & Mutations
  const { data: subjects, isLoading } = useSubjects({
    department: departmentFilter === "ALL" ? undefined : departmentFilter,
    academicYear: yearFilter === "ALL" ? undefined : yearFilter,
    activeOnly: false,
  });

  const { data: teachers, isLoading: teachersLoading } = useTeachers();

  const createMutation = useCreateSubject();
  const deleteMutation = useDeleteSubject();

  const handleOpenCreate = () => {
    setName("");
    setCode("");
    setDepartment("BCA");
    setAcademicYear("Third Year");
    setTeacherId("");
    setCredits("3");
    setCreateOpen(true);
  };

  const handleOpenDelete = (subject: any) => {
    setSelectedSubject(subject);
    setDeleteOpen(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !code || !department || !academicYear || !credits) {
      toast.error("Please fill in all required fields.");
      return;
    }

    const id = generatePublicId("sub");

    createMutation.mutate(
      {
        id,
        name,
        code: code.trim().toUpperCase(),
        department,
        academic_year: academicYear,
        teacher_id: teacherId || undefined,
        credits: parseInt(credits, 10),
      },
      {
        onSuccess: () => {
          setCreateOpen(false);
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

  // Client-side search filtering
  const filteredSubjects = subjects?.filter((sub) => {
    const s = search.toLowerCase();
    return (
      sub.name.toLowerCase().includes(s) ||
      sub.code.toLowerCase().includes(s) ||
      sub.profiles?.name?.toLowerCase().includes(s)
    );
  }) || [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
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

      {/* Filter and Search Bar */}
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

      {/* Subjects Data Grid */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border/20 text-muted-foreground font-semibold select-none">
                <th className="p-4">Code</th>
                <th className="p-4">Subject Name</th>
                <th className="p-4">Department / Year</th>
                <th className="p-4">Credits</th>
                <th className="p-4">Assigned Instructor</th>
                <th className="p-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/10 font-medium">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground/50" />
                  </td>
                </tr>
              ) : filteredSubjects.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-muted-foreground italic">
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
                      <div className="text-[10px] text-muted-foreground mt-0.5">{sub.academic_year}</div>
                    </td>
                    <td className="p-4 font-mono">{sub.credits} Credits</td>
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
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-2">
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
        <DialogContent className="max-w-md rounded-2xl border-border/40 bg-card/95 backdrop-blur-xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold">Create Subject</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground mt-1">
              Add a new course curriculum and assign a faculty member.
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
                className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Subject Code *</label>
                <Input
                  type="text"
                  required
                  placeholder="e.g. BCA-305"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs font-mono uppercase"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Credits *</label>
                <Select value={credits} onValueChange={(val) => setCredits(val || "3")}>
                  <SelectTrigger className="rounded-xl border-border/40 bg-background/50 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-border/40">
                    <SelectItem value="1">1 Credit</SelectItem>
                    <SelectItem value="2">2 Credits</SelectItem>
                    <SelectItem value="3">3 Credits</SelectItem>
                    <SelectItem value="4">4 Credits</SelectItem>
                    <SelectItem value="5">5 Credits</SelectItem>
                  </SelectContent>
                </Select>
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
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold">Assign Instructor</label>
              <Select value={teacherId} onValueChange={(val) => setTeacherId(val || "")}>
                <SelectTrigger className="rounded-xl border-border/40 bg-background/50 text-xs">
                  <SelectValue placeholder="Select faculty member" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-border/40">
                  <SelectItem value="unassigned">-- Leave Unassigned --</SelectItem>
                  {teachersLoading ? (
                    <SelectItem value="loading" disabled>Loading teachers...</SelectItem>
                  ) : (
                    teachers?.map((t: any) => (
                      <SelectItem key={t.id} value={t.id}>
                        {t.profiles?.name} ({t.employee_id})
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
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
                Create Subject
              </Button>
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
