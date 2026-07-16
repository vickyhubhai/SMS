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
} from "lucide-react";
import { useTeachers, useCreateTeacher, useUpdateTeacher, useDeleteTeacher } from "@/lib/hooks/use-teachers";
import { generateTeacherId } from "@/lib/utils/nanoid";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
  const [employeeId, setEmployeeId] = useState("");
  const [department, setDepartment] = useState("BCA");
  const [qualification, setQualification] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [phone, setPhone] = useState("");

  // Queries & Mutations
  const { data: teachers, isLoading } = useTeachers({
    department: departmentFilter === "ALL" ? undefined : departmentFilter,
    search: search || undefined,
  });

  const createMutation = useCreateTeacher();
  const updateMutation = useUpdateTeacher();
  const deleteMutation = useDeleteTeacher();

  const handleOpenCreate = () => {
    setName("");
    setEmail("");
    setPassword("teacher123"); // default password
    setEmployeeId(`EMP-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`);
    setDepartment("BCA");
    setQualification("");
    setSpecialization("");
    setPhone("");
    setCreateOpen(true);
  };

  const handleOpenEdit = (teacher: any) => {
    setSelectedTeacher(teacher);
    setName(teacher.profiles?.name || "");
    setEmail(teacher.profiles?.email || "");
    setEmployeeId(teacher.employee_id || "");
    setDepartment(teacher.department || "BCA");
    setQualification(teacher.qualification || "");
    setSpecialization(teacher.specialization || "");
    setPhone(teacher.phone || "");
    setEditOpen(true);
  };

  const handleOpenDelete = (teacher: any) => {
    setSelectedTeacher(teacher);
    setDeleteOpen(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password || !employeeId || !department) {
      toast.error("Please fill in all required fields.");
      return;
    }

    const id = generateTeacherId();
    const password_hash = bcrypt.hashSync(password, 10);

    createMutation.mutate(
      {
        id,
        name,
        email,
        password_hash,
        employee_id: employeeId,
        department,
        qualification: qualification || undefined,
        specialization: specialization || undefined,
        phone: phone || undefined,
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
    if (!name || !email) {
      toast.error("Name and Email are required.");
      return;
    }

    updateMutation.mutate(
      {
        id: selectedTeacher.id,
        name,
        email,
        phone,
        department,
        qualification,
        specialization,
      },
      {
        onSuccess: () => {
          setEditOpen(false);
        },
      }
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

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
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
                <th className="p-4">Department</th>
                <th className="p-4">Credentials</th>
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
                    <td className="p-4 font-semibold">{teacher.department}</td>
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
                    <td className="p-4">
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <Phone className="h-3 w-3 shrink-0" />
                        <span>{teacher.phone || "—"}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      {teacher.profiles?.is_active ? (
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

      {/* CREATE DIALOG */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-xl rounded-2xl border-border/40 bg-card/95 backdrop-blur-xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold">Add Faculty Member</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground mt-1">
              Add a new instructor profile and system credentials to SVICA.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreate} className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5 col-span-2">
                <label className="text-xs font-semibold">Full Name *</label>
                <Input
                  type="text"
                  required
                  placeholder="e.g. Prof. Rajesh Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Email Address *</label>
                <Input
                  type="email"
                  required
                  placeholder="e.g. teacher@academy-ledger.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Password *</label>
                <Input
                  type="text"
                  required
                  placeholder="Default password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Employee ID *</label>
                <Input
                  type="text"
                  required
                  placeholder="e.g. EMP-2026-101"
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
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
                <label className="text-xs font-semibold">Qualification</label>
                <Input
                  type="text"
                  placeholder="e.g. PhD, M.Tech, MCA"
                  value={qualification}
                  onChange={(e) => setQualification(e.target.value)}
                  className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Specialization</label>
                <Input
                  type="text"
                  placeholder="e.g. Networks, Machine Learning"
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                  className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs"
                />
              </div>

              <div className="space-y-1.5 col-span-2">
                <label className="text-xs font-semibold">Phone Number</label>
                <Input
                  type="text"
                  placeholder="e.g. +91 9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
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
                Add Faculty
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* EDIT DIALOG */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-xl rounded-2xl border-border/40 bg-card/95 backdrop-blur-xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold">Edit Faculty Member</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground mt-1">
              Modify profiles, qualifications, and department.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleEdit} className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5 col-span-2">
                <label className="text-xs font-semibold">Full Name *</label>
                <Input
                  type="text"
                  required
                  placeholder="e.g. Prof. Rajesh Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Employee ID (Read-only)</label>
                <Input
                  type="text"
                  disabled
                  value={employeeId}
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
                <label className="text-xs font-semibold">Qualification</label>
                <Input
                  type="text"
                  placeholder="e.g. PhD, M.Tech, MCA"
                  value={qualification}
                  onChange={(e) => setQualification(e.target.value)}
                  className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold">Specialization</label>
                <Input
                  type="text"
                  placeholder="e.g. Networks, Machine Learning"
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                  className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs"
                />
              </div>

              <div className="space-y-1.5 col-span-2">
                <label className="text-xs font-semibold">Phone Number</label>
                <Input
                  type="text"
                  placeholder="e.g. +91 9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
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
        title="Remove Faculty Member?"
        description={`Are you absolutely sure you want to remove the instructor profile for "${selectedTeacher?.profiles?.name || ""}"? This will permanently delete their account, database records, and assigned subjects from SVICA.`}
        onConfirm={handleDelete}
        isLoading={deleteMutation.isPending}
        variant="destructive"
      />
    </motion.div>
  );
}
