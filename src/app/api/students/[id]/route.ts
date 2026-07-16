import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Student from "@/lib/models/students";
import Profile from "@/lib/models/profiles";
import ActivityLog from "@/lib/models/activity-logs";
import { generatePublicId } from "@/lib/utils/nanoid";
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const resolvedParams = await params;
    const { id } = resolvedParams;

    const student = await Student.findOne({ id }).lean();
    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    const profile = await Profile.findOne({ id }).lean();

    return NextResponse.json({
      ...student,
      profiles: profile || null,
    }, { status: 200 });
  } catch (error: any) {
    console.error("GET student by id error:", error);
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
      academic_year,
    } = body;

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
    if (academic_year) studentUpdate.academic_year = academic_year;

    if (Object.keys(studentUpdate).length > 0) {
      await Student.findOneAndUpdate({ id }, studentUpdate);
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error("PUT student error:", error);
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
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error("DELETE student error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
