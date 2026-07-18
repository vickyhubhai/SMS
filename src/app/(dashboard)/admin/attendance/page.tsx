"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Loader2,
  Search,
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
  FileText,
  Filter,
  Edit,
  Trash2,
  RefreshCw,
} from "lucide-react";
import { useAttendanceRecords, useUpdateSingleAttendance, useDeleteSingleAttendance, useSubjects } from "@/lib/hooks/use-attendance";
import { useAcademicSetup } from "@/lib/hooks/use-data";
import { Input } from "@/components/ui/input";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { toast } from "sonner";

export default function AdminAttendancePage() {
  const [search, setSearch] = useState("");
  
  // Filter states
  const [selectedDept, setSelectedDept] = useState("ALL");
  const [selectedCourse, setSelectedCourse] = useState("ALL");
  const [selectedYear, setSelectedYear] = useState("ALL");
  const [selectedSem, setSelectedSem] = useState("ALL");
  const [selectedSec, setSelectedSec] = useState("ALL");
  const [selectedSub, setSelectedSub] = useState("ALL");
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Edit / Delete dialog states
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<any>(null);
  const [editStatus, setEditStatus] = useState("");
  const [editRemarks, setEditRemarks] = useState("");

  // Queries
  const { data: academicSetup, isLoading: setupLoading } = useAcademicSetup();
  const { data: attendanceResponse, isLoading: recordsLoading, refetch } = useAttendanceRecords({
    department: selectedDept === "ALL" ? undefined : selectedDept,
    course: selectedCourse === "ALL" ? undefined : selectedCourse,
    academicYear: selectedYear === "ALL" ? undefined : selectedYear,
    semester: selectedSem === "ALL" ? undefined : selectedSem,
    section: selectedSec === "ALL" ? undefined : selectedSec,
    subjectId: selectedSub === "ALL" ? undefined : selectedSub,
    status: selectedStatus === "ALL" ? undefined : selectedStatus,
    startDate: startDate || undefined,
    endDate: endDate || undefined,
  });

  const records = (attendanceResponse as any)?.results || (Array.isArray(attendanceResponse) ? attendanceResponse : []) || [];

  const updateMutation = useUpdateSingleAttendance();
  const deleteMutation = useDeleteSingleAttendance();

  const handleOpenEdit = (rec: any) => {
    setSelectedRecord(rec);
    setEditStatus(rec.status);
    setEditRemarks(rec.remarks || "");
    setEditOpen(true);
  };

  const handleOpenDelete = (rec: any) => {
    setSelectedRecord(rec);
    setDeleteOpen(true);
  };

  const handleEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRecord) return;

    updateMutation.mutate(
      {
        id: selectedRecord.id,
        status: editStatus,
        remarks: editRemarks,
      },
      {
        onSuccess: () => {
          setEditOpen(false);
          refetch();
        },
      }
    );
  };

  const handleDelete = () => {
    if (!selectedRecord) return;
    deleteMutation.mutate(selectedRecord.id, {
      onSuccess: () => {
        setDeleteOpen(false);
        refetch();
      },
    });
  };

  const clearFilters = () => {
    setSelectedDept("ALL");
    setSelectedCourse("ALL");
    setSelectedYear("ALL");
    setSelectedSem("ALL");
    setSelectedSec("ALL");
    setSelectedSub("ALL");
    setSelectedStatus("ALL");
    setStartDate("");
    setEndDate("");
    setSearch("");
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "present":
        return <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />;
      case "absent":
        return <XCircle className="h-3.5 w-3.5 text-rose-500" />;
      case "late":
        return <Clock className="h-3.5 w-3.5 text-amber-500" />;
      default:
        return <FileText className="h-3.5 w-3.5 text-violet-500" />;
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "present":
        return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
      case "absent":
        return "bg-rose-500/10 text-rose-500 border-rose-500/20";
      case "late":
        return "bg-amber-500/10 text-amber-500 border-amber-500/20";
      default:
        return "bg-violet-500/10 text-violet-500 border-violet-500/20";
    }
  };

  // Mappings
  const deptOptions = (academicSetup?.departments || []).map((d: any) => ({ value: d._id, label: d.code }));
  const courseOptions = (academicSetup?.courses || [])
    .filter((c: any) => selectedDept === "ALL" || c.department === selectedDept)
    .map((c: any) => ({ value: c._id, label: c.code }));
  
  const yearOptions = (academicSetup?.academicYears || []).map((y: any) => ({ value: y._id, label: y.name }));
  const semOptions = (academicSetup?.semesters || [])
    .filter((s: any) => selectedCourse === "ALL" || s.course === selectedCourse)
    .map((s: any) => ({ value: s._id, label: s.name }));

  const secOptions = (academicSetup?.sections || [])
    .filter((s: any) => selectedSem === "ALL" || s.semester === selectedSem)
    .map((s: any) => ({ value: s._id, label: s.name }));

  // Subjects based on filtered parameters
  const subjectOptions = (academicSetup?.courses || []).length > 0
    ? (records || [])
        .map((r: any) => r.subjects)
        .filter((val: any, index: number, self: any[]) => val && self.findIndex((t: any) => t.id === val.id) === index)
        .map((s: any) => ({ value: s.id || s._id, label: `${s.code} — ${s.name}` }))
    : [];

  const statusOptions = [
    { value: "present", label: "Present" },
    { value: "absent", label: "Absent" },
    { value: "late", label: "Late" },
    { value: "medical_leave", label: "Medical Leave" },
    { value: "official_leave", label: "Official Leave" },
  ];

  // Client search filter
  const filteredRecords = (records || []).filter((row: any) => {
    const s = search.toLowerCase();
    return (
      row.profiles?.name?.toLowerCase().includes(s) ||
      row.roll_number?.toLowerCase().includes(s) ||
      row.enrollment_number?.toLowerCase().includes(s)
    );
  });

  const loading = recordsLoading || setupLoading;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 animate-fade-in"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Global Attendance Ledger</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Live audit logs of all student attendance records across departments.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={clearFilters}
            className="inline-flex items-center gap-2 rounded-xl text-xs font-semibold border-border/40 hover:bg-muted cursor-pointer"
          >
            Clear Filters
          </Button>
          <Button
            variant="outline"
            onClick={() => refetch()}
            className="inline-flex items-center gap-2 rounded-xl text-xs font-semibold border-border/40 hover:bg-muted cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Filter panel */}
      <div className="bg-card/45 border border-border/20 p-5 rounded-2xl backdrop-blur-md space-y-4">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search by student name or roll number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 border-border/40 rounded-xl bg-background/50 focus-visible:ring-violet-500/20 text-xs"
            />
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/60" />
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-[130px] rounded-xl border border-border/40 bg-background/50 pl-9 pr-3 py-2 text-[10px] font-semibold outline-none focus:border-violet-500 transition-colors"
                placeholder="Start Date"
              />
            </div>
            <span className="text-muted-foreground/60 text-xs font-bold">to</span>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/60" />
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-[130px] rounded-xl border border-border/40 bg-background/50 pl-9 pr-3 py-2 text-[10px] font-semibold outline-none focus:border-violet-500 transition-colors"
                placeholder="End Date"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
          <SearchableSelect
            options={[{ value: "ALL", label: "All Depts" }, ...deptOptions]}
            value={selectedDept}
            onValueChange={setSelectedDept}
            placeholder="Department"
            isLoading={setupLoading}
          />

          <SearchableSelect
            options={[{ value: "ALL", label: "All Courses" }, ...courseOptions]}
            value={selectedCourse}
            onValueChange={setSelectedCourse}
            placeholder="Course"
            isLoading={setupLoading}
          />

          <SearchableSelect
            options={[{ value: "ALL", label: "All Years" }, ...yearOptions]}
            value={selectedYear}
            onValueChange={setSelectedYear}
            placeholder="Year"
            isLoading={setupLoading}
          />

          <SearchableSelect
            options={[{ value: "ALL", label: "All Sems" }, ...semOptions]}
            value={selectedSem}
            onValueChange={setSelectedSem}
            placeholder="Semester"
            isLoading={setupLoading}
          />

          <SearchableSelect
            options={[{ value: "ALL", label: "All Secs" }, ...secOptions]}
            value={selectedSec}
            onValueChange={setSelectedSec}
            placeholder="Section"
            isLoading={setupLoading}
          />

          <SearchableSelect
            options={[{ value: "ALL", label: "All Subjects" }, ...subjectOptions]}
            value={selectedSub}
            onValueChange={setSelectedSub}
            placeholder="Subject"
          />

          <SearchableSelect
            options={[{ value: "ALL", label: "All Statuses" }, ...statusOptions]}
            value={selectedStatus}
            onValueChange={setSelectedStatus}
            placeholder="Status"
          />
        </div>
      </div>

      {/* Table Data */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border/20 text-muted-foreground font-semibold select-none">
                <th className="p-4">Date</th>
                <th className="p-4">Student Details</th>
                <th className="p-4">Roll Number</th>
                <th className="p-4">Subject</th>
                <th className="p-4">Status</th>
                <th className="p-4">Remarks</th>
                <th className="p-4 text-center">Instructor</th>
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
              ) : filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-muted-foreground italic">
                    No attendance records found.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((row: any) => (
                  <tr key={row.id} className="hover:bg-muted/5 transition-colors">
                    <td className="p-4 font-mono font-semibold">
                      {format(new Date(row.date), "MMM dd, yyyy")}
                    </td>
                    <td className="p-4">
                      <div className="font-bold text-foreground">{row.profiles?.name}</div>
                      <div className="text-[9px] text-muted-foreground mt-0.5">{row.department} {row.course}</div>
                    </td>
                    <td className="p-4 font-mono text-muted-foreground">{row.roll_number}</td>
                    <td className="p-4">
                      <div className="font-semibold">{row.subjects?.name}</div>
                      <div className="text-[10px] text-muted-foreground font-mono mt-0.5">{row.subjects?.code}</div>
                    </td>
                    <td className="p-4">
                      <Badge
                        variant="secondary"
                        className={`inline-flex items-center gap-1 uppercase tracking-wider text-[9px] font-bold border rounded-full px-2.5 py-1 ${getStatusStyle(
                          row.status
                        )}`}
                      >
                        {getStatusIcon(row.status)}
                        {row.status.replace("_", " ")}
                      </Badge>
                    </td>
                    <td className="p-4 text-muted-foreground italic text-[11px]">{row.remarks || "—"}</td>
                    <td className="p-4 text-center text-muted-foreground">{row.faculty_name}</td>
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenEdit(row)}
                          className="h-7 w-7 rounded-lg hover:bg-muted/80 text-muted-foreground hover:text-foreground cursor-pointer"
                        >
                          <Edit className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenDelete(row)}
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

      {/* EDIT ATTENDANCE DIALOG */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-md rounded-2xl border-border/40 bg-card/95 backdrop-blur-xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold">Edit Attendance Record</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground mt-1">
              Override status and add comments for the student attendance entry.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleEdit} className="space-y-4 py-2">
            <div className="bg-muted/20 border border-border/10 rounded-xl p-3.5 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Student:</span>
                <span className="font-bold">{selectedRecord?.profiles?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Roll Number:</span>
                <span className="font-mono">{selectedRecord?.roll_number}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subject:</span>
                <span className="font-semibold">{selectedRecord?.subjects?.code}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Date:</span>
                <span className="font-mono">{selectedRecord?.date}</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold">Attendance Status *</label>
              <SearchableSelect
                options={statusOptions}
                value={editStatus}
                onValueChange={setEditStatus}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold">Remarks / Comments</label>
              <Input
                type="text"
                placeholder="e.g. Medical leave certificate verified"
                value={editRemarks}
                onChange={(e) => setEditRemarks(e.target.value)}
                className="rounded-xl border-border/40 bg-background/50 focus-visible:ring-violet-500/20 text-xs py-2.5"
              />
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
              <Button
                type="submit"
                disabled={updateMutation.isPending}
                className="rounded-xl text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white cursor-pointer px-5"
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
        title="Delete Attendance Entry?"
        description={`Are you absolutely sure you want to remove the attendance log for "${selectedRecord?.profiles?.name || ""}" in subject ${selectedRecord?.subjects?.code || ""} on date ${selectedRecord?.date}? This will alter their cumulative attendance calculations.`}
        onConfirm={handleDelete}
        isLoading={deleteMutation.isPending}
        variant="destructive"
      />
    </motion.div>
  );
}
