import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Student from "@/lib/models/students";
import Profile from "@/lib/models/profiles";
import { logger } from "@/lib/logger";

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim() || "";

    if (!q) {
      // If query is empty, return top 50 students
      const students = await Student.find({})
        .limit(50)
        .populate("department")
        .populate("course")
        .populate("academic_year")
        .populate("semester")
        .populate("section")
        .populate("batch")
        .lean();

      const studentIds = students.map((s) => s.id);
      const profiles = await Profile.find({ id: { $in: studentIds } }).lean();

      const results = students.map((student) => {
        const profile = profiles.find((p) => p.id === student.id);
        return {
          ...student,
          department: (student.department as any)?.code || "BSC IT",
          department_name: (student.department as any)?.name || "Bachelor of Science in Information Technology",
          course: (student.course as any)?.name || "B.Sc. IT",
          course_code: (student.course as any)?.code || "BSC IT",
          academic_year: (student.academic_year as any)?.name || "First Year",
          semester: (student.semester as any)?.name || "Semester 1",
          section: (student.section as any)?.name || "A",
          batch: (student.batch as any)?.name || "Batch 1",
          profiles: profile || null,
        };
      });

      return NextResponse.json({ success: true, count: results.length, data: results }, { status: 200 });
    }

    const regex = new RegExp(q, "i");

    // Search profiles matching name or email
    const matchingProfiles = await Profile.find({
      $or: [{ name: regex }, { email: regex }, { id: regex }],
    }).lean();

    const matchingProfileIds = matchingProfiles.map((p) => p.id);

    // Search students matching enrollment number OR matching profile IDs
    const students = await Student.find({
      $or: [
        { enrollment_number: regex },
        { roll_number: regex },
        { id: { $in: matchingProfileIds } },
      ],
    })
      .populate("department")
      .populate("course")
      .populate("academic_year")
      .populate("semester")
      .populate("section")
      .populate("batch")
      .lean();

    const allStudentIds = students.map((s) => s.id);
    const allProfiles = await Profile.find({ id: { $in: allStudentIds } }).lean();

    const results = students.map((student) => {
      const profile = allProfiles.find((p) => p.id === student.id);
      return {
        ...student,
        department: (student.department as any)?.code || "BSC IT",
        department_name: (student.department as any)?.name || "Bachelor of Science in Information Technology",
        course: (student.course as any)?.name || "B.Sc. IT",
        course_code: (student.course as any)?.code || "BSC IT",
        academic_year: (student.academic_year as any)?.name || "First Year",
        semester: (student.semester as any)?.name || "Semester 1",
        section: (student.section as any)?.name || "A",
        batch: (student.batch as any)?.name || "Batch 1",
        profiles: profile || null,
      };
    });

    return NextResponse.json({ success: true, count: results.length, data: results }, { status: 200 });
  } catch (error: any) {
    logger.error("GET /api/students/search error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
