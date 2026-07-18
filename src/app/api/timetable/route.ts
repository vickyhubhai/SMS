import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Timetable from "@/lib/models/timetable";
import Subject from "@/lib/models/subjects";
import Profile from "@/lib/models/profiles";
import AcademicYear from "@/lib/models/academic-years";
import Department from "@/lib/models/departments";
import { logger } from "@/lib/logger";

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const department = searchParams.get("department");
    const academicYear = searchParams.get("academicYear");
    const teacherId = searchParams.get("teacherId"); // custom Profile string ID
    const day = searchParams.get("day");

    const filter: any = {};
    if (department && department !== "ALL" && department !== "undefined") {
      if (department.match(/^[0-9a-fA-F]{24}$/)) {
        filter.department = department;
      } else {
        const dept = await Department.findOne({ code: department }).lean();
        if (dept) filter.department = dept._id;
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
    
    if (teacherId && teacherId !== "ALL" && teacherId !== "undefined") {
      const prof = await Profile.findOne({ id: teacherId }).lean();
      if (prof) {
        filter.teacher_id = prof._id;
      } else {
        return NextResponse.json([], { status: 200 });
      }
    }
    
    if (day) filter.day = day;

    const list = await Timetable.find(filter)
      .populate("department")
      .populate("academic_year")
      .populate("subject_id")
      .populate("teacher_id")
      .sort({ start_time: 1 })
      .lean();

    const results = list.map((item) => {
      const sub = item.subject_id as any;
      const teacherProfile = item.teacher_id as any;
      return {
        ...item,
        department: (item.department as any)?.code || "",
        academic_year: (item.academic_year as any)?.name || "",
        subject_id: sub?._id || "",
        teacher_id: teacherProfile?.id || "",
        subjects: sub ? {
          id: sub.id,
          name: sub.name,
          code: sub.code,
        } : null,
        profiles: teacherProfile ? {
          name: teacherProfile.name,
          email: teacherProfile.email,
        } : null,
      };
    });

    return NextResponse.json(results, { status: 200 });
  } catch (error: any) {
    logger.error("GET timetable error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
