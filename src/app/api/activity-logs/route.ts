import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import ActivityLog from "@/lib/models/activity-logs";

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const limitStr = searchParams.get("limit");
    const limit = limitStr ? parseInt(limitStr, 10) : 50;

    const list = await ActivityLog.find()
      .sort({ created_at: -1 })
      .limit(limit)
      .lean();

    return NextResponse.json(list, { status: 200 });
  } catch (error: any) {
    console.error("GET activity-logs error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
