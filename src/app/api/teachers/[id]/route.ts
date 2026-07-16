import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Teacher from "@/lib/models/teachers";
import Profile from "@/lib/models/profiles";
import ActivityLog from "@/lib/models/activity-logs";
import { generatePublicId } from "@/lib/utils/nanoid";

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
      qualification,
      specialization,
    } = body;

    // Update Profile
    if (name || email) {
      const profileUpdate: any = {};
      if (name) profileUpdate.name = name;
      if (email) profileUpdate.email = email;
      await Profile.findOneAndUpdate({ id }, profileUpdate);
    }

    // Update Teacher
    const teacherUpdate: any = {};
    if (phone !== undefined) teacherUpdate.phone = phone;
    if (department) teacherUpdate.department = department;
    if (qualification !== undefined) teacherUpdate.qualification = qualification;
    if (specialization !== undefined) teacherUpdate.specialization = specialization;

    if (Object.keys(teacherUpdate).length > 0) {
      await Teacher.findOneAndUpdate({ id }, teacherUpdate);
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error("PUT teacher error:", error);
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

    await Teacher.deleteOne({ id });
    await Profile.deleteOne({ id });

    // Log deletion
    await ActivityLog.create({
      id: generatePublicId("act"),
      user_name: "System",
      action: "Teacher Deleted",
      details: `Deleted teacher profile for ${profile?.name || id}`,
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error("DELETE teacher error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
