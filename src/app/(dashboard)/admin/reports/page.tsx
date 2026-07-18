"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Loader2, FileDown, Database, ClipboardCheck, Sparkles } from "lucide-react";
import { useAttendanceRecords, useSubjects } from "@/lib/hooks/use-attendance";
import { useStudents } from "@/lib/hooks/use-students";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function AdminReportsPage() {
  const [department, setDepartment] = useState("BCA");
  const [academicYear, setAcademicYear] = useState("Third Year");
  const [subjectId, setSubjectId] = useState("ALL");
  const [isExporting, setIsExporting] = useState(false);

  // Queries
  const { data: records, isLoading: recordsLoading } = useAttendanceRecords();
  const { data: subjects } = useSubjects({ department });
  const { data: students } = useStudents({ department, academicYear });

  const handleExport = () => {
    setIsExporting(true);
    try {
      if (!records || records.length === 0) {
        toast.error("No attendance data found to export.");
        setIsExporting(false);
        return;
      }

      // Filter records according to settings
      const filtered = (records as any[] || []).filter((rec: any) => {
        // Resolve student department/year
        const studentObj = (students as any[])?.find((s: any) => s.id === rec.student_id);
        if (!studentObj) return false;

        const matchesSubject = subjectId === "ALL" || rec.subject_id === subjectId;
        return matchesSubject;
      });

      if (filtered.length === 0) {
        toast.error("No records found matching filters.");
        setIsExporting(false);
        return;
      }

      // Generate CSV Content
      const headers = ["Record ID", "Date", "Student ID", "Student Name", "Subject Code", "Subject Name", "Status", "Remarks"];
      const rows = filtered.map((rec: any) => {
        const studentObj = (students as any[])?.find((s: any) => s.id === rec.student_id);
        return [
          rec.id,
          rec.date,
          rec.student_id,
          (studentObj?.profiles as any)?.name || "Unknown Student",
          (rec.subjects as any)?.code || "",
          (rec.subjects as any)?.name || "",
          rec.status,
          rec.remarks || "",
        ];
      });

      const csvContent = [headers.join(","), ...rows.map((row: any) => row.map((val: any) => `"${val}"`).join(","))].join("\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `svica_attendance_report_${department.toLowerCase()}_${new Date().toISOString().split("T")[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success("CSV Report generated and downloaded successfully!");
    } catch (e) {
      console.error(e);
      toast.error("Failed to generate CSV Report.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Report Generator</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Compile historical registers and download compliance CSV sheets.
        </p>
      </div>

      <div className="glass-card p-6 max-w-xl space-y-6">
        <div>
          <h3 className="font-bold text-base tracking-tight flex items-center gap-2">
            <Database className="h-5 w-5 text-violet-500" /> Export Compilation Matrix
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Configure report parameters below to download your spreadsheets.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold">Department Stream</label>
            <Select value={department} onValueChange={(val) => setDepartment(val || "")}>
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
            <label className="text-xs font-semibold">Academic Year</label>
            <Select value={academicYear} onValueChange={(val) => setAcademicYear(val || "")}>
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

          <div className="space-y-1.5 col-span-2">
            <label className="text-xs font-semibold">Subject Module</label>
            <Select value={subjectId} onValueChange={(val) => setSubjectId(val || "")}>
              <SelectTrigger className="rounded-xl border-border/40 bg-background/50 text-xs">
                <SelectValue placeholder="All assigned modules" />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-border/40">
                <SelectItem value="ALL">All Course Modules</SelectItem>
                {subjects?.map((sub: any) => (
                  <SelectItem key={sub.id} value={sub.id}>
                    {sub.code} — {sub.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="pt-4 border-t border-border/10">
          <Button
            onClick={handleExport}
            disabled={isExporting || recordsLoading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold shadow-lg shadow-violet-500/25 cursor-pointer"
          >
            {isExporting ? (
              <Loader2 className="h-4.5 w-4.5 animate-spin" />
            ) : (
              <FileDown className="h-4.5 w-4.5" />
            )}
            Download Spreadsheet (CSV)
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
