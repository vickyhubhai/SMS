import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Notification from "@/lib/models/notifications";

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ error: "Missing userId parameter" }, { status: 400 });
    }

    const list = await Notification.find({ user_id: userId })
      .sort({ created_at: -1 })
      .limit(20)
      .lean();

    return NextResponse.json(list, { status: 200 });
  } catch (error: any) {
    console.error("GET notifications error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing notification id parameter" }, { status: 400 });
    }

    await Notification.findOneAndUpdate({ id }, { is_read: true });
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error("PUT notification error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const body = await request.json();
    const { userId } = body;

    if (!userId) {
      return NextResponse.json({ error: "Missing userId in request body" }, { status: 400 });
    }

    await Notification.updateMany({ user_id: userId, is_read: false }, { is_read: true });
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error("POST notifications mark-all error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
