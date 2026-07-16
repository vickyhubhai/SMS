import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Attendance from "@/lib/models/attendance";
import Subject from "@/lib/models/subjects";
import Profile from "@/lib/models/profiles";
import ActivityLog from "@/lib/models/activity-logs";
import { generatePublicId } from "@/lib/utils/nanoid";

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get("studentId");
    const subjectId = searchParams.get("subjectId");
    const date = searchParams.get("date");
    const markedBy = searchParams.get("markedBy");
    const status = searchParams.get("status");
    const limitStr = searchParams.get("limit");

    const filter: any = {};
    if (studentId) filter.student_id = studentId;
    if (subjectId) filter.subject_id = subjectId;
    if (date) filter.date = date;
    if (markedBy) filter.marked_by = markedBy;
    if (status) filter.status = status;

    let query = Attendance.find(filter).sort({ date: -1, marked_at: -1 });
    if (limitStr) {
      const limit = parseInt(limitStr, 10);
      if (!isNaN(limit)) query = query.limit(limit);
    }

    const records = await query.lean();

    // Resolve subjects and student profiles details
    const subjectIds = Array.from(new Set(records.map((r) => r.subject_id)));
    const studentIds = Array.from(new Set(records.map((r) => r.student_id)));

    const [subjects, profiles] = await Promise.all([
      Subject.find({ id: { $in: subjectIds } }).lean(),
      Profile.find({ id: { $in: studentIds } }).lean(),
    ]);

    const results = records.map((rec) => {
      const sub = subjects.find((s) => s.id === rec.subject_id);
      const studentProfile = profiles.find((p) => p.id === rec.student_id);
      return {
        ...rec,
        subjects: sub || null,
        profiles: studentProfile || null,
      };
    });

    return NextResponse.json(results, { status: 200 });
  } catch (error: any) {
    console.error("GET attendance error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const body = await request.json();
    const { subjectId, date, markedBy, records } = body;

    if (!subjectId || !date || !markedBy || !records || !Array.isArray(records)) {
      return NextResponse.json({ error: "Missing required register parameters" }, { status: 400 });
    }

    // Upsert items sequentially or using bulkWrite
    const bulkOps = records.map((rec: any) => ({
      updateOne: {
        filter: { student_id: rec.studentId, subject_id: subjectId, date: date },
        update: {
          $setOnInsert: { id: generatePublicId("att") },
          $set: {
            status: rec.status,
            marked_by: markedBy,
            marked_at: new Date(),
          },
        },
        upsert: true,
      },
    }));

    await Attendance.bulkWrite(bulkOps);

    // Log event activity
    await ActivityLog.create({
      id: generatePublicId("act"),
      user_id: markedBy,
      user_name: "Teacher",
      action: "Attendance Marked",
      details: `Marked attendance for ${records.length} students`,
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error("POST attendance error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
