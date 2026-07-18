"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Loader2, FileDown, Database } from "lucide-react";
import { useAuthStore } from "@/lib/store/auth-store";
import { useTeacherStats } from "@/lib/hooks/use-dashboard-stats";
import { useAttendanceRecords } from "@/lib/hooks/use-attendance";
import { useStudents } from "@/lib/hooks/use-students";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function TeacherReportsPage() {
  const user = useAuthStore((s) => s.user);
  const [academicYear, setAcademicYear] = useState("Third Year");
  const [isExporting, setIsExporting] = useState(false);

  // Queries
  const { data: stats } = useTeacherStats(user?.id);
  const { data: attendanceResponse, isLoading: recordsLoading } = useAttendanceRecords({ markedBy: user?.id });
  const records = (attendanceResponse as any)?.results || (Array.isArray(attendanceResponse) ? attendanceResponse : []) || [];
  const { data: students } = useStudents({ department: stats?.department, academicYear });

  const handleExport = () => {
    setIsExporting(true);
    try {
      if (!records || records.length === 0) {
        toast.error("No marked attendance records found.");
        setIsExporting(false);
        return;
      }

      // Filter by current teacher's department students
      const filtered = records.filter((rec: any) => {
        const studentObj = students?.find((s: any) => s.id === rec.student_id);
        return !!studentObj;
      });

      if (filtered.length === 0) {
        toast.error("No student records matched academic year filter.");
        setIsExporting(false);
        return;
      }

      // Generate CSV Content
      const headers = ["Date", "Student Name", "Subject Code", "Subject Name", "Status", "Remarks"];
      const rows = filtered.map((rec: any) => {
        const studentObj = students?.find((s: any) => s.id === rec.student_id);
        return [
          rec.date,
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
      link.setAttribute("download", `faculty_attendance_report_${academicYear.toLowerCase().replace(" ", "_")}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success("CSV Report compiled and downloaded!");
    } catch (e) {
      console.error(e);
      toast.error("Failed to generate report.");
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
        <h1 className="text-3xl font-extrabold tracking-tight">Export Reports</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Compile and export attendance matrices of your assigned classes.
        </p>
      </div>

      <div className="glass-card p-6 max-w-xl space-y-6">
        <div>
          <h3 className="font-bold text-base tracking-tight flex items-center gap-2">
            <Database className="h-5 w-5 text-violet-500" /> Export Compliance Sheets
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Filter by academic class year to construct CSV records.
          </p>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold">Academic Year</label>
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
            Compile Class Report
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
