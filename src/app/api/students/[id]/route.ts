import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Student from "@/lib/models/students";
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

    const student = await Student.findOne({
      $or: [
        { id },
        { enrollment_number: id.toUpperCase() },
        { enrollment_number: id },
        { roll_number: id },
      ],
    })
      .populate("department")
      .populate("course")
      .populate("academic_year")
      .populate("semester")
      .populate("section")
      .populate("batch")
      .lean();

    if (!student) {
      return NextResponse.json({ success: false, error: "Student not found" }, { status: 404 });
    }

    const profile = await Profile.findOne({ id: student.id }).populate("role").lean();


    const result = {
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
      profiles: profile ? {
        ...profile,
        role: (profile.role as any)?.name || "student"
      } : null,
    };

    return NextResponse.json(result, { status: 200 });
  } catch (error: any) {
    logger.error("GET student by id error:", error);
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
      guardian_name,
      guardian_phone,
      department,
      course,
      academic_year,
      semester,
      section,
      batch,
    } = body;

    logger.info(`Updating student ${id}...`);

    // Update Profile
    if (name || email) {
      const profileUpdate: any = {};
      if (name) profileUpdate.name = name;
      if (email) profileUpdate.email = email;
      await Profile.findOneAndUpdate({ id }, profileUpdate);
    }

    // Update Student
    const studentUpdate: any = {};
    if (phone !== undefined) studentUpdate.phone = phone;
    if (guardian_name !== undefined) studentUpdate.guardian_name = guardian_name;
    if (guardian_phone !== undefined) studentUpdate.guardian_phone = guardian_phone;
    if (department) studentUpdate.department = department;
    if (course) studentUpdate.course = course;
    if (academic_year) studentUpdate.academic_year = academic_year;
    if (semester) studentUpdate.semester = semester;
    if (section) studentUpdate.section = section;
    if (batch) studentUpdate.batch = batch;

    if (Object.keys(studentUpdate).length > 0) {
      await Student.findOneAndUpdate({ id }, studentUpdate);
    }

    logger.info(`Student ${id} updated successfully.`);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    logger.error("PUT student error:", error);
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

    // Fetch details for logging
    const profile = await Profile.findOne({ id }).lean();

    // Delete student & profile
    await Student.deleteOne({ id });
    await Profile.deleteOne({ id });

    // Log deletion
    await ActivityLog.create({
      id: generatePublicId("act"),
      user_name: "System",
      action: "Student Deleted",
      details: `Deleted student profile for ${profile?.name || id}`,
      created_at: new Date(),
    });

    logger.info(`Deleted student account and profile for ${id}`);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    logger.error("DELETE student error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
