import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Attendance from "@/lib/models/attendance";
import Profile from "@/lib/models/profiles";
import { logger } from "@/lib/logger";

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);

    const teacherId = searchParams.get("teacherId");
    const subjectId = searchParams.get("subjectId");
    const section = searchParams.get("section");
    const batch = searchParams.get("batch");
    const slotId = searchParams.get("slotId");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const datePreset = searchParams.get("datePreset");
    const search = searchParams.get("search");
    const sort = searchParams.get("sort") || "newest";
    const pageStr = searchParams.get("page");
    const limitStr = searchParams.get("limit");

    const matchFilter: any = {};

    if (teacherId && teacherId !== "ALL") {
      const prof = await Profile.findOne({ id: teacherId }).lean();
      if (prof) matchFilter.marked_by = prof._id;
    }

    if (subjectId && subjectId !== "ALL") {
      const { default: SubjectModel } = await import("@/lib/models/subjects");
      const sub = await SubjectModel.findOne({ id: subjectId }).lean();
      if (sub) matchFilter.subject_id = sub._id;
    }

    if (section && section !== "ALL") {
      matchFilter.section_id = section;
    }

    if (batch && batch !== "ALL") {
      matchFilter.batch_id = batch;
    }

    if (slotId && slotId !== "ALL") {
      matchFilter.slot_id = slotId;
    }

    if (datePreset && datePreset !== "custom") {
      const { getDateRangePreset } = await import("@/lib/attendance/utils");
      const range = getDateRangePreset(datePreset);
      matchFilter.date = { $gte: range.start, $lte: range.end };
    } else if (startDate || endDate) {
      matchFilter.date = {};
      if (startDate) matchFilter.date.$gte = startDate;
      if (endDate) matchFilter.date.$lte = endDate;
    }

    const page = pageStr ? parseInt(pageStr, 10) : 1;
    const limit = limitStr ? parseInt(limitStr, 10) : 50;
    const skip = (page - 1) * limit;

    const sortOrder = sort === "oldest" ? 1 : -1;

    const pipeline: any[] = [
      { $match: matchFilter },
      {
        $group: {
          _id: {
            date: "$date",
            slot_id: "$slot_id",
            subject_id: "$subject_id",
            section_id: "$section_id",
            batch_id: "$batch_id",
            marked_by: "$marked_by",
          },
          date: { $first: "$date" },
          day_name: { $first: "$day_name" },
          slot_id: { $first: "$slot_id" },
          slot_start: { $first: "$slot_start" },
          slot_end: { $first: "$slot_end" },
          subject_id: { $first: "$subject_id" },
          section_id: { $first: "$section_id" },
          batch_id: { $first: "$batch_id" },
          marked_by: { $first: "$marked_by" },
          academic_year: { $first: "$academic_year" },
          semester: { $first: "$semester" },
          created_at: { $min: "$created_at" },
          updated_at: { $max: "$updated_at" },
          total_students: { $sum: 1 },
          present_count: {
            $sum: { $cond: [{ $eq: ["$status", "present"] }, 1, 0] },
          },
          absent_count: {
            $sum: { $cond: [{ $eq: ["$status", "absent"] }, 1, 0] },
          },
          late_count: {
            $sum: { $cond: [{ $eq: ["$status", "late"] }, 1, 0] },
          },
          record_ids: { $push: "$id" },
        },
      },
      {
        $addFields: {
          attendance_percentage: {
            $cond: [
              { $eq: ["$total_students", 0] },
              0,
              { $round: [{ $multiply: [{ $divide: ["$present_count", "$total_students"] }, 100] }, 1] },
            ],
          },
        },
      },
      { $sort: { date: sortOrder, slot_start: sortOrder } },
      { $skip: skip },
      { $limit: limit },
    ];

    const [sessions, countPipeline] = await Promise.all([
      Attendance.aggregate(pipeline),
      Attendance.aggregate([
        { $match: matchFilter },
        {
          $group: {
            _id: {
              date: "$date",
              slot_id: "$slot_id",
              subject_id: "$subject_id",
              section_id: "$section_id",
              batch_id: "$batch_id",
              marked_by: "$marked_by",
            },
          },
        },
        { $count: "total" },
      ]),
    ]);

    const totalCount = countPipeline[0]?.total || 0;

    const { default: SubjectModel } = await import("@/lib/models/subjects");
    const { default: StudentModel } = await import("@/lib/models/students");

    const { default: SectionModel } = await import("@/lib/models/sections");
    const { default: BatchModel } = await import("@/lib/models/batches");

    const enriched = await Promise.all(
      sessions.map(async (session: any) => {
        const [subject, teacher, sectionDoc, batchDoc] = await Promise.all([
          SubjectModel.findById(session.subject_id).lean().catch(() => null),
          Profile.findById(session.marked_by).lean().catch(() => null),
          session.section_id
            ? SectionModel.findOne({ _id: session.section_id }).lean().catch(() => null)
            : null,
          session.batch_id
            ? BatchModel.findOne({ _id: session.batch_id }).lean().catch(() => null)
            : null,
        ]);

        return {
          date: session.date,
          day_name: session.day_name,
          slot_id: session.slot_id,
          slot_start: session.slot_start,
          slot_end: session.slot_end,
          subject_id: session.subject_id,
          subject_name: (subject as any)?.name || "Unknown",
          subject_code: (subject as any)?.code || "",
          section: (sectionDoc as any)?.name || "",
          batch: (batchDoc as any)?.name || "",
          teacher_id: session.marked_by,
          teacher_name: (teacher as any)?.name || "Unknown",
          academic_year: session.academic_year,
          semester: session.semester,
          total_students: session.total_students,
          present_count: session.present_count,
          absent_count: session.absent_count,
          late_count: session.late_count,
          attendance_percentage: session.attendance_percentage,
          created_at: session.created_at?.toISOString() || "",
          updated_at: session.updated_at?.toISOString() || "",
          record_ids: session.record_ids,
        };
      })
    );

    if (search) {
      const q = search.toLowerCase();
      const filtered = enriched.filter(
        (s) =>
          s.subject_name.toLowerCase().includes(q) ||
          s.subject_code.toLowerCase().includes(q) ||
          s.teacher_name.toLowerCase().includes(q) ||
          s.date.includes(q) ||
          s.day_name.toLowerCase().includes(q)
      );
      return NextResponse.json({ results: filtered, totalCount: filtered.length, page, limit }, { status: 200 });
    }

    return NextResponse.json({ results: enriched, totalCount, page, limit }, { status: 200 });
  } catch (error: any) {
    logger.error("GET attendance history error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
