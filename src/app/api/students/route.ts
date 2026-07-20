import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/mongodb";
import Student from "@/lib/models/students";
import Profile from "@/lib/models/profiles";
import ActivityLog from "@/lib/models/activity-logs";
import { generatePublicId } from "@/lib/utils/nanoid";
import { logger } from "@/lib/logger";

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const department = searchParams.get("department");
    const course = searchParams.get("course");
    const academicYear = searchParams.get("academicYear");
    const semester = searchParams.get("semester");
    const section = searchParams.get("section");
    const batch = searchParams.get("batch");
    const search = searchParams.get("search");

    const queryFilter: any = {};
    if (department && department !== "ALL" && department !== "undefined") queryFilter.department = department;
    if (course && course !== "ALL" && course !== "undefined") queryFilter.course = course;
    if (academicYear && academicYear !== "ALL" && academicYear !== "undefined") {
      if (academicYear.match(/^[0-9a-fA-F]{24}$/)) {
        queryFilter.academic_year = academicYear;
      }
    }
    if (semester && semester !== "ALL" && semester !== "undefined") {
      if (semester.match(/^[0-9a-fA-F]{24}$/)) {
        queryFilter.semester = semester;
      }
    }
    if (section && section !== "ALL" && section !== "undefined") {
      if (section.match(/^[0-9a-fA-F]{24}$/)) {
        queryFilter.section = section;
      }
    }
    if (batch && batch !== "ALL" && batch !== "undefined") {
      if (batch.match(/^[0-9a-fA-F]{24}$/)) {
        queryFilter.batch = batch;
      }
    }

    const students = await Student.find(queryFilter)
      .populate("department")
      .populate("course")
      .populate("academic_year")
      .populate("semester")
      .populate("section")
      .populate("batch")
      .lean();

    const studentIds = students.map((s) => s.id);

    const profileFilter: any = { id: { $in: studentIds }, role: { $ne: null } };
    if (search) {
      profileFilter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const profiles = await Profile.find(profileFilter).lean();

    // Combine and map results for compatibility
    const results = students
      .map((student) => {
        const profile = profiles.find((p) => p.id === student.id);
        if (!profile && search) return null; // Filtered out by search query
        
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
          profiles: profile || null,
        };
      })
      .filter(Boolean);

    return NextResponse.json(results, { status: 200 });
  } catch (error: any) {
    logger.error("GET students error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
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
      course,
      academic_year,
      semester,
      section,
      batch,
      phone,
      guardian_name,
      guardian_phone,
    } = body;

    if (
      !id ||
      !password ||
      !name ||
      !enrollment_number ||
      !roll_number ||
      !department ||
      !course ||
      !academic_year ||
      !semester ||
      !section ||
      !batch
    ) {
      return NextResponse.json({ success: false, error: "Missing required student parameters" }, { status: 400 });
    }

    const email = enrollment_number.trim().toLowerCase();

    // Validate duplicates
    const [existingStudentEnroll, existingStudentRoll, existingProfileEmail] = await Promise.all([
      Student.findOne({ enrollment_number }),
      Student.findOne({ roll_number }),
      Profile.findOne({ email }),
    ]);

    if (existingStudentEnroll) {
      return NextResponse.json({ success: false, error: "Enrollment Number already registered" }, { status: 400 });
    }
    if (existingStudentRoll) {
      return NextResponse.json({ success: false, error: "Roll Number already registered" }, { status: 400 });
    }
    if (existingProfileEmail) {
      return NextResponse.json({ success: false, error: "Email/Enrollment already registered in Profiles" }, { status: 400 });
    }

    // Get student role
    const roleObj = await Profile.db.collection("roles").findOne({ name: "student" });
    if (!roleObj) {
      return NextResponse.json({ success: false, error: "Student role not found in system. Please seed roles." }, { status: 500 });
    }

    // Hash password
    const salt = await bcrypt.genSalt(12);
    const password_hash = await bcrypt.hash(password, salt);

    // Create profile
    await Profile.create({
      id,
      email,
      password_hash,
      name,
      role: roleObj._id,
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
      course,
      academic_year,
      semester,
      section,
      batch,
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
      created_at: new Date(),
    });

    logger.info(`Student created successfully: ${name} (${enrollment_number})`);
    return NextResponse.json({ success: true, data: student }, { status: 201 });
  } catch (error: any) {
    logger.error("POST student error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    await connectToDatabase();

    // Find Student Role ID
    const studentRole = await Profile.db.collection("roles").findOne({ name: "student" });
    
    // Delete all documents in Student collection
    const deleteStudentResult = await Student.deleteMany({});

    // Delete all profiles with student role or matching student IDs
    let deleteProfileCount = 0;
    if (studentRole) {
      const deleteProfileResult = await Profile.deleteMany({ role: studentRole._id });
      deleteProfileCount = deleteProfileResult.deletedCount || 0;
    }

    // Log action
    await ActivityLog.create({
      id: generatePublicId("act"),
      user_name: "System",
      action: "All Students Cleared",
      details: `Deleted ${deleteStudentResult.deletedCount || 0} student records and ${deleteProfileCount} student profiles.`,
      created_at: new Date(),
    });

    logger.info(`Cleared all student records (${deleteStudentResult.deletedCount}) and profiles (${deleteProfileCount})`);

    return NextResponse.json(
      {
        success: true,
        message: "All student records removed successfully.",
        deletedStudentsCount: deleteStudentResult.deletedCount || 0,
        deletedProfilesCount: deleteProfileCount,
      },
      { status: 200 }
    );
  } catch (error: any) {
    logger.error("DELETE /api/students error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

