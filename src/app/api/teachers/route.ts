import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Teacher from "@/lib/models/teachers";
import Subject from "@/lib/models/subjects";
import Profile from "@/lib/models/profiles";
import ActivityLog from "@/lib/models/activity-logs";
import { generatePublicId } from "@/lib/utils/nanoid";
import { logger } from "@/lib/logger";

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const department = searchParams.get("department");
    const search = searchParams.get("search");

    const queryFilter: any = {};
    if (department && department !== "ALL" && department !== "undefined") {
      queryFilter.department = department;
    }

    const teachers = await Teacher.find(queryFilter)
      .populate("department")
      .populate("courses")
      .populate("academic_years")
      .populate("subjects")
      .lean();

    const teacherIds = teachers.map((t) => t.id);

    const profileFilter: any = { id: { $in: teacherIds }, role: { $ne: null } };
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
          department: (teacher.department as any)?.code || "",
          department_id: (teacher.department as any)?._id || "",
          courses: teacher.courses?.map((c: any) => c.code) || [],
          course_ids: teacher.courses?.map((c: any) => c._id) || [],
          academic_years: teacher.academic_years?.map((y: any) => y.name) || [],
          academic_year_ids: teacher.academic_years?.map((y: any) => y._id) || [],
          subjects: teacher.subjects?.map((s: any) => s.name) || [],
          subject_ids: teacher.subjects?.map((s: any) => s._id) || [],
          profiles: profile || null,
        };
      })
      .filter(Boolean);

    return NextResponse.json(results, { status: 200 });
  } catch (error: any) {
    logger.error("GET teachers error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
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
      courses,
      academic_years,
      subjects,
      qualification,
      specialization,
      designation,
      phone,
      joining_date,
      status,
    } = body;

    if (!id || !email || !password_hash || !name || !employee_id || !department) {
      return NextResponse.json({ success: false, error: "Missing required faculty parameters" }, { status: 400 });
    }

    const [existingTeacherEmp, existingProfileEmail] = await Promise.all([
      Teacher.findOne({ employee_id }),
      Profile.findOne({ email: email.toLowerCase().trim() }),
    ]);

    if (existingTeacherEmp) {
      return NextResponse.json({ success: false, error: "Employee ID already registered" }, { status: 400 });
    }
    if (existingProfileEmail) {
      return NextResponse.json({ success: false, error: "Email already registered in Profiles" }, { status: 400 });
    }

    const roleObj = await Profile.db.collection("roles").findOne({ name: "teacher" });
    if (!roleObj) {
      return NextResponse.json({ success: false, error: "Teacher role not found. Please seed roles." }, { status: 500 });
    }

    await Profile.create({
      id,
      email: email.toLowerCase().trim(),
      password_hash,
      name,
      role: roleObj._id,
      is_active: status === "ACTIVE",
    });

    const teacher = await Teacher.create({
      id,
      employee_id,
      department,
      courses: courses || [],
      academic_years: academic_years || [],
      subjects: subjects || [],
      qualification,
      specialization,
      designation,
      phone,
      joining_date: joining_date || new Date(),
      status: status || "ACTIVE",
    });

    if (subjects && subjects.length > 0) {
      const newTeacherProfile = await Profile.findOne({ id }).lean();
      if (newTeacherProfile) {
        await Subject.updateMany(
          { _id: { $in: subjects } },
          { $set: { teacher: newTeacherProfile._id } }
        );
      }
    }

    await ActivityLog.create({
      id: generatePublicId("act"),
      user_name: "System",
      action: "Teacher Created",
      details: `Created teacher ${name} (${employee_id})`,
      created_at: new Date(),
    });

    logger.info(`Teacher created successfully: ${name} (${employee_id})`);
    return NextResponse.json({ success: true, data: teacher }, { status: 201 });
  } catch (error: any) {
    logger.error("POST teacher error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
