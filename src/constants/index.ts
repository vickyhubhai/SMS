// ============================================
// Academy Ledger - Application Constants
// ============================================

import type { Department, AcademicYear, AttendanceStatus } from "@/types";

export const APP_NAME = "Academy Ledger";
export const APP_DESCRIPTION =
  "Enterprise-grade AI-powered College Attendance Management System";
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

// --- Departments ---
export const DEPARTMENTS: { value: Department; label: string; description: string }[] = [
  {
    value: "BCA",
    label: "BCA",
    description: "Bachelor of Computer Applications",
  },
  {
    value: "BSc IT",
    label: "BSc IT",
    description: "Bachelor of Science in Information Technology",
  },
];

// --- Academic Years ---
export const ACADEMIC_YEARS: { value: AcademicYear; label: string; order: number }[] = [
  { value: "First Year", label: "First Year", order: 1 },
  { value: "Second Year", label: "Second Year", order: 2 },
  { value: "Third Year", label: "Third Year", order: 3 },
  { value: "Fourth Year", label: "Fourth Year", order: 4 },
];

// --- Attendance Statuses ---
export const ATTENDANCE_STATUSES: {
  value: AttendanceStatus;
  label: string;
  color: string;
  icon: string;
}[] = [
  { value: "present", label: "Present", color: "#22c55e", icon: "✓" },
  { value: "absent", label: "Absent", color: "#ef4444", icon: "✗" },
  { value: "late", label: "Late", color: "#f59e0b", icon: "⏰" },
  { value: "medical_leave", label: "Medical Leave", color: "#3b82f6", icon: "🏥" },
  { value: "official_leave", label: "Official Leave", color: "#8b5cf6", icon: "📋" },
  { value: "half_day", label: "Half Day", color: "#06b6d4", icon: "½" },
];

// --- Days ---
export const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

// --- Navigation ---
export const MARKETING_NAV = [
  { label: "Home", href: "/" },
  { label: "Features", href: "/features" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

export const STUDENT_NAV = [
  { label: "Dashboard", href: "", icon: "LayoutDashboard" },
  { label: "Attendance", href: "/attendance", icon: "CalendarCheck" },
  { label: "Subjects", href: "/subjects", icon: "BookOpen" },
  { label: "Timetable", href: "/timetable", icon: "Clock" },
  { label: "Leave Requests", href: "/leave-requests", icon: "FileText" },
  { label: "Notifications", href: "/notifications", icon: "Bell" },
  { label: "Profile", href: "/profile", icon: "User" },
] as const;

export const TEACHER_NAV = [
  { label: "Dashboard", href: "", icon: "LayoutDashboard" },
  { label: "Take Attendance", href: "/take-attendance", icon: "ClipboardCheck" },
  { label: "History", href: "/attendance-history", icon: "History" },
  { label: "Students", href: "/students", icon: "Users" },
  { label: "Subjects", href: "/subjects", icon: "BookOpen" },
  { label: "Analytics", href: "/analytics", icon: "BarChart3" },
  { label: "Reports", href: "/reports", icon: "FileBarChart" },
] as const;

export const ADMIN_NAV = [
  { label: "Dashboard", href: "", icon: "LayoutDashboard" },
  { label: "Students", href: "/students", icon: "GraduationCap" },
  { label: "Teachers", href: "/teachers", icon: "Users" },
  { label: "Departments", href: "/departments", icon: "Building2" },
  { label: "Subjects", href: "/subjects", icon: "BookOpen" },
  { label: "Attendance", href: "/attendance", icon: "CalendarCheck" },
  { label: "Attendance History", href: "/attendance-history", icon: "History" },
  { label: "Analytics", href: "/analytics", icon: "BarChart3" },
  { label: "Reports", href: "/reports", icon: "FileBarChart" },
  { label: "Users", href: "/users", icon: "UserCog" },
  { label: "Logs", href: "/logs", icon: "ScrollText" },
  { label: "Security", href: "/security", icon: "Shield" },
  { label: "Settings", href: "/settings", icon: "Settings" },
] as const;

// --- Attendance thresholds ---
export const ATTENDANCE_THRESHOLDS = {
  DANGER: 50,
  WARNING: 65,
  LOW: 75,
  GOOD: 85,
  EXCELLENT: 95,
} as const;

// --- Pagination ---
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;
