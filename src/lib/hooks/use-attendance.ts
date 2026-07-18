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
  batch?: string;
  slotId?: string;
  limit?: number;
  page?: number;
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
      if (filters?.batch) params.append("batch", filters.batch);
      if (filters?.slotId) params.append("slotId", filters.slotId);
      if (filters?.limit) params.append("limit", String(filters.limit));
      if (filters?.page) params.append("page", String(filters.page));

      const response = await fetch(`/api/attendance?${params.toString()}`);
      if (!response.ok) {
        throw new Error("Failed to fetch attendance logs");
      }
      return response.json();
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
      slotId: string;
      sectionId?: string;
      batchId?: string;
      academicYear?: string;
      semester?: string;
      records: { studentId: string; status: string; remarks?: string }[];
    }) => {
      const response = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to submit attendance");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["attendance-records"] });
      queryClient.invalidateQueries({ queryKey: ["attendance-history"] });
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
    mutationFn: async (data: {
      id: string;
      status: string;
      remarks?: string;
      updatedBy?: string;
    }) => {
      const response = await fetch(`/api/attendance/${data.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: data.status,
          remarks: data.remarks,
          updatedBy: data.updatedBy,
        }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to update attendance");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["attendance-records"] });
      queryClient.invalidateQueries({ queryKey: ["attendance-history"] });
      queryClient.invalidateQueries({ queryKey: ["attendance-detail"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      toast.success("Attendance updated successfully!");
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
        throw new Error(err.error || "Failed to delete attendance");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["attendance-records"] });
      queryClient.invalidateQueries({ queryKey: ["attendance-history"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      toast.success("Attendance record deleted!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to delete attendance");
    },
  });
}

// ===== FETCH ATTENDANCE HISTORY (aggregated sessions) =====
export function useAttendanceHistory(filters?: {
  teacherId?: string;
  subjectId?: string;
  section?: string;
  batch?: string;
  slotId?: string;
  startDate?: string;
  endDate?: string;
  datePreset?: string;
  search?: string;
  sort?: string;
  page?: number;
  limit?: number;
}) {
  return useQuery({
    queryKey: ["attendance-history", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.teacherId) params.append("teacherId", filters.teacherId);
      if (filters?.subjectId) params.append("subjectId", filters.subjectId);
      if (filters?.section) params.append("section", filters.section);
      if (filters?.batch) params.append("batch", filters.batch);
      if (filters?.slotId) params.append("slotId", filters.slotId);
      if (filters?.startDate) params.append("startDate", filters.startDate);
      if (filters?.endDate) params.append("endDate", filters.endDate);
      if (filters?.datePreset) params.append("datePreset", filters.datePreset);
      if (filters?.search) params.append("search", filters.search);
      if (filters?.sort) params.append("sort", filters.sort);
      if (filters?.page) params.append("page", String(filters.page));
      if (filters?.limit) params.append("limit", String(filters.limit));

      const response = await fetch(`/api/attendance/history?${params.toString()}`);
      if (!response.ok) {
        throw new Error("Failed to fetch attendance history");
      }
      return response.json();
    },
  });
}

// ===== FETCH ATTENDANCE DETAIL (single session) =====
export function useAttendanceDetail(
  attendanceId: string | null,
  filters: {
    date: string;
    slotId: string;
    subjectId: string;
    teacherId: string;
    section?: string;
    batch?: string;
  }
) {
  return useQuery({
    queryKey: ["attendance-detail", attendanceId, filters],
    enabled: !!attendanceId && !!filters.date && !!filters.slotId && !!filters.subjectId && !!filters.teacherId,
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append("date", filters.date);
      params.append("slotId", filters.slotId);
      params.append("subjectId", filters.subjectId);
      params.append("teacherId", filters.teacherId);
      if (filters.section) params.append("section", filters.section);
      if (filters.batch) params.append("batch", filters.batch);

      const response = await fetch(`/api/attendance/history/${attendanceId}?${params.toString()}`);
      if (!response.ok) {
        throw new Error("Failed to fetch attendance detail");
      }
      return response.json();
    },
  });
}

// ===== CHECK EXISTING ATTENDANCE =====
export function useCheckExistingAttendance(filters: {
  date: string;
  slotId: string;
  subjectId: string;
  markedBy: string;
  sectionId?: string;
  batchId?: string;
}) {
  return useQuery({
    queryKey: ["check-attendance", filters],
    enabled: !!(filters.date && filters.slotId && filters.subjectId && filters.markedBy),
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append("date", filters.date);
      params.append("slotId", filters.slotId);
      params.append("subjectId", filters.subjectId);
      params.append("markedBy", filters.markedBy);

      const response = await fetch(`/api/attendance?${params.toString()}`);
      if (!response.ok) return { exists: false, count: 0 };
      const data = await response.json();
      const count = data.results?.length || 0;
      return { exists: count > 0, count };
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
