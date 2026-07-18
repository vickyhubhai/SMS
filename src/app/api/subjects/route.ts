import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Subject from "@/lib/models/subjects";
import Profile from "@/lib/models/profiles";
import AcademicYear from "@/lib/models/academic-years";
import Semester from "@/lib/models/semesters";
import Department from "@/lib/models/departments";
import Course from "@/lib/models/courses";
import { logger } from "@/lib/logger";

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const department = searchParams.get("department");
    const course = searchParams.get("course");
    const academicYear = searchParams.get("academicYear");
    const semester = searchParams.get("semester");
    const teacherId = searchParams.get("teacherId"); // custom Profile string ID

    const filter: any = {};
    if (department && department !== "ALL" && department !== "undefined") {
      if (department.match(/^[0-9a-fA-F]{24}$/)) {
        filter.department = department;
      } else {
        const dept = await Department.findOne({ code: department }).lean();
        if (dept) filter.department = dept._id;
      }
    }
    if (course && course !== "ALL" && course !== "undefined") {
      if (course.match(/^[0-9a-fA-F]{24}$/)) {
        filter.course = course;
      } else {
        const crs = await Course.findOne({ code: course }).lean();
        if (crs) filter.course = crs._id;
      }
    }
    if (academicYear && academicYear !== "ALL" && academicYear !== "undefined") {
      if (academicYear.match(/^[0-9a-fA-F]{24}$/)) {
        filter.academic_year = academicYear;
      } else {
        const ay = await AcademicYear.findOne({ name: academicYear }).lean();
        if (ay) filter.academic_year = ay._id;
      }
    }
    if (semester && semester !== "ALL" && semester !== "undefined") {
      if (semester.match(/^[0-9a-fA-F]{24}$/)) {
        filter.semester = semester;
      } else {
        const sem = await Semester.findOne({ name: semester }).lean();
        if (sem) filter.semester = sem._id;
      }
    }

    if (teacherId && teacherId !== "ALL" && teacherId !== "undefined") {
      const prof = await Profile.findOne({ id: teacherId }).lean();
      if (prof) {
        filter.teacher = prof._id;
      } else {
        // If profile doesn't exist, return empty array
        return NextResponse.json([], { status: 200 });
      }
    }

    const list = await Subject.find(filter)
      .populate("department")
      .populate("course")
      .populate("academic_year")
      .populate("semester")
      .populate("teacher")
      .lean();

    const results = list.map((sub) => {
      const teacherProfile = sub.teacher as any;
      return {
        ...sub,
        department: (sub.department as any)?.code || "",
        department_id: (sub.department as any)?._id || "",
        course: (sub.course as any)?.code || "",
        course_id: (sub.course as any)?._id || "",
        academic_year: (sub.academic_year as any)?.name || "",
        academic_year_id: (sub.academic_year as any)?._id || "",
        semester: (sub.semester as any)?.name || "",
        semester_id: (sub.semester as any)?._id || "",
        teacher_id: teacherProfile?.id || "",
        profiles: teacherProfile ? {
          name: teacherProfile.name,
          email: teacherProfile.email,
        } : null,
      };
    });

    return NextResponse.json(results, { status: 200 });
  } catch (error: any) {
    logger.error("GET subjects error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const body = await request.json();
    const { id, name, code, department, course, academic_year, semester, teacher_id, credits, lecture_hours } = body;

    if (!id || !name || !code || !department || !course || !academic_year || !semester) {
      return NextResponse.json({ success: false, error: "Missing required subject parameters" }, { status: 400 });
    }

    const cleanCode = code.trim().toUpperCase();

    // Check duplicate code
    const existing = await Subject.findOne({ code: cleanCode });
    if (existing) {
      return NextResponse.json({ success: false, error: "Subject Code already exists" }, { status: 400 });
    }

    let teacherObjectId: any = undefined;
    if (teacher_id && teacher_id !== "unassigned") {
      const prof = await Profile.findOne({ id: teacher_id }).lean();
      if (prof) {
        teacherObjectId = prof._id;
      }
    }

    const sub = await Subject.create({
      id,
      name,
      code: cleanCode,
      department,
      course,
      academic_year,
      semester,
      teacher: teacherObjectId,
      credits: credits ? parseInt(credits, 10) : 3,
      lecture_hours: lecture_hours ? parseInt(lecture_hours, 10) : 0,
      is_active: true,
    });

    logger.info(`Created subject ${name} (${cleanCode})`);
    return NextResponse.json({ success: true, data: sub }, { status: 201 });
  } catch (error: any) {
    logger.error("POST subject error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    await connectToDatabase();
    const body = await request.json();
    const { id, name, code, department, course, academic_year, semester, teacher_id, credits, lecture_hours, is_active } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: "Subject ID is required for editing" }, { status: 400 });
    }

    const sub = await Subject.findOne({ id });
    if (!sub) {
      return NextResponse.json({ success: false, error: "Subject not found" }, { status: 404 });
    }

    // Check duplicate code if changed
    if (code) {
      const cleanCode = code.trim().toUpperCase();
      if (cleanCode !== sub.code) {
        const existing = await Subject.findOne({ code: cleanCode });
        if (existing) {
          return NextResponse.json({ success: false, error: "Subject Code already exists" }, { status: 400 });
        }
        sub.code = cleanCode;
      }
    }

    if (name) sub.name = name;
    if (department) sub.department = department;
    if (course) sub.course = course;
    if (academic_year) sub.academic_year = academic_year;
    if (semester) sub.semester = semester;
    if (credits !== undefined) sub.credits = parseInt(credits, 10);
    if (lecture_hours !== undefined) sub.lecture_hours = parseInt(lecture_hours, 10);
    if (is_active !== undefined) sub.is_active = is_active;

    if (teacher_id !== undefined) {
      if (teacher_id === "unassigned" || !teacher_id) {
        sub.teacher = undefined;
      } else {
        const prof = await Profile.findOne({ id: teacher_id }).lean();
        if (prof) {
          sub.teacher = prof._id;
        }
      }
    }

    await sub.save();
    logger.info(`Updated subject ${sub.name} (${sub.code})`);
    return NextResponse.json({ success: true, data: sub }, { status: 200 });
  } catch (error: any) {
    logger.error("PUT subject error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ success: false, error: "Missing subject id parameter" }, { status: 400 });
    }

    await Subject.deleteOne({ id });
    logger.info(`Deleted subject ${id}`);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    logger.error("DELETE subject error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
