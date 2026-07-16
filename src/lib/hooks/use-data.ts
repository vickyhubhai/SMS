import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

// ===== ACADEMIC SETUP DATA =====
export interface AcademicSetupData {
  departments: any[];
  courses: any[];
  academicYears: any[];
  semesters: any[];
  sections: any[];
  batches: any[];
  roles: any[];
}

export function useAcademicSetup() {
  return useQuery({
    queryKey: ["academic-setup"],
    queryFn: async () => {
      const response = await fetch("/api/academic-setup");
      if (!response.ok) {
        throw new Error("Failed to fetch academic configuration details");
      }
      const result = await response.json();
      if (!result.success) {
        throw new Error(result.error || "Failed to load academic setup");
      }
      return result.data as AcademicSetupData;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes cache
  });
}

// ===== FORGOT PASSWORD =====
export function useForgotPassword() {
  return useMutation({
    mutationFn: async (email: string) => {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to submit forgot password request");
      }
      return result;
    },
    onSuccess: (data) => {
      toast.success(data.message || "Reset request submitted successfully!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to submit request");
    },
  });
}

// ===== TIMETABLE =====
export function useTimetable(filters?: {
  department?: string;
  academicYear?: string;
  teacherId?: string;
  day?: string;
}) {
  return useQuery({
    queryKey: ["timetable", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.department) params.append("department", filters.department);
      if (filters?.academicYear) params.append("academicYear", filters.academicYear);
      if (filters?.teacherId) params.append("teacherId", filters.teacherId);
      if (filters?.day) params.append("day", filters.day);

      const response = await fetch(`/api/timetable?${params.toString()}`);
      if (!response.ok) {
        throw new Error("Failed to fetch timetable entries");
      }
      const data = await response.json();
      return data as any[];
    },
  });
}

// ===== TODAY'S SCHEDULE =====
export function useTodaySchedule(filters?: { teacherId?: string; department?: string; academicYear?: string }) {
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const today = days[new Date().getDay()];

  return useTimetable({
    ...filters,
    day: today,
  });
}

// ===== LEAVE REQUESTS =====
export function useLeaveRequests(filters?: { studentId?: string; status?: string }) {
  return useQuery({
    queryKey: ["leave-requests", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.studentId) params.append("studentId", filters.studentId);
      if (filters?.status) params.append("status", filters.status);

      const response = await fetch(`/api/leave-requests?${params.toString()}`);
      if (!response.ok) {
        throw new Error("Failed to fetch leave requests list");
      }
      const data = await response.json();
      return data as any[];
    },
  });
}

// ===== SUBMIT LEAVE REQUEST =====
export function useSubmitLeaveRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      student_id: string;
      from_date: string;
      to_date: string;
      reason: string;
      type: string;
    }) => {
      const response = await fetch("/api/leave-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to submit leave request application");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leave-requests"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      toast.success("Leave request submitted successfully!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to submit leave request");
    },
  });
}

// ===== UPDATE LEAVE STATUS (approve/reject) =====
export function useUpdateLeaveStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { id: string; status: "approved" | "rejected"; approvedBy: string }) => {
      const response = await fetch("/api/leave-requests", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to update leave request status");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leave-requests"] });
      toast.success("Leave request updated!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to update leave request");
    },
  });
}

// ===== NOTIFICATIONS =====
export function useNotifications(userId: string | undefined) {
  return useQuery({
    queryKey: ["notifications", userId],
    enabled: !!userId,
    queryFn: async () => {
      const response = await fetch(`/api/notifications?userId=${userId}`);
      if (!response.ok) {
        throw new Error("Failed to fetch notifications");
      }
      const data = await response.json();
      return data as any[];
    },
    refetchInterval: 30000,
  });
}

// ===== MARK NOTIFICATION AS READ =====
export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/notifications?id=${id}`, {
        method: "PUT",
      });

      if (!response.ok) {
        throw new Error("Failed to mark notification read");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}

// ===== MARK ALL NOTIFICATIONS AS READ =====
export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (userId: string) => {
      const response = await fetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });

      if (!response.ok) {
        throw new Error("Failed to mark all notifications read");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}

// ===== ACTIVITY LOGS =====
export function useActivityLogs(limit: number = 50) {
  return useQuery({
    queryKey: ["activity-logs", limit],
    queryFn: async () => {
      const response = await fetch(`/api/activity-logs?limit=${limit}`);
      if (!response.ok) {
        throw new Error("Failed to fetch activity logs");
      }
      const data = await response.json();
      return data as any[];
    },
  });
}

// ===== PROFILES (all users) =====
export function useProfiles(filters?: { role?: string; search?: string }) {
  return useQuery({
    queryKey: ["profiles", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.role) params.append("role", filters.role);
      if (filters?.search) params.append("search", filters.search);

      const response = await fetch(`/api/profiles?${params.toString()}`);
      if (!response.ok) {
        throw new Error("Failed to fetch user profiles catalog");
      }
      const data = await response.json();
      return data as any[];
    },
  });
}
