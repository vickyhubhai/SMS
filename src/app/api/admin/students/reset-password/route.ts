import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Student from "@/lib/models/students";
import Profile from "@/lib/models/profiles";
import bcrypt from "bcryptjs";
import { jwtVerify } from "jose";

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get("auth_token")?.value;
    if (!token) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'your-super-secret-jwt-key-min-32-chars');
    let payload;
    try {
      const verified = await jwtVerify(token, secret);
      payload = verified.payload as any;
    } catch (err) {
      return NextResponse.json({ success: false, error: "Invalid token" }, { status: 401 });
    }

    if (payload.role !== "admin") {
      return NextResponse.json({ success: false, error: "Only admins can perform this action" }, { status: 403 });
    }

    const { studentId, newPassword } = await request.json();
    if (!studentId || !newPassword || newPassword.length < 6) {
      return NextResponse.json({ success: false, error: "Valid studentId and newPassword (min 6 chars) required" }, { status: 400 });
    }

    await connectToDatabase();
    
    const student = await Student.findOne({ id: studentId });
    if (!student) {
      return NextResponse.json({ success: false, error: "Student not found" }, { status: 404 });
    }

    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    student.password = hashedPassword;
    // We can also force them to change password on next login
    student.mustChangePassword = true;
    await student.save();
    
    const profile = await Profile.findOne({ id: studentId });
    if (profile) {
      profile.password_hash = hashedPassword;
      await profile.save();
    }

    return NextResponse.json({ success: true, message: "Student password reset successfully" }, { status: 200 });
  } catch (error) {
    console.error("Admin Reset password error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
