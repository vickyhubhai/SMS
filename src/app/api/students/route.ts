import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Student from "@/lib/models/students";
import Profile from "@/lib/models/profiles";
import ActivityLog from "@/lib/models/activity-logs";
import { generatePublicId } from "@/lib/utils/nanoid";

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const department = searchParams.get("department");
    const academicYear = searchParams.get("academicYear");
    const search = searchParams.get("search");

    const queryFilter: any = {};
    if (department) queryFilter.department = department;
    if (academicYear) queryFilter.academic_year = academicYear;

    const students = await Student.find(queryFilter).lean();
    const studentIds = students.map((s) => s.id);

    const profileFilter: any = { id: { $in: studentIds }, role: "student" };
    if (search) {
      profileFilter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const profiles = await Profile.find(profileFilter).lean();

    // Combine results
    let results = students
      .map((student) => {
        const profile = profiles.find((p) => p.id === student.id);
        if (!profile && search) return null; // Filtered out by search query
        return {
          ...student,
          profiles: profile || null,
        };
      })
      .filter(Boolean);

    return NextResponse.json(results, { status: 200 });
  } catch (error: any) {
    console.error("GET students error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const body = await request.json();
    const {
      id,
      password,
      name,
      enrollment_number,
      roll_number,
      department,
      academic_year,
      phone,
      guardian_name,
      guardian_phone,
    } = body;

    if (!id || !password || !name || !enrollment_number || !roll_number || !department || !academic_year) {
      return NextResponse.json({ error: "Missing required student parameters" }, { status: 400 });
    }

    const email = enrollment_number.trim();
    
    // Hash password
    const bcrypt = require("bcryptjs");
    const salt = await bcrypt.genSalt(12);
    const password_hash = await bcrypt.hash(password, salt);

    // Create profile
    const profile = await Profile.create({
      id,
      email,
      password_hash,
      name,
      role: "student",
      is_active: true,
    });

    // Create student
    const student = await Student.create({
      id,
      email,
      password: password_hash,
      enrollment_number,
      roll_number,
      department,
      academic_year,
      phone,
      guardian_name,
      guardian_phone,
      mustChangePassword: true,
      accountStatus: "ACTIVE",
    });

    // Log action
    await ActivityLog.create({
      id: generatePublicId("act"),
      user_name: "System",
      action: "Student Created",
      details: `Enrolled student ${name} (${enrollment_number})`,
    });

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error: any) {
    console.error("POST student error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
