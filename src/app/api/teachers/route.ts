import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Teacher from "@/lib/models/teachers";
import Profile from "@/lib/models/profiles";
import ActivityLog from "@/lib/models/activity-logs";
import { generatePublicId } from "@/lib/utils/nanoid";

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const department = searchParams.get("department");
    const search = searchParams.get("search");

    const queryFilter: any = {};
    if (department) queryFilter.department = department;

    const teachers = await Teacher.find(queryFilter).lean();
    const teacherIds = teachers.map((t) => t.id);

    const profileFilter: any = { id: { $in: teacherIds }, role: "teacher" };
    if (search) {
      profileFilter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const profiles = await Profile.find(profileFilter).lean();

    const results = teachers
      .map((teacher) => {
        const profile = profiles.find((p) => p.id === teacher.id);
        if (!profile && search) return null;
        return {
          ...teacher,
          profiles: profile || null,
        };
      })
      .filter(Boolean);

    return NextResponse.json(results, { status: 200 });
  } catch (error: any) {
    console.error("GET teachers error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const body = await request.json();
    const {
      id,
      email,
      password_hash,
      name,
      employee_id,
      department,
      qualification,
      specialization,
      phone,
    } = body;

    if (!id || !email || !password_hash || !name || !employee_id || !department) {
      return NextResponse.json({ error: "Missing required faculty parameters" }, { status: 400 });
    }

    // Create profile
    await Profile.create({
      id,
      email,
      password_hash,
      name,
      role: "teacher",
      is_active: true,
    });

    // Create teacher record
    await Teacher.create({
      id,
      employee_id,
      department,
      qualification,
      specialization,
      phone,
    });

    // Log action
    await ActivityLog.create({
      id: generatePublicId("act"),
      user_name: "System",
      action: "Teacher Created",
      details: `Created teacher ${name} (${employee_id})`,
    });

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error: any) {
    console.error("POST teacher error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
