import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/mongodb";
import Student from "@/lib/models/students";
import Profile from "@/lib/models/profiles";
import Department from "@/lib/models/departments";
import Course from "@/lib/models/courses";
import AcademicYear from "@/lib/models/academic-years";
import Semester from "@/lib/models/semesters";
import Section from "@/lib/models/sections";
import Batch from "@/lib/models/batches";
import ActivityLog from "@/lib/models/activity-logs";
import { generatePublicId } from "@/lib/utils/nanoid";
import { logger } from "@/lib/logger";

interface ImportStudentItem {
  sr_no?: number | string;
  enrollment_number: string;
  name: string;
  roll_number?: string;
  email?: string;
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();

    const body = await request.json();
    const rawStudents: ImportStudentItem[] = Array.isArray(body)
      ? body
      : Array.isArray(body.students)
      ? body.students
      : [];

    const clearExisting = body.clearExisting !== false; // Default true per requirements

    if (!rawStudents || rawStudents.length === 0) {
      return NextResponse.json(
        { success: false, error: "No student records provided for import." },
        { status: 400 }
      );
    }

    // 1. Validation & Deduplication check
    const seenEnrollments = new Set<string>();
    const sanitizedStudents: ImportStudentItem[] = [];

    for (let index = 0; index < rawStudents.length; index++) {
      const item = rawStudents[index];
      const enrollment_number = item.enrollment_number?.trim();
      const name = item.name?.trim();

      if (!enrollment_number || !name) {
        return NextResponse.json(
          {
            success: false,
            error: `Invalid record at index ${index + 1}: Enrollment Number and Name are required.`,
          },
          { status: 400 }
        );
      }

      const upperEnrollment = enrollment_number.toUpperCase();
      if (seenEnrollments.has(upperEnrollment)) {
        return NextResponse.json(
          {
            success: false,
            error: `Duplicate enrollment number '${enrollment_number}' found at record ${index + 1}.`,
          },
          { status: 400 }
        );
      }

      seenEnrollments.add(upperEnrollment);
      sanitizedStudents.push({
        ...item,
        enrollment_number: upperEnrollment,
        name: name,
        roll_number: item.roll_number?.trim() || upperEnrollment,
      });
    }

    // 2. Clear existing records if requested
    if (clearExisting) {
      const studentRole = await Profile.db.collection("roles").findOne({ name: "student" });
      await Student.deleteMany({});
      if (studentRole) {
        await Profile.deleteMany({ role: studentRole._id });
      }
      logger.info("Cleared existing student records and profiles prior to import.");
    }

    // 3. Ensure Academic Setup (BSc IT Dept, Course, Year, Sem, Sec, Batch, Role)
    let roleObj = await Profile.db.collection("roles").findOne({ name: "student" });
    if (!roleObj) {
      const roleRes = await Profile.db.collection("roles").insertOne({ name: "student" });
      roleObj = { _id: roleRes.insertedId, name: "student" };
    }

    let dept = await Department.findOne({ code: "BSC IT" });
    if (!dept) {
      dept = await Department.create({
        name: "Bachelor of Science in Information Technology",
        code: "BSC IT",
      });
    }

    let course = await Course.findOne({ code: "BSC IT" });
    if (!course) {
      course = await Course.create({
        name: "B.Sc. IT",
        code: "BSC IT",
        department: dept._id,
      });
    }

    let year = await AcademicYear.findOne({ name: "First Year" });
    if (!year) {
      year = await AcademicYear.create({
        name: "First Year",
        order: 1,
      });
    }

    let sem = await Semester.findOne({ name: "Semester 1", course: course._id });
    if (!sem) {
      sem = await Semester.create({
        name: "Semester 1",
        course: course._id,
        academicYear: year._id,
      });
    }

    let sec = await Section.findOne({ name: "A", semester: sem._id });
    if (!sec) {
      sec = await Section.create({
        name: "A",
        semester: sem._id,
      });
    }

    let batch = await Batch.findOne({ name: "Batch 1", section: sec._id });
    if (!batch) {
      batch = await Batch.create({
        name: "Batch 1",
        section: sec._id,
      });
    }

    // Hash default student password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash("student123", salt);

    // 4. Batch Import
    const studentDocs = [];
    const profileDocs = [];

    for (const item of sanitizedStudents) {
      const publicId = `STU_${item.enrollment_number}`;
      const email = item.email
        ? item.email.toLowerCase()
        : `${item.enrollment_number.toLowerCase()}@academy.edu`;

      profileDocs.push({
        id: publicId,
        email: email,
        password_hash: hashedPassword,
        name: item.name,
        role: roleObj._id,
        is_active: true,
      });

      studentDocs.push({
        id: publicId,
        enrollment_number: item.enrollment_number,
        roll_number: item.roll_number || item.enrollment_number,
        department: dept._id,
        course: course._id,
        academic_year: year._id,
        semester: sem._id,
        section: sec._id,
        batch: batch._id,
        email: email,
        password: hashedPassword,
        mustChangePassword: true,
        accountStatus: "ACTIVE",
        join_date: new Date(),
      });
    }

    await Profile.insertMany(profileDocs, { ordered: true });
    const insertedStudents = await Student.insertMany(studentDocs, { ordered: true });

    // Log Activity
    await ActivityLog.create({
      id: generatePublicId("act"),
      user_name: "System",
      action: "Dataset Imported",
      details: `Successfully imported ${sanitizedStudents.length} BSc IT student records into the database.`,
      created_at: new Date(),
    });

    logger.info(`Successfully imported ${sanitizedStudents.length} BSc IT student records.`);

    return NextResponse.json(
      {
        success: true,
        message: `Successfully imported ${sanitizedStudents.length} BSc IT student records.`,
        importedCount: sanitizedStudents.length,
        students: insertedStudents,
      },
      { status: 201 }
    );
  } catch (error: any) {
    logger.error("POST /api/students/import error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to import student dataset." },
      { status: 500 }
    );
  }
}
