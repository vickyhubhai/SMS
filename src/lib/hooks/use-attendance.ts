import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

// ===== FETCH ATTENDANCE RECORDS =====
export function useAttendanceRecords(filters?: {
  studentId?: string;
  subjectId?: string;
  date?: string;
  markedBy?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  department?: string;
  course?: string;
  academicYear?: string;
  semester?: string;
  section?: string;
  limit?: number;
}) {
  return useQuery({
    queryKey: ["attendance-records", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.studentId) params.append("studentId", filters.studentId);
      if (filters?.subjectId) params.append("subjectId", filters.subjectId);
      if (filters?.date) params.append("date", filters.date);
      if (filters?.markedBy) params.append("markedBy", filters.markedBy);
      if (filters?.status) params.append("status", filters.status);
      if (filters?.startDate) params.append("startDate", filters.startDate);
      if (filters?.endDate) params.append("endDate", filters.endDate);
      if (filters?.department) params.append("department", filters.department);
      if (filters?.course) params.append("course", filters.course);
      if (filters?.academicYear) params.append("academicYear", filters.academicYear);
      if (filters?.semester) params.append("semester", filters.semester);
      if (filters?.section) params.append("section", filters.section);
      if (filters?.limit) params.append("limit", String(filters.limit));

      const response = await fetch(`/api/attendance?${params.toString()}`);
      if (!response.ok) {
        throw new Error("Failed to fetch attendance logs");
      }
      const data = await response.json();
      return data as any[];
    },
  });
}

// ===== SUBMIT ATTENDANCE (bulk) =====
export function useSubmitAttendance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      subjectId: string;
      date: string;
      markedBy: string;
      records: { studentId: string; status: string; remarks?: string }[];
    }) => {
      const response = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to submit attendance register");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["attendance-records"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      queryClient.invalidateQueries({ queryKey: ["teacher-stats"] });
      queryClient.invalidateQueries({ queryKey: ["student-stats"] });
      queryClient.invalidateQueries({ queryKey: ["subject-attendance"] });
      queryClient.invalidateQueries({ queryKey: ["weekly-attendance"] });
      queryClient.invalidateQueries({ queryKey: ["critical-students"] });
      toast.success("Attendance submitted successfully!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to submit attendance");
    },
  });
}

// ===== UPDATE SINGLE ATTENDANCE =====
export function useUpdateSingleAttendance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { id: string; status: string; remarks?: string }) => {
      const response = await fetch(`/api/attendance/${data.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: data.status, remarks: data.remarks }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to update attendance log");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["attendance-records"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      toast.success("Attendance record updated successfully!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to update attendance");
    },
  });
}

// ===== DELETE SINGLE ATTENDANCE =====
export function useDeleteSingleAttendance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/attendance/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to delete attendance log");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["attendance-records"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      toast.success("Attendance record deleted successfully!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to delete attendance");
    },
  });
}

// ===== FETCH SUBJECTS =====
export function useSubjects(filters?: {
  department?: string;
  course?: string;
  academicYear?: string;
  semester?: string;
  teacherId?: string;
  activeOnly?: boolean;
}) {
  return useQuery({
    queryKey: ["subjects", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.department) params.append("department", filters.department);
      if (filters?.course) params.append("course", filters.course);
      if (filters?.academicYear) params.append("academicYear", filters.academicYear);
      if (filters?.semester) params.append("semester", filters.semester);
      if (filters?.teacherId) params.append("teacherId", filters.teacherId);

      const response = await fetch(`/api/subjects?${params.toString()}`);
      if (!response.ok) {
        throw new Error("Failed to fetch subjects list");
      }
      let list = await response.json();
      if (filters?.activeOnly !== false) {
        list = list.filter((sub: any) => sub.is_active);
      }
      return list as any[];
    },
  });
}

// ===== CREATE SUBJECT =====
export function useCreateSubject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      id: string;
      name: string;
      code: string;
      department: string;
      course: string;
      academic_year: string;
      semester: string;
      teacher_id?: string;
      credits?: number;
      lecture_hours?: number;
    }) => {
      const response = await fetch("/api/subjects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to create subject");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subjects"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      toast.success("Subject created successfully!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to create subject");
    },
  });
}

// ===== UPDATE SUBJECT =====
export function useUpdateSubject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      id: string;
      name?: string;
      code?: string;
      department?: string;
      course?: string;
      academic_year?: string;
      semester?: string;
      teacher_id?: string;
      credits?: number;
      lecture_hours?: number;
      is_active?: boolean;
    }) => {
      const response = await fetch("/api/subjects", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to update subject");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subjects"] });
      toast.success("Subject updated successfully!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to update subject");
    },
  });
}

// ===== DELETE SUBJECT =====
export function useDeleteSubject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/subjects?id=${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to delete subject");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subjects"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      toast.success("Subject deleted successfully!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to delete subject");
    },
  });
}
