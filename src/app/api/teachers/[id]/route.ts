import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Teacher from "@/lib/models/teachers";
import Subject from "@/lib/models/subjects";
import Profile from "@/lib/models/profiles";
import ActivityLog from "@/lib/models/activity-logs";
import { generatePublicId } from "@/lib/utils/nanoid";
import { logger } from "@/lib/logger";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const resolvedParams = await params;
    const { id } = resolvedParams;

    const teacher = await Teacher.findOne({ id })
      .populate("department")
      .populate("courses")
      .populate("academic_years")
      .populate("subjects")
      .lean();

    if (!teacher) {
      return NextResponse.json({ error: "Teacher not found" }, { status: 404 });
    }

    const profile = await Profile.findOne({ id }).populate("role").lean();

    const result = {
      ...teacher,
      department: (teacher.department as any)?.code || "",
      department_id: (teacher.department as any)?._id || "",
      courses: teacher.courses?.map((c: any) => c.code) || [],
      course_ids: teacher.courses?.map((c: any) => c._id) || [],
      academic_years: teacher.academic_years?.map((y: any) => y.name) || [],
      academic_year_ids: teacher.academic_years?.map((y: any) => y._id) || [],
      subjects: teacher.subjects?.map((s: any) => s.name) || [],
      subject_ids: teacher.subjects?.map((s: any) => s._id) || [],
      profiles: profile ? {
        ...profile,
        role: (profile.role as any)?.name || "teacher"
      } : null,
    };

    return NextResponse.json(result, { status: 200 });
  } catch (error: any) {
    logger.error("GET teacher by id error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const resolvedParams = await params;
    const { id } = resolvedParams;
    const body = await request.json();

    const {
      name,
      email,
      phone,
      department,
      courses,
      academic_years,
      subjects,
      qualification,
      specialization,
      designation,
      status,
    } = body;

    logger.info(`Updating teacher ${id}...`);

    // Update Profile
    if (name || email || status) {
      const profileUpdate: any = {};
      if (name) profileUpdate.name = name;
      if (email) profileUpdate.email = email;
      if (status) profileUpdate.is_active = status === "ACTIVE";
      await Profile.findOneAndUpdate({ id }, profileUpdate);
    }

    // Update Teacher
    const teacherUpdate: any = {};
    if (phone !== undefined) teacherUpdate.phone = phone;
    if (department) teacherUpdate.department = department;
    if (courses !== undefined) teacherUpdate.courses = courses;
    if (academic_years !== undefined) teacherUpdate.academic_years = academic_years;
    if (subjects !== undefined) teacherUpdate.subjects = subjects;
    if (qualification !== undefined) teacherUpdate.qualification = qualification;
    if (specialization !== undefined) teacherUpdate.specialization = specialization;
    if (designation !== undefined) teacherUpdate.designation = designation;
    if (status !== undefined) teacherUpdate.status = status;

    if (Object.keys(teacherUpdate).length > 0) {
      await Teacher.findOneAndUpdate({ id }, teacherUpdate);
    }

    if (subjects !== undefined) {
      const teacherProfile = await Profile.findOne({ id }).lean();
      if (teacherProfile) {
        await Subject.updateMany(
          { teacher: teacherProfile._id, _id: { $nin: subjects } },
          { $unset: { teacher: "" } }
        );
        if (subjects.length > 0) {
          await Subject.updateMany(
            { _id: { $in: subjects } },
            { $set: { teacher: teacherProfile._id } }
          );
        }
      }
    }

    logger.info(`Teacher ${id} updated successfully.`);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    logger.error("PUT teacher error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const resolvedParams = await params;
    const { id } = resolvedParams;

    const profile = await Profile.findOne({ id }).lean();

    if (profile) {
      await Subject.updateMany({ teacher: profile._id }, { $unset: { teacher: "" } });
    }
    await Teacher.deleteOne({ id });
    await Profile.deleteOne({ id });

    // Log deletion
    await ActivityLog.create({
      id: generatePublicId("act"),
      user_name: "System",
      action: "Teacher Deleted",
      details: `Deleted teacher profile for ${profile?.name || id}`,
      created_at: new Date(),
    });

    logger.info(`Deleted teacher account and profile for ${id}`);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    logger.error("DELETE teacher error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
