import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import LeaveRequest from "@/lib/models/leave-requests";
import Student from "@/lib/models/students";
import ActivityLog from "@/lib/models/activity-logs";
import { generatePublicId } from "@/lib/utils/nanoid";

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get("studentId");
    const status = searchParams.get("status");

    const filter: any = {};
    if (studentId) {
      const student = await Student.findOne({ id: studentId }).lean();
      if (student) {
        filter.student_id = student._id;
      } else {
        return NextResponse.json([], { status: 200 });
      }
    }
    if (status) filter.status = status;

    const requests = await LeaveRequest.find(filter).sort({ created_at: -1 }).lean();
    return NextResponse.json(requests, { status: 200 });
  } catch (error: any) {
    console.error("GET leave-requests error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const body = await request.json();
    const { student_id, from_date, to_date, reason, type } = body;

    if (!student_id || !from_date || !to_date || !reason || !type) {
      return NextResponse.json({ error: "Missing required leave parameters" }, { status: 400 });
    }

    const id = generatePublicId("lev");
    const req = await LeaveRequest.create({
      id,
      student_id,
      from_date,
      to_date,
      reason,
      type,
      status: "pending",
    });

    // Log action
    await ActivityLog.create({
      id: generatePublicId("act"),
      user_id: student_id,
      user_name: "Student",
      action: "Leave Request",
      details: `Submitted ${type} leave from ${from_date} to ${to_date}`,
    });

    return NextResponse.json({ success: true, data: req }, { status: 201 });
  } catch (error: any) {
    console.error("POST leave-request error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    await connectToDatabase();
    const body = await request.json();
    const { id, status, approvedBy } = body;

    if (!id || !status || !approvedBy) {
      return NextResponse.json({ error: "Missing approval status parameters" }, { status: 400 });
    }

    const req = await LeaveRequest.findOneAndUpdate(
      { id },
      {
        status,
        approved_by: approvedBy,
        approved_at: new Date(),
      },
      { new: true }
    );

    return NextResponse.json({ success: true, data: req }, { status: 200 });
  } catch (error: any) {
    console.error("PUT leave-request error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
