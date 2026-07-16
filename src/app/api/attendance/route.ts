import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Attendance from "@/lib/models/attendance";
import Student from "@/lib/models/students";
import Subject from "@/lib/models/subjects";
import Profile from "@/lib/models/profiles";
import ActivityLog from "@/lib/models/activity-logs";
import { generatePublicId } from "@/lib/utils/nanoid";
import { logger } from "@/lib/logger";

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    
    // Parse filters
    const studentId = searchParams.get("studentId"); // custom Profile string ID
    const subjectId = searchParams.get("subjectId"); // Subject ObjectId
    const date = searchParams.get("date"); // YYYY-MM-DD
    const markedBy = searchParams.get("markedBy"); // custom Profile string ID
    const status = searchParams.get("status"); // comma-separated or single status
    const startDate = searchParams.get("startDate"); // YYYY-MM-DD
    const endDate = searchParams.get("endDate"); // YYYY-MM-DD
    const limitStr = searchParams.get("limit");

    // Dynamic filters (driven from cascade setup)
    const department = searchParams.get("department");
    const course = searchParams.get("course");
    const academicYear = searchParams.get("academicYear");
    const semester = searchParams.get("semester");
    const section = searchParams.get("section");

    const attendanceFilter: any = {};

    // 1. Resolve student filters if department/course/academicYear/semester/section is provided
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
        studentFilter.department = department;
        filterByStudentList = true;
      }
      if (course && course !== "ALL" && course !== "undefined") {
        studentFilter.course = course;
        filterByStudentList = true;
      }
      if (academicYear && academicYear !== "ALL" && academicYear !== "undefined") {
        studentFilter.academic_year = academicYear;
        filterByStudentList = true;
      }
      if (semester && semester !== "ALL" && semester !== "undefined") {
        studentFilter.semester = semester;
        filterByStudentList = true;
      }
      if (section && section !== "ALL" && section !== "undefined") {
        studentFilter.section = section;
        filterByStudentList = true;
      }

      if (filterByStudentList) {
        const studentList = await Student.find(studentFilter).select("_id").lean();
        const studentObjectIds = studentList.map((s) => s._id);
        attendanceFilter.student_id = { $in: studentObjectIds };
      }
    }

    // 2. Subject Filter
    if (subjectId && subjectId !== "ALL" && subjectId !== "undefined") {
      // Support comma separated or array queries
      if (subjectId.includes(",")) {
        attendanceFilter.subject_id = { $in: subjectId.split(",") };
      } else {
        attendanceFilter.subject_id = subjectId;
      }
    }

    // 3. Date / Date Range
    if (date) {
      attendanceFilter.date = date;
    } else if (startDate || endDate) {
      attendanceFilter.date = {};
      if (startDate) attendanceFilter.date.$gte = startDate;
      if (endDate) attendanceFilter.date.$lte = endDate;
    }

    // 4. Marked By
    if (markedBy && markedBy !== "ALL" && markedBy !== "undefined") {
      const prof = await Profile.findOne({ id: markedBy }).lean();
      if (prof) {
        attendanceFilter.marked_by = prof._id;
      }
    }

    // 5. Status
    if (status && status !== "ALL" && status !== "undefined") {
      if (status.includes(",")) {
        attendanceFilter.status = { $in: status.split(",") };
      } else {
        attendanceFilter.status = status;
      }
    }

    let query = Attendance.find(attendanceFilter).sort({ date: -1, marked_at: -1 });
    if (limitStr) {
      const limit = parseInt(limitStr, 10);
      if (!isNaN(limit)) query = query.limit(limit);
    }

    const records = await query
      .populate({
        path: "student_id",
        populate: [
          { path: "department" },
          { path: "course" },
          { path: "academic_year" },
          { path: "semester" },
          { path: "section" }
        ]
      })
      .populate("subject_id")
      .populate("marked_by")
      .lean();

    // Map results to be client compatible
    const results = [];
    for (const rec of records) {
      const studentObj = rec.student_id as any;
      if (!studentObj) continue;

      const profileObj = await Profile.findOne({ id: studentObj.id }).lean();
      if (!profileObj) continue;

      results.push({
        id: rec.id,
        _id: rec._id,
        student_id: studentObj.id, // return string ID
        student_obj_id: studentObj._id,
        subject_id: (rec.subject_id as any)?._id || "",
        date: rec.date,
        status: rec.status,
        marked_by: (rec.marked_by as any)?.id || "",
        remarks: rec.remarks || "",
        subjects: rec.subject_id ? {
          id: (rec.subject_id as any).id,
          name: (rec.subject_id as any).name,
          code: (rec.subject_id as any).code,
        } : null,
        profiles: {
          name: profileObj.name,
          email: profileObj.email,
        },
        // Setup details
        roll_number: studentObj.roll_number,
        enrollment_number: studentObj.enrollment_number,
        department: studentObj.department?.code || "",
        course: studentObj.course?.code || "",
        semester: studentObj.semester?.name || "",
        section: studentObj.section?.name || "",
        faculty_name: (rec.marked_by as any)?.name || "Instructor",
      });
    }

    return NextResponse.json(results, { status: 200 });
  } catch (error: any) {
    logger.error("GET attendance error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const body = await request.json();
    const { subjectId, date, markedBy, records } = body;

    if (!subjectId || !date || !markedBy || !records || !Array.isArray(records)) {
      return NextResponse.json({ success: false, error: "Missing required register parameters" }, { status: 400 });
    }

    // Resolve markedBy
    const teacherProfile = await Profile.findOne({ id: markedBy }).lean();
    if (!teacherProfile) {
      return NextResponse.json({ success: false, error: "Teacher profile not found" }, { status: 400 });
    }

    // Resolve subject
    const subjectObj = await Subject.findById(subjectId).lean();
    if (!subjectObj) {
      return NextResponse.json({ success: false, error: "Subject not found" }, { status: 400 });
    }

    // Resolve students custom Profile ID strings to Student ObjectIds
    const bulkOps = [];
    for (const rec of records) {
      const studentObj = await Student.findOne({ id: rec.studentId }).lean();
      if (!studentObj) continue;

      bulkOps.push({
        updateOne: {
          filter: { student_id: studentObj._id, subject_id: subjectObj._id, date: date },
          update: {
            $setOnInsert: { id: generatePublicId("att") },
            $set: {
              status: rec.status,
              marked_by: teacherProfile._id,
              marked_at: new Date(),
              remarks: rec.remarks || "",
            },
          },
          upsert: true,
        },
      });
    }

    if (bulkOps.length > 0) {
      await Attendance.bulkWrite(bulkOps);
    }

    // Log event activity
    await ActivityLog.create({
      id: generatePublicId("act"),
      user_id: teacherProfile.id,
      user_name: teacherProfile.name,
      action: "Attendance Marked",
      details: `Marked attendance for ${records.length} students in ${subjectObj.name} (${subjectObj.code})`,
      created_at: new Date(),
    });

    logger.info(`Bulk attendance submitted for ${records.length} students in subject ${subjectObj.code}`);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    logger.error("POST attendance error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
