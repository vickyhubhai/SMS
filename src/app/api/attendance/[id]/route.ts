import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Attendance from "@/lib/models/attendance";
import Profile from "@/lib/models/profiles";
import ActivityLog from "@/lib/models/activity-logs";
import { generatePublicId } from "@/lib/utils/nanoid";
import { logger } from "@/lib/logger";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const resolvedParams = await params;
    const { id } = resolvedParams;
    const body = await request.json();
    const { status, remarks, updatedBy } = body;

    if (!status) {
      return NextResponse.json({ success: false, error: "Status is required" }, { status: 400 });
    }

    const attendanceRecord = await Attendance.findOne({ id });
    if (!attendanceRecord) {
      return NextResponse.json(
        { success: false, error: "Attendance record not found" },
        { status: 404 }
      );
    }

    attendanceRecord.status = status;
    if (remarks !== undefined) attendanceRecord.remarks = remarks;
    attendanceRecord.marked_at = new Date();
    attendanceRecord.updated_at = new Date();

    if (updatedBy) {
      const updaterProfile = await Profile.findOne({ id: updatedBy }).lean();
      if (updaterProfile) {
        attendanceRecord.updated_by = updaterProfile._id;
      }
    }

    await attendanceRecord.save();

    const updaterName = updatedBy
      ? (await Profile.findOne({ id: updatedBy }).lean())?.name || "Unknown"
      : "Admin";

    await ActivityLog.create({
      id: generatePublicId("act"),
      user_id: updatedBy || undefined,
      user_name: updaterName,
      action: "Attendance Edit",
      details: `Modified attendance record ${id} to status: ${status}`,
      created_at: new Date(),
    });

    logger.info(`Attendance record ${id} updated to status: ${status}`);
    return NextResponse.json({ success: true, data: attendanceRecord }, { status: 200 });
  } catch (error: any) {
    logger.error("PUT attendance by id error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const resolvedParams = await params;
    const { id } = resolvedParams;

    const attendanceRecord = await Attendance.findOne({ id });
    if (!attendanceRecord) {
      return NextResponse.json(
        { success: false, error: "Attendance record not found" },
        { status: 404 }
      );
    }

    await Attendance.deleteOne({ id });

    await ActivityLog.create({
      id: generatePublicId("act"),
      user_name: "Admin",
      action: "Attendance Delete",
      details: `Deleted attendance record ${id}`,
      created_at: new Date(),
    });

    logger.info(`Deleted attendance record ${id}`);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    logger.error("DELETE attendance by id error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
