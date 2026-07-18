// ============================================
// Academy Ledger - Core Type Definitions
// Aligned with database schema
// ============================================

// --- Roles ---
export type UserRole = "student" | "teacher" | "admin";

export type AttendanceStatus =
  | "present"
  | "absent"
  | "late"
  | "medical_leave"
  | "official_leave"
  | "half_day";

export type LeaveStatus = "pending" | "approved" | "rejected";

export type Department = "BCA" | "BSc IT";

export type AcademicYear = "First Year" | "Second Year" | "Third Year" | "Fourth Year";

export type LeaveType = "medical" | "personal" | "official" | "other";

export type NotificationType = "info" | "warning" | "success" | "error" | "attendance" | "leave" | "announcement";

// --- Profile (DB: profiles) ---
export interface Profile {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// --- Student Detail (DB: students, joined with profiles) ---
export interface StudentRecord {
  id: string;
  enrollment_number: string;
  roll_number: string;
  department: string;
  academic_year: string;
  phone?: string | null;
  guardian_name?: string | null;
  guardian_phone?: string | null;
  join_date: string;
  // Joined from profiles
  profiles?: Profile;
}

// --- Teacher Detail (DB: teachers, joined with profiles) ---
export interface TeacherRecord {
  id: string;
  employee_id: string;
  department: string;
  qualification?: string | null;
  specialization?: string | null;
  phone?: string | null;
  // Joined from profiles
  profiles?: Profile;
}

// --- Subject (DB: subjects) ---
export interface SubjectRecord {
  id: string;
  name: string;
  code: string;
  department: string;
  academic_year: string;
  teacher_id?: string | null;
  credits: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  // Joined
  profiles?: Pick<Profile, "name" | "email"> | null;
}

// --- Attendance Record (DB: attendance_records) ---
export interface AttendanceRecordRow {
  id: string;
  student_id: string;
  subject_id: string;
  section_id?: string | null;
  batch_id?: string | null;
  date: string;
  day_name?: string;
  slot_id?: string;
  slot_start?: string;
  slot_end?: string;
  status: AttendanceStatus;
  marked_by?: string | null;
  updated_by?: string | null;
  academic_year?: string | null;
  semester?: string | null;
  marked_at: string;
  created_at?: string;
  updated_at?: string;
  remarks?: string | null;
  // Joined
  subjects?: Pick<SubjectRecord, "name" | "code"> | null;
  profiles?: Pick<Profile, "name"> | null; // student's profile
}

// --- Attendance Session (aggregated for history) ---
export interface AttendanceSession {
  date: string;
  day_name: string;
  slot_id: string;
  slot_start: string;
  slot_end: string;
  subject_id: string;
  subject_name: string;
  subject_code: string;
  section?: string;
  batch?: string;
  teacher_id: string;
  teacher_name: string;
  academic_year?: string;
  semester?: string;
  total_students: number;
  present_count: number;
  absent_count: number;
  late_count: number;
  attendance_percentage: number;
  created_at: string;
  updated_at: string;
  record_ids: string[];
}

// --- Leave Request (DB: leave_requests) ---
export interface LeaveRequestRecord {
  id: string;
  student_id: string;
  from_date: string;
  to_date: string;
  reason: string;
  type: LeaveType;
  status: LeaveStatus;
  approved_by?: string | null;
  approved_at?: string | null;
  created_at: string;
  updated_at: string;
}

// --- Timetable Entry (DB: timetable_entries) ---
export interface TimetableEntryRecord {
  id: string;
  department: string;
  academic_year: string;
  day: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday";
  start_time: string;
  end_time: string;
  subject_id: string;
  teacher_id: string;
  room?: string | null;
  // Joined
  subjects?: Pick<SubjectRecord, "name" | "code"> | null;
  profiles?: Pick<Profile, "name"> | null;
}

// --- Notification (DB: notifications) ---
export interface NotificationRecord {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: NotificationType;
  is_read: boolean;
  link?: string | null;
  created_at: string;
}

// --- Announcement (DB: announcements) ---
export interface AnnouncementRecord {
  id: string;
  title: string;
  content: string;
  author_id?: string | null;
  target_role?: string | null;
  department?: string | null;
  is_pinned: boolean;
  created_at: string;
  updated_at: string;
  // Joined
  profiles?: Pick<Profile, "name"> | null;
}

// --- Activity Log (DB: activity_logs) ---
export interface ActivityLogRecord {
  id: string;
  user_id?: string | null;
  user_name: string;
  action: string;
  details: string;
  created_at: string;
}

// --- Analytics (computed, not DB) ---
export interface DashboardStats {
  totalStudents: number;
  totalTeachers: number;
  totalSubjects: number;
  totalDepartments: number;
  todayAttendanceTotal: number;
  todayPresentCount: number;
  todayAttendanceRate: number;
  pendingLeaves: number;
}

export interface SubjectAttendanceStats {
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  totalClasses: number;
  presentCount: number;
  attendancePercentage: number;
}

export interface WeeklyAttendancePoint {
  day: string;
  date: string;
  attendance: number;
  total: number;
  present: number;
}

export interface CriticalStudent {
  id: string;
  name: string;
  rollNumber: string;
  department: string;
  attendancePercentage: number;
  totalClasses: number;
  presentCount: number;
}

// --- API Response ---
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// --- Session ---
export interface UserSession {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  avatar?: string | null;
  department?: string;
  academicYear?: string;
  mustChangePassword?: boolean;
}
