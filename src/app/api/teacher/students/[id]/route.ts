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

async function canTeacherManageStudent(teacherId: string, studentId: string) {
  const teacher = await Teacher.findOne({ id: teacherId }).lean() as any;
  if (!teacher) return false;

  const teacherProfile = await Profile.findOne({ id: teacherId }).lean();
  if (!teacherProfile) return false;

  const subjects = await Subject.find({
    _id: { $in: teacher.subjects },
    department: teacher.department,
    course: { $in: teacher.courses },
    academic_year: { $in: teacher.academic_years },
  }).lean();

  const student = await Student.findOne({ id: studentId }).lean() as any;
  if (!student) return false;

  return subjects.some(
    (s: any) =>
      s.department?.toString() === student.department?.toString() &&
      s.course?.toString() === student.course?.toString() &&
      s.academic_year?.toString() === student.academic_year?.toString() &&
      s.semester?.toString() === student.semester?.toString()
  );
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const user = await getTeacherFromToken(request);
    if (!user || user.role !== "teacher") {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const allowed = await canTeacherManageStudent(user.id, id);
    if (!allowed) {
      return NextResponse.json(
        { success: false, error: "You can only edit students from subjects you teach" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { name, email, phone, guardian_name, guardian_phone } = body;

    const student = await Student.findOne({ id });
    if (!student) {
      return NextResponse.json({ success: false, error: "Student not found" }, { status: 404 });
    }

    if (name || email) {
      await Profile.findOneAndUpdate(
        { id },
        { ...(name && { name }), ...(email && { email: email.toLowerCase() }) },
        { new: true }
      );
    }

    await Student.findOneAndUpdate(
      { id },
      {
        ...(phone !== undefined && { phone }),
        ...(guardian_name !== undefined && { guardian_name }),
        ...(guardian_phone !== undefined && { guardian_phone }),
      },
      { new: true }
    );

    await ActivityLog.create({
      id: generatePublicId("act"),
      user_id: user.id,
      user_name: user.name || "Teacher",
      action: "Student Updated by Teacher",
      details: `Updated student ${name || id}`,
      created_at: new Date(),
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    logger.error("PUT teacher/students error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const user = await getTeacherFromToken(request);
    if (!user || user.role !== "teacher") {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const allowed = await canTeacherManageStudent(user.id, id);
    if (!allowed) {
      return NextResponse.json(
        { success: false, error: "You can only remove students from subjects you teach" },
        { status: 403 }
      );
    }

    const student = await Student.findOne({ id });
    if (!student) {
      return NextResponse.json({ success: false, error: "Student not found" }, { status: 404 });
    }

    await Student.findOneAndDelete({ id });
    await Profile.findOneAndDelete({ id });

    await ActivityLog.create({
      id: generatePublicId("act"),
      user_id: user.id,
      user_name: user.name || "Teacher",
      action: "Student Removed by Teacher",
      details: `Removed student ${student.enrollment_number || id}`,
      created_at: new Date(),
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    logger.error("DELETE teacher/students error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
