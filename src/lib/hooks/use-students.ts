import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

// ===== FETCH ALL STUDENTS =====
export function useStudents(filters?: { department?: string; academicYear?: string; search?: string }) {
  return useQuery({
    queryKey: ["students", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.department) params.append("department", filters.department);
      if (filters?.academicYear) params.append("academicYear", filters.academicYear);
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
      academic_year: string;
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
      toast.success("Student created successfully!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to create student");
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
      academic_year?: string;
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
