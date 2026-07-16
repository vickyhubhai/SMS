import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Profile from "@/lib/models/profiles";

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const role = searchParams.get("role");
    const search = searchParams.get("search");

    const filter: any = {};
    if (role) filter.role = role;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const list = await Profile.find(filter).sort({ created_at: -1 }).lean();
    return NextResponse.json(list, { status: 200 });
  } catch (error: any) {
    console.error("GET profiles error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
