import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

// ===== FETCH TEACHER'S STUDENTS =====
export function useTeacherStudents(filters?: { search?: string }) {
  return useQuery({
    queryKey: ["teacher-students", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.search) params.append("search", filters.search);

      const response = await fetch(`/api/teacher/students?${params.toString()}`);
      if (!response.ok) {
        throw new Error("Failed to fetch students");
      }
      return response.json();
    },
  });
}

// ===== CREATE STUDENT (TEACHER) =====
export function useTeacherCreateStudent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      id: string;
      password: string;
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
      const response = await fetch("/api/teacher/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to add student");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["teacher-students"] });
      toast.success("Student added successfully!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to add student");
    },
  });
}

// ===== UPDATE STUDENT (TEACHER) =====
export function useTeacherUpdateStudent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      id: string;
      name?: string;
      email?: string;
      phone?: string;
      guardian_name?: string;
      guardian_phone?: string;
    }) => {
      const response = await fetch(`/api/teacher/students/${data.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to update student");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["teacher-students"] });
      toast.success("Student updated successfully!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to update student");
    },
  });
}

// ===== DELETE STUDENT (TEACHER) =====
export function useTeacherDeleteStudent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/teacher/students/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to remove student");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["teacher-students"] });
      toast.success("Student removed successfully!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to remove student");
    },
  });
}
