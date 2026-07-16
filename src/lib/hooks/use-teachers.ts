import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

// ===== FETCH TEACHERS =====
export function useTeachers(filters?: { department?: string; search?: string }) {
  return useQuery({
    queryKey: ["teachers", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.department) params.append("department", filters.department);
      if (filters?.search) params.append("search", filters.search);

      const response = await fetch(`/api/teachers?${params.toString()}`);
      if (!response.ok) {
        throw new Error("Failed to fetch faculty list");
      }
      const data = await response.json();
      return data as any[];
    },
  });
}

// ===== CREATE TEACHER =====
export function useCreateTeacher() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      id: string;
      email: string;
      password_hash: string;
      name: string;
      employee_id: string;
      department: string;
      courses?: string[];
      academic_years?: string[];
      subjects?: string[];
      qualification?: string;
      specialization?: string;
      designation?: string;
      phone?: string;
      joining_date?: string;
      status?: string;
    }) => {
      const response = await fetch("/api/teachers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to register teacher profile");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["teachers"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      toast.success("Teacher created successfully!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to create teacher");
    },
  });
}

// ===== UPDATE TEACHER =====
export function useUpdateTeacher() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      id: string;
      name?: string;
      email?: string;
      phone?: string;
      department?: string;
      courses?: string[];
      academic_years?: string[];
      subjects?: string[];
      qualification?: string;
      specialization?: string;
      designation?: string;
      status?: string;
    }) => {
      const response = await fetch(`/api/teachers/${data.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to update teacher profile");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["teachers"] });
      toast.success("Teacher updated successfully!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to update teacher");
    },
  });
}

// ===== DELETE TEACHER =====
export function useDeleteTeacher() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/teachers/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to delete teacher profile");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["teachers"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      toast.success("Teacher deleted successfully!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to delete teacher");
    },
  });
}
