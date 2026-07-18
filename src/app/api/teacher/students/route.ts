import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { connectToDatabase } from "@/lib/mongodb";
import Teacher from "@/lib/models/teachers";
import Student from "@/lib/models/students";
import Subject from "@/lib/models/subjects";
import Profile from "@/lib/models/profiles";
import ActivityLog from "@/lib/models/activity-logs";
import { generatePublicId } from "@/lib/utils/nanoid";
import { logger } from "@/lib/logger";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "your-super-secret-jwt-key-min-32-chars"
);

async function getTeacherFromToken(request: NextRequest) {
  const token = request.cookies.get("auth_token")?.value;
  if (!token) return null;
  try {
    const verified = await jwtVerify(token, JWT_SECRET);
    return verified.payload as any;
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const user = await getTeacherFromToken(request);
    if (!user || user.role !== "teacher") {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const teacher = await Teacher.findOne({ id: user.id }).lean();
    if (!teacher) {
      return NextResponse.json({ success: false, error: "Teacher profile not found" }, { status: 404 });
    }

    const teacherProfile = await Profile.findOne({ id: user.id }).lean();
    if (!teacherProfile) {
      return NextResponse.json({ success: false, error: "Teacher profile not found" }, { status: 404 });
    }

    const subjects = await Subject.find({
      _id: { $in: teacher.subjects },
      department: teacher.department,
      course: { $in: teacher.courses },
      academic_year: { $in: teacher.academic_years },
    }).lean();

    if (subjects.length === 0) {
      return NextResponse.json({ data: [], success: true }, { status: 200 });
    }

    const matchConditions = subjects.map((sub: any) => ({
      department: sub.department,
      course: sub.course,
      academic_year: sub.academic_year,
      semester: sub.semester,
    }));

    const students = await Student.find({
      $or: matchConditions,
    })
      .populate("department")
      .populate("course")
      .populate("academic_year")
      .populate("semester")
      .populate("section")
      .populate("batch")
      .lean();

    const studentIds = students.map((s) => s.id);
    const profiles = await Profile.find({ id: { $in: studentIds } }).lean();

    const results = students.map((student) => {
      const profile = profiles.find((p) => p.id === student.id);
      return {
        ...student,
        department: (student.department as any)?.code || "",
        department_id: (student.department as any)?._id || "",
        course: (student.course as any)?.code || "",
        course_id: (student.course as any)?._id || "",
        academic_year: (student.academic_year as any)?.name || "",
        academic_year_id: (student.academic_year as any)?._id || "",
        semester: (student.semester as any)?.name || "",
        semester_id: (student.semester as any)?._id || "",
        section: (student.section as any)?.name || "",
        section_id: (student.section as any)?._id || "",
        batch: (student.batch as any)?.name || "",
        batch_id: (student.batch as any)?._id || "",
        subjects: subjects
          .filter(
            (s: any) =>
              s.department?.toString() === student.department?._id?.toString() &&
              s.course?.toString() === student.course?._id?.toString() &&
              s.academic_year?.toString() === student.academic_year?._id?.toString() &&
              s.semester?.toString() === student.semester?._id?.toString()
          )
          .map((s: any) => s.name),
        profiles: profile || null,
      };
    });

    return NextResponse.json({ data: results, success: true }, { status: 200 });
  } catch (error: any) {
    logger.error("GET teacher/students error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const user = await getTeacherFromToken(request);
    if (!user || user.role !== "teacher") {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const teacher = await Teacher.findOne({ id: user.id }).lean();
    if (!teacher) {
      return NextResponse.json({ success: false, error: "Teacher profile not found" }, { status: 404 });
    }

    const teacherProfile = await Profile.findOne({ id: user.id }).lean();
    if (!teacherProfile) {
      return NextResponse.json({ success: false, error: "Teacher profile not found" }, { status: 404 });
    }

    const subjects = await Subject.find({
      _id: { $in: teacher.subjects },
      department: teacher.department,
      course: { $in: teacher.courses },
      academic_year: { $in: teacher.academic_years },
    }).lean();

    const allowedDeptCourseYearSem = subjects.map((s: any) => ({
      department: s.department.toString(),
      course: s.course.toString(),
      academic_year: s.academic_year.toString(),
      semester: s.semester.toString(),
    }));

    const body = await request.json();
    const {
      id, password, name, enrollment_number, roll_number,
      department, course, academic_year, semester, section, batch,
      phone, guardian_name, guardian_phone,
    } = body;

    if (!id || !password || !name || !enrollment_number || !roll_number || !department || !course || !academic_year || !semester || !section || !batch) {
      return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 });
    }

    if (department !== teacher.department.toString()) {
      return NextResponse.json(
        { success: false, error: "You can only add students to your assigned department" },
        { status: 403 }
      );
    }

    if (!teacher.courses.some((c: any) => c.toString() === course)) {
      return NextResponse.json(
        { success: false, error: "You can only add students to your assigned courses" },
        { status: 403 }
      );
    }

    if (!teacher.academic_years.some((y: any) => y.toString() === academic_year)) {
      return NextResponse.json(
        { success: false, error: "You can only add students to your assigned academic years" },
        { status: 403 }
      );
    }

    const isAllowed = allowedDeptCourseYearSem.some(
      (c) =>
        c.department === department &&
        c.course === course &&
        c.academic_year === academic_year &&
        c.semester === semester
    );

    if (!isAllowed) {
      return NextResponse.json(
        { success: false, error: "You can only add students to subjects you teach" },
        { status: 403 }
      );
    }

    const email = enrollment_number.trim().toLowerCase();
    const [existingEnroll, existingRoll, existingEmail] = await Promise.all([
      Student.findOne({ enrollment_number }),
      Student.findOne({ roll_number }),
      Profile.findOne({ email }),
    ]);

    if (existingEnroll) return NextResponse.json({ success: false, error: "Enrollment Number already exists" }, { status: 400 });
    if (existingRoll) return NextResponse.json({ success: false, error: "Roll Number already exists" }, { status: 400 });
    if (existingEmail) return NextResponse.json({ success: false, error: "Email already exists" }, { status: 400 });

    const roleObj = await Profile.db.collection("roles").findOne({ name: "student" });
    if (!roleObj) return NextResponse.json({ success: false, error: "Student role not found" }, { status: 500 });

    const bcrypt = require("bcryptjs");
    const salt = await bcrypt.genSalt(12);
    const password_hash = await bcrypt.hash(password, salt);

    await Profile.create({
      id, email, password_hash, name, role: roleObj._id, is_active: true,
    });

    const student = await Student.create({
      id, email, password: password_hash, enrollment_number, roll_number,
      department, course, academic_year, semester, section, batch,
      phone, guardian_name, guardian_phone,
      mustChangePassword: true, accountStatus: "ACTIVE",
    });

    await ActivityLog.create({
      id: generatePublicId("act"),
      user_id: user.id,
      user_name: user.name || "Teacher",
      action: "Student Added by Teacher",
      details: `Added student ${name} (${enrollment_number})`,
      created_at: new Date(),
    });

    return NextResponse.json({ success: true, data: student }, { status: 201 });
  } catch (error: any) {
    logger.error("POST teacher/students error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
