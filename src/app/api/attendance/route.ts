import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Attendance from "@/lib/models/attendance";
import Student from "@/lib/models/students";
import Subject from "@/lib/models/subjects";
import Profile from "@/lib/models/profiles";
import ActivityLog from "@/lib/models/activity-logs";
import { generatePublicId } from "@/lib/utils/nanoid";
import { getDayName } from "@/lib/attendance/utils";
import { getSlotById } from "@/lib/attendance/slots";
import { logger } from "@/lib/logger";

let oldIndexDropped = false;

async function dropOldAttendanceIndex() {
  if (oldIndexDropped) return;
  try {
    const conn = await connectToDatabase();
    const db = conn.connection.db;
    if (!db) {
      logger.info("Database connection is not ready.");
      return;
    }
    const collection = db.collection("attendances");
    const indexes = await collection.indexes();
    const oldIndex = indexes.find(
      (idx: any) => idx.key.student_id === 1 && idx.key.subject_id === 1 && idx.key.date === 1 && !idx.key.slot_id
    );
    if (oldIndex && oldIndex.name) {
      await collection.dropIndex(oldIndex.name);
      logger.info(`Dropped old attendance index: ${oldIndex.name}`);
    }
    oldIndexDropped = true;
  } catch (err) {
    logger.info("Old attendance index cleanup:", err);
    oldIndexDropped = true;
  }
}

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);

    const studentId = searchParams.get("studentId");
    const subjectId = searchParams.get("subjectId");
    const date = searchParams.get("date");
    const markedBy = searchParams.get("markedBy");
    const status = searchParams.get("status");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const slotId = searchParams.get("slotId");
    const section = searchParams.get("section");
    const batch = searchParams.get("batch");
    const limitStr = searchParams.get("limit");
    const pageStr = searchParams.get("page");

    const department = searchParams.get("department");
    const course = searchParams.get("course");
    const academicYear = searchParams.get("academicYear");
    const semester = searchParams.get("semester");

    const attendanceFilter: any = {};

    const studentFilter: any = {};
    let filterByStudentList = false;

    if (studentId && studentId !== "ALL" && studentId !== "undefined") {
      const studentObj = await Student.findOne({ id: studentId }).lean();
      if (studentObj) {
        attendanceFilter.student_id = studentObj._id;
      } else {
        return NextResponse.json([], { status: 200 });
      }
    } else {
      if (department && department !== "ALL" && department !== "undefined") {
        if (department.match(/^[0-9a-fA-F]{24}$/)) {
          studentFilter.department = department;
        }
        filterByStudentList = true;
      }
      if (course && course !== "ALL" && course !== "undefined") {
        if (course.match(/^[0-9a-fA-F]{24}$/)) {
          studentFilter.course = course;
        }
        filterByStudentList = true;
      }
      if (academicYear && academicYear !== "ALL" && academicYear !== "undefined") {
        if (academicYear.match(/^[0-9a-fA-F]{24}$/)) {
          studentFilter.academic_year = academicYear;
        }
        filterByStudentList = true;
      }
      if (semester && semester !== "ALL" && semester !== "undefined") {
        if (semester.match(/^[0-9a-fA-F]{24}$/)) {
          studentFilter.semester = semester;
        }
        filterByStudentList = true;
      }

      if (section && section !== "ALL" && section !== "undefined") {
        if (section.match(/^[0-9a-fA-F]{24}$/)) {
          studentFilter.section = section;
        }
        filterByStudentList = true;
      }
      if (filterByStudentList) {
        const studentList = await Student.find(studentFilter).select("_id").lean();
        const studentObjectIds = studentList.map((s) => s._id);
        attendanceFilter.student_id = { $in: studentObjectIds };
      }
    }

    if (subjectId && subjectId !== "ALL" && subjectId !== "undefined") {
      if (subjectId.includes(",")) {
        attendanceFilter.subject_id = { $in: subjectId.split(",") };
      } else {
        attendanceFilter.subject_id = subjectId;
      }
    }

    if (date) {
      attendanceFilter.date = date;
    } else if (startDate || endDate) {
      attendanceFilter.date = {};
      if (startDate) attendanceFilter.date.$gte = startDate;
      if (endDate) attendanceFilter.date.$lte = endDate;
    }

    if (markedBy && markedBy !== "ALL" && markedBy !== "undefined") {
      const prof = await Profile.findOne({ id: markedBy }).lean();
      if (prof) {
        attendanceFilter.marked_by = prof._id;
      }
    }

    if (status && status !== "ALL" && status !== "undefined") {
      if (status.includes(",")) {
        attendanceFilter.status = { $in: status.split(",") };
      } else {
        attendanceFilter.status = status;
      }
    }

    if (slotId && slotId !== "ALL" && slotId !== "undefined") {
      attendanceFilter.slot_id = slotId;
    }

    if (batch && batch !== "ALL" && batch !== "undefined") {
      attendanceFilter.batch_id = batch;
    }

    const page = pageStr ? parseInt(pageStr, 10) : 1;
    const limit = limitStr ? parseInt(limitStr, 10) : 100;
    const skip = (page - 1) * limit;

    const [records, totalCount] = await Promise.all([
      Attendance.find(attendanceFilter)
        .sort({ date: -1, slot_start: -1, marked_at: -1 })
        .skip(skip)
        .limit(limit)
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
        .lean(),
      Attendance.countDocuments(attendanceFilter),
    ]);

    const results = [];
    for (const rec of records) {
      const studentObj = rec.student_id as any;
      if (!studentObj) continue;

      const profileObj = await Profile.findOne({ id: studentObj.id }).lean();
      if (!profileObj) continue;

      results.push({
        id: rec.id,
        _id: rec._id,
        student_id: studentObj.id,
        student_obj_id: studentObj._id,
        subject_id: (rec.subject_id as any)?._id || "",
        section_id: rec.section_id,
        batch_id: rec.batch_id,
        date: rec.date,
        day_name: rec.day_name,
        slot_id: rec.slot_id,
        slot_start: rec.slot_start,
        slot_end: rec.slot_end,
        status: rec.status,
        marked_by: (rec.marked_by as any)?.id || "",
        updated_by: (rec.updated_by as any)?.id || null,
        remarks: rec.remarks || "",
        academic_year: rec.academic_year,
        semester: rec.semester,
        created_at: rec.created_at?.toISOString() || rec.marked_at?.toISOString() || "",
        updated_at: rec.updated_at?.toISOString() || rec.marked_at?.toISOString() || "",
        subjects: rec.subject_id
          ? {
              id: (rec.subject_id as any).id,
              name: (rec.subject_id as any).name,
              code: (rec.subject_id as any).code,
            }
          : null,
        profiles: {
          name: profileObj.name,
          email: profileObj.email,
        },
        roll_number: studentObj.roll_number,
        enrollment_number: studentObj.enrollment_number,
        department: studentObj.department?.code || "",
        course: studentObj.course?.code || "",
        semester_name: studentObj.semester?.name || "",
        section_name: studentObj.section?.name || "",
        faculty_name: (rec.marked_by as any)?.name || "Instructor",
        updated_by_name: (rec.updated_by as any)?.name || null,
      });
    }

    return NextResponse.json({ results, totalCount, page, limit }, { status: 200 });
  } catch (error: any) {
    logger.error("GET attendance error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const body = await request.json();
    const {
      subjectId,
      date,
      markedBy,
      slotId,
      sectionId,
      batchId,
      academicYear,
      semester,
      records,
    } = body;

    if (!subjectId || !date || !markedBy || !slotId || !records || !Array.isArray(records)) {
      return NextResponse.json(
        { success: false, error: "Missing required parameters" },
        { status: 400 }
      );
    }

    const slot = getSlotById(slotId);
    if (!slot) {
      return NextResponse.json(
        { success: false, error: "Invalid attendance slot" },
        { status: 400 }
      );
    }

    const teacherProfile = await Profile.findOne({ id: markedBy }).lean();
    if (!teacherProfile) {
      return NextResponse.json(
        { success: false, error: "Teacher profile not found" },
        { status: 400 }
      );
    }

    const subjectObj = await Subject.findById(subjectId).lean();
    if (!subjectObj) {
      return NextResponse.json(
        { success: false, error: "Subject not found" },
        { status: 400 }
      );
    }

    const dayName = getDayName(date);

    const bulkOps = [];
    for (const rec of records) {
      const studentObj = await Student.findOne({ id: rec.studentId }).lean();
      if (!studentObj) continue;

      bulkOps.push({
        updateOne: {
          filter: {
            student_id: studentObj._id,
            subject_id: subjectObj._id,
            date: date,
            slot_id: slotId,
          },
          update: {
            $setOnInsert: { id: generatePublicId("att") },
            $set: {
              section_id: sectionId || undefined,
              batch_id: batchId || undefined,
              day_name: dayName,
              slot_start: slot.start,
              slot_end: slot.end,
              status: rec.status,
              marked_by: teacherProfile._id,
              marked_at: new Date(),
              created_at: new Date(),
              updated_at: new Date(),
              remarks: rec.remarks || "",
              academic_year: academicYear || undefined,
              semester: semester || undefined,
            },
          },
          upsert: true,
        },
      });
    }

    await dropOldAttendanceIndex();

    if (bulkOps.length > 0) {
      await Attendance.bulkWrite(bulkOps);
    }

    await ActivityLog.create({
      id: generatePublicId("act"),
      user_id: teacherProfile.id,
      user_name: teacherProfile.name,
      action: "Attendance Marked",
      details: `Marked attendance for ${records.length} students in ${subjectObj.name} (${subjectObj.code}) on ${date} [${slot.display}]`,
      created_at: new Date(),
    });

    logger.info(
      `Bulk attendance submitted for ${records.length} students in ${subjectObj.code} on ${date} [${slotId}]`
    );
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    logger.error("POST attendance error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
