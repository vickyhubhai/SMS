import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Student from "@/lib/models/students";
import Teacher from "@/lib/models/teachers";
import Subject from "@/lib/models/subjects";
import Attendance from "@/lib/models/attendance";
import LeaveRequest from "@/lib/models/leave-requests";
import Profile from "@/lib/models/profiles";

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const mode = searchParams.get("mode"); // "admin" | "teacher" | "student"
    const id = searchParams.get("id"); // specific user ID

    if (mode === "admin") {
      const today = new Date().toISOString().split("T")[0];

      const [studentsCount, teachersCount, subjectsCount, todayTotal, todayPresent, pendingLeaves, studentsList] =
        await Promise.all([
          Student.countDocuments(),
          Teacher.countDocuments(),
          Subject.countDocuments({ is_active: true }),
          Attendance.countDocuments({ date: today }),
          Attendance.countDocuments({ date: today, status: "present" }),
          LeaveRequest.countDocuments({ status: "pending" }),
          Student.find({}, "department").lean(),
        ]);

      const departments = new Set(studentsList.map((s) => s.department));
      const rate = todayTotal > 0 ? Math.round((todayPresent / todayTotal) * 100 * 10) / 10 : 0;

      // Weekly attendance calculations
      const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const weeklyAttendance: any[] = [];
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split("T")[0];
        const dayName = days[date.getDay()];

        const [total, present] = await Promise.all([
          Attendance.countDocuments({ date: dateStr }),
          Attendance.countDocuments({ date: dateStr, status: "present" }),
        ]);

        const pct = total > 0 ? Math.round((present / total) * 100) : 0;
        weeklyAttendance.push({
          day: dayName,
          date: dateStr,
          attendance: pct,
          total,
          present,
        });
      }

      // Department enrollment breakdown
      const deptCounts: Record<string, number> = {};
      studentsList.forEach((s) => {
        deptCounts[s.department] = (deptCounts[s.department] || 0) + 1;
      });
      const colors = ["#7c3aed", "#3b82f6", "#10b981", "#f59e0b", "#ef4444"];
      const departmentEnrollment = Object.entries(deptCounts).map(([name, value], idx) => ({
        name,
        value,
        color: colors[idx % colors.length],
      }));

      return NextResponse.json({
        stats: {
          totalStudents: studentsCount,
          totalTeachers: teachersCount,
          totalSubjects: subjectsCount,
          totalDepartments: departments.size,
          todayAttendanceTotal: todayTotal,
          todayPresentCount: todayPresent,
          todayAttendanceRate: rate,
          pendingLeaves,
        },
        weeklyAttendance,
        departmentEnrollment,
      });
    }

    if (mode === "teacher") {
      if (!id) return NextResponse.json({ error: "Missing id for mode teacher" }, { status: 400 });

      // Get teacher's department
      const teacher = await Teacher.findOne({ id }).lean();
      const department = teacher?.department || "";

      // Count students in department
      const assignedStudents = await Student.countDocuments({ department });

      // Get attendance records marked by this teacher
      const markedRecords = await Attendance.find({ marked_by: id }).lean();
      const totalMarked = markedRecords.length;
      const presentMarked = markedRecords.filter((r) => r.status === "present").length;
      const avgAttendance = totalMarked > 0 ? Math.round((presentMarked / totalMarked) * 100 * 10) / 10 : 0;

      // Find critical students (below 75% attendance) in the teacher's department
      const studentsInDept = await Student.find({ department }).lean();
      const studentIds = studentsInDept.map((s) => s.id);
      const studentProfiles = await Profile.find({ id: { $in: studentIds } }).lean();

      const criticalStudents: any[] = [];
      for (const stu of studentsInDept) {
        const [total, present] = await Promise.all([
          Attendance.countDocuments({ student_id: stu.id }),
          Attendance.countDocuments({ student_id: stu.id, status: "present" }),
        ]);

        const pct = total > 0 ? Math.round((present / total) * 100) : 100;
        if (pct < 75 && total > 0) {
          const profile = studentProfiles.find((p) => p.id === stu.id);
          criticalStudents.push({
            id: stu.id,
            name: profile?.name || "Unknown",
            rollNumber: stu.roll_number,
            department: stu.department,
            attendancePercentage: pct,
            totalClasses: total,
            presentCount: present,
          });
        }
      }

      return NextResponse.json({
        stats: {
          assignedStudents,
          avgAttendance,
          department,
        },
        criticalStudents: criticalStudents.sort((a, b) => a.attendancePercentage - b.attendancePercentage),
      });
    }

    if (mode === "student") {
      if (!id) return NextResponse.json({ error: "Missing id for mode student" }, { status: 400 });

      const [totalLectures, presentDays, absentDays, studentObj] = await Promise.all([
        Attendance.countDocuments({ student_id: id }),
        Attendance.countDocuments({ student_id: id, status: "present" }),
        Attendance.countDocuments({ student_id: id, status: "absent" }),
        Student.findOne({ id }).lean(),
      ]);

      const overallPercentage = totalLectures > 0 ? Math.round((presentDays / totalLectures) * 100) : 0;

      // Subject-wise attendance calculation
      const subjects = await Subject.find({
        department: studentObj?.department,
        academic_year: studentObj?.academic_year,
        is_active: true,
      }).lean();

      const subjectAttendance: any[] = [];
      for (const sub of subjects) {
        const [total, present] = await Promise.all([
          Attendance.countDocuments({ student_id: id, subject_id: sub.id }),
          Attendance.countDocuments({ student_id: id, subject_id: sub.id, status: "present" }),
        ]);

        const pct = total > 0 ? Math.round((present / total) * 100) : 0;
        subjectAttendance.push({
          subjectId: sub.id,
          subjectName: sub.name,
          subjectCode: sub.code,
          totalClasses: total,
          presentCount: present,
          attendancePercentage: pct,
        });
      }

      return NextResponse.json({
        stats: {
          overallPercentage,
          totalLectures,
          presentDays,
          absentDays,
        },
        subjectAttendance,
      });
    }

    return NextResponse.json({ error: "Invalid mode parameter" }, { status: 400 });
  } catch (error: any) {
    console.error("GET dashboard-stats error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
