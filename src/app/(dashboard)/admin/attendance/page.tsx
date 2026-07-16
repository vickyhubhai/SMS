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
} from "lucide-react";
import { useAttendanceRecords, useSubjects } from "@/lib/hooks/use-attendance";
import { useStudents } from "@/lib/hooks/use-students";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

export default function AdminAttendancePage() {
  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Queries
  const { data: records, isLoading } = useAttendanceRecords();
  const { data: subjects } = useSubjects();
  const { data: students } = useStudents();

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

  // Resolve Student Name & Roll client-side since profiles join isn't direct in general query
  const getStudentInfo = (studentId: string) => {
    const student = students?.find((s) => s.id === studentId);
    return {
      name: (student?.profiles as any)?.name || "Unknown Student",
      roll: student?.roll_number || "—",
      dept: student?.department || "—",
    };
  };

  // Client-side filtering
  const filteredRecords = records?.filter((row) => {
    const info = getStudentInfo(row.student_id);
    const matchesSearch =
      info.name.toLowerCase().includes(search.toLowerCase()) ||
      info.roll.toLowerCase().includes(search.toLowerCase());

    const matchesSubject = subjectFilter === "ALL" || row.subject_id === subjectFilter;
    const matchesStatus = statusFilter === "ALL" || row.status === statusFilter;

    return matchesSearch && matchesSubject && matchesStatus;
  }) || [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Global Attendance Ledger</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          System-wide review logs of all lecture attendance across departments.
        </p>
      </div>

      {/* Filter panel */}
      <div className="flex flex-col md:flex-row md:items-center gap-4 bg-card/45 border border-border/20 p-4 rounded-2xl backdrop-blur-md">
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

        <div className="flex flex-wrap items-center gap-3">
          <Select value={subjectFilter} onValueChange={(val) => setSubjectFilter(val || "ALL")}>
            <SelectTrigger className="w-[180px] border-border/40 rounded-xl bg-background/50 text-xs">
              <SelectValue placeholder="All Subjects" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-border/40">
              <SelectItem value="ALL">All Subjects</SelectItem>
              {subjects?.map((sub) => (
                <SelectItem key={sub.id} value={sub.id}>
                  {sub.code} — {sub.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={(val) => setStatusFilter(val || "ALL")}>
            <SelectTrigger className="w-[140px] border-border/40 rounded-xl bg-background/50 text-xs">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-border/40">
              <SelectItem value="ALL">All Statuses</SelectItem>
              <SelectItem value="present">Present</SelectItem>
              <SelectItem value="absent">Absent</SelectItem>
              <SelectItem value="late">Late</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table Data */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border/20 text-muted-foreground font-semibold select-none">
                <th className="p-4">Date</th>
                <th className="p-4">Student</th>
                <th className="p-4">Roll Number</th>
                <th className="p-4">Subject</th>
                <th className="p-4">Status</th>
                <th className="p-4">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/10 font-medium">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground/50" />
                  </td>
                </tr>
              ) : filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-muted-foreground italic">
                    No attendance records found.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((row: any) => {
                  const sInfo = getStudentInfo(row.student_id);
                  return (
                    <tr key={row.id} className="hover:bg-muted/5 transition-colors">
                      <td className="p-4 font-mono font-semibold">
                        {format(new Date(row.date), "MMM dd, yyyy")}
                      </td>
                      <td className="p-4">
                        <div className="font-bold text-foreground">{sInfo.name}</div>
                        <div className="text-[9px] text-muted-foreground mt-0.5">{sInfo.dept} Department</div>
                      </td>
                      <td className="p-4 font-mono text-muted-foreground">{sInfo.roll}</td>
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
                          {row.status}
                        </Badge>
                      </td>
                      <td className="p-4 text-muted-foreground italic text-[11px]">{row.remarks || "—"}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
