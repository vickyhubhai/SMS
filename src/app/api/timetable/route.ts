import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Timetable from "@/lib/models/timetable";
import Subject from "@/lib/models/subjects";
import Profile from "@/lib/models/profiles";

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const department = searchParams.get("department");
    const academicYear = searchParams.get("academicYear");
    const teacherId = searchParams.get("teacherId");
    const day = searchParams.get("day");

    const filter: any = {};
    if (department) filter.department = department;
    if (academicYear) filter.academic_year = academicYear;
    if (teacherId) filter.teacher_id = teacherId;
    if (day) filter.day = day;

    const list = await Timetable.find(filter).sort({ start_time: 1 }).lean();

    const subjectIds = Array.from(new Set(list.map((item) => item.subject_id)));
    const teacherIds = Array.from(new Set(list.map((item) => item.teacher_id)));

    const [subjects, profiles] = await Promise.all([
      Subject.find({ id: { $in: subjectIds } }).lean(),
      Profile.find({ id: { $in: teacherIds } }).lean(),
    ]);

    const results = list.map((item) => {
      const sub = subjects.find((s) => s.id === item.subject_id);
      const teacherProfile = profiles.find((p) => p.id === item.teacher_id);
      return {
        ...item,
        subjects: sub || null,
        profiles: teacherProfile || null,
      };
    });

    return NextResponse.json(results, { status: 200 });
  } catch (error: any) {
    console.error("GET timetable error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
