import { useQuery } from "@tanstack/react-query";

// ===== ADMIN STATS =====
export function useAdminStats() {
  return useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const response = await fetch("/api/dashboard-stats?mode=admin");
      if (!response.ok) {
        throw new Error("Failed to fetch admin stats data");
      }
      return response.json();
    },
  });
}

// ===== TEACHER STATS =====
export function useTeacherStats(teacherId: string | undefined) {
  return useQuery({
    queryKey: ["teacher-stats", teacherId],
    enabled: !!teacherId,
    queryFn: async () => {
      const response = await fetch(`/api/dashboard-stats?mode=teacher&id=${teacherId}`);
      if (!response.ok) {
        throw new Error("Failed to fetch teacher stats data");
      }
      return response.json();
    },
  });
}

// ===== STUDENT STATS =====
export function useStudentStats(studentId: string | undefined) {
  return useQuery({
    queryKey: ["student-stats", studentId],
    enabled: !!studentId,
    queryFn: async () => {
      const response = await fetch(`/api/dashboard-stats?mode=student&id=${studentId}`);
      if (!response.ok) {
        throw new Error("Failed to fetch student stats data");
      }
      return response.json();
    },
  });
}
