import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

// ===== FETCH ALL STUDENTS =====
export function useStudents(filters?: {
  department?: string;
  course?: string;
  academicYear?: string;
  semester?: string;
  section?: string;
  batch?: string;
  search?: string;
}) {
  return useQuery({
    queryKey: ["students", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.department) params.append("department", filters.department);
      if (filters?.course) params.append("course", filters.course);
      if (filters?.academicYear) params.append("academicYear", filters.academicYear);
      if (filters?.semester) params.append("semester", filters.semester);
      if (filters?.section) params.append("section", filters.section);
      if (filters?.batch) params.append("batch", filters.batch);
      if (filters?.search) params.append("search", filters.search);

      const response = await fetch(`/api/students?${params.toString()}`);
      if (!response.ok) {
        throw new Error("Failed to fetch students list");
      }
      const data = await response.json();
      return data as any[];
    },
  });
}

// ===== CREATE STUDENT =====
export function useCreateStudent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      id: string;
      password?: string;
      name: string;
      enrollment_number: string;
      roll_number: string;
      department: string;
      course: string;
      academic_year: string;
      semester: string;
      section: string;
      batch: string;
      phone?: string;
      guardian_name?: string;
      guardian_phone?: string;
    }) => {
      const response = await fetch("/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to enroll student");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      toast.success("Student enrolled successfully!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to enroll student");
    },
  });
}

// ===== UPDATE STUDENT =====
export function useUpdateStudent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      id: string;
      name?: string;
      email?: string;
      phone?: string;
      guardian_name?: string;
      guardian_phone?: string;
      department?: string;
      course?: string;
      academic_year?: string;
      semester?: string;
      section?: string;
      batch?: string;
    }) => {
      const response = await fetch(`/api/students/${data.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to update student profile");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      toast.success("Student updated successfully!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to update student");
    },
  });
}

// ===== DELETE STUDENT =====
export function useDeleteStudent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/students/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to delete student");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      toast.success("Student deleted successfully!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to delete student");
    },
  });
}
