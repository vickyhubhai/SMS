import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Attendance from "@/lib/models/attendance";
import Student from "@/lib/models/students";
import Subject from "@/lib/models/subjects";
import Profile from "@/lib/models/profiles";
import { logger } from "@/lib/logger";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ attendanceId: string }> }
) {
  try {
    await connectToDatabase();
    const { attendanceId } = await params;
    const { searchParams } = new URL(request.url);

    const date = searchParams.get("date");
    const slotId = searchParams.get("slotId");
    const subjectId = searchParams.get("subjectId");
    const teacherId = searchParams.get("teacherId");
    const section = searchParams.get("section");
    const batch = searchParams.get("batch");

    if (!date || !slotId || !subjectId || !teacherId) {
      return NextResponse.json(
        { success: false, error: "Missing required query parameters: date, slotId, subjectId, teacherId" },
        { status: 400 }
      );
    }

    const teacherProfile = await Profile.findOne({ id: teacherId }).lean();
    const subjectObj = await Subject.findById(subjectId).lean();

    if (!teacherProfile || !subjectObj) {
      return NextResponse.json(
        { success: false, error: "Teacher or subject not found" },
        { status: 404 }
      );
    }

    const filter: any = {
      date,
      slot_id: slotId,
      subject_id: subjectObj._id,
      marked_by: teacherProfile._id,
    };

    if (section && section !== "ALL") filter.section_id = section;
    if (batch && batch !== "ALL") filter.batch_id = batch;

    const records = await Attendance.find(filter)
      .populate({
        path: "student_id",
        populate: [
          { path: "department" },
          { path: "course" },
          { path: "academic_year" },
          { path: "semester" },
          { path: "section" },
        ],
      })
      .populate("subject_id")
      .populate("marked_by")
      .populate("updated_by")
      .sort({ "student_id.roll_number": 1 })
      .lean();

    if (records.length === 0) {
      return NextResponse.json(
        { success: false, error: "No attendance records found for this session" },
        { status: 404 }
      );
    }

    const students = [];
    for (const rec of records) {
      const studentObj = rec.student_id as any;
      if (!studentObj) continue;
      const profileObj = await Profile.findOne({ id: studentObj.id }).lean();
      if (!profileObj) continue;

      students.push({
        id: rec.id,
        student_id: studentObj.id,
        name: profileObj.name,
        roll_number: studentObj.roll_number,
        enrollment_number: studentObj.enrollment_number,
        status: rec.status,
        remarks: rec.remarks || "",
      });
    }

    const firstRec = records[0] as any;
    const subject = firstRec.subject_id as any;
    const teacher = firstRec.marked_by as any;
    const updatedByUser = firstRec.updated_by as any;

    const presentCount = students.filter((s) => s.status === "present").length;
    const absentCount = students.filter((s) => s.status === "absent").length;
    const lateCount = students.filter((s) => s.status === "late").length;
    const percentage = students.length > 0 ? Math.round((presentCount / students.length) * 100) : 0;

    const result = {
      session_id: attendanceId,
      date,
      day_name: firstRec.day_name,
      slot_id: firstRec.slot_id,
      slot_start: firstRec.slot_start,
      slot_end: firstRec.slot_end,
      subject: {
        id: subject?.id || "",
        name: subject?.name || "",
        code: subject?.code || "",
      },
      section: (firstRec.section_id as any)?.name || section || "",
      batch: (firstRec.batch_id as any)?.name || batch || "",
      teacher: {
        id: teacher?.id || "",
        name: teacher?.name || "",
      },
      updated_by: updatedByUser ? { id: updatedByUser.id, name: updatedByUser.name } : null,
      academic_year: firstRec.academic_year,
      semester: firstRec.semester,
      total_students: students.length,
      present_count: presentCount,
      absent_count: absentCount,
      late_count: lateCount,
      attendance_percentage: percentage,
      created_at: firstRec.created_at?.toISOString() || firstRec.marked_at?.toISOString() || "",
      updated_at: firstRec.updated_at?.toISOString() || firstRec.marked_at?.toISOString() || "",
      students,
    };

    return NextResponse.json(result, { status: 200 });
  } catch (error: any) {
    logger.error("GET attendance detail error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
