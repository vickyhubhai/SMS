import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Subject from "@/lib/models/subjects";
import Profile from "@/lib/models/profiles";

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const department = searchParams.get("department");
    const academicYear = searchParams.get("academicYear");
    const teacherId = searchParams.get("teacherId");

    const filter: any = {};
    if (department) filter.department = department;
    if (academicYear) filter.academic_year = academicYear;
    if (teacherId) filter.teacher_id = teacherId;

    const subjects = await Subject.find(filter).lean();
    const teacherIds = subjects.map((s) => s.teacher_id).filter(Boolean);

    const profiles = await Profile.find({ id: { $in: teacherIds as string[] } }).lean();

    const results = subjects.map((sub) => {
      const teacherProfile = profiles.find((p) => p.id === sub.teacher_id);
      return {
        ...sub,
        profiles: teacherProfile || null,
      };
    });

    return NextResponse.json(results, { status: 200 });
  } catch (error: any) {
    console.error("GET subjects error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const body = await request.json();
    const { id, name, code, department, academic_year, teacher_id, credits } = body;

    if (!id || !name || !code || !department || !academic_year) {
      return NextResponse.json({ error: "Missing required subject parameters" }, { status: 400 });
    }

    const sub = await Subject.create({
      id,
      name,
      code,
      department,
      academic_year,
      teacher_id: teacher_id === "unassigned" ? undefined : teacher_id,
      credits,
    });

    return NextResponse.json({ success: true, data: sub }, { status: 201 });
  } catch (error: any) {
    console.error("POST subject error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing subject id parameter" }, { status: 400 });
    }

    await Subject.deleteOne({ id });
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error("DELETE subject error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
