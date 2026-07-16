import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Department from "@/lib/models/departments";
import Course from "@/lib/models/courses";
import AcademicYear from "@/lib/models/academic-years";
import Semester from "@/lib/models/semesters";
import Section from "@/lib/models/sections";
import Batch from "@/lib/models/batches";
import Role from "@/lib/models/roles";
import { logger } from "@/lib/logger";

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    const [
      departments,
      courses,
      academicYears,
      semesters,
      sections,
      batches,
      roles,
    ] = await Promise.all([
      Department.find({}).lean(),
      Course.find({}).lean(),
      AcademicYear.find({}).sort({ order: 1 }).lean(),
      Semester.find({}).lean(),
      Section.find({}).lean(),
      Batch.find({}).lean(),
      Role.find({}).lean(),
    ]);

    return NextResponse.json(
      {
        success: true,
        data: {
          departments,
          courses,
          academicYears,
          semesters,
          sections,
          batches,
          roles,
        },
      },
      { status: 200 }
    );
  } catch (error: any) {
    logger.error("GET academic-setup failed:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to retrieve academic configuration",
      },
      { status: 500 }
    );
  }
}
