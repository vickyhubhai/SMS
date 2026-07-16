import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Student from "@/lib/models/students";
import Profile from "@/lib/models/profiles";
import bcrypt from "bcryptjs";
import { jwtVerify, SignJWT } from "jose";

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

    if (payload.role !== "student") {
      return NextResponse.json({ success: false, error: "Only students can use this endpoint" }, { status: 403 });
    }

    const { newPassword } = await request.json();
    if (!newPassword || newPassword.length < 6) {
      return NextResponse.json({ success: false, error: "Password must be at least 6 characters long" }, { status: 400 });
    }

    await connectToDatabase();
    
    const student = await Student.findOne({ id: payload.id });
    if (!student) {
      return NextResponse.json({ success: false, error: "Student not found" }, { status: 404 });
    }

    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    student.password = hashedPassword;
    student.mustChangePassword = false;
    await student.save();
    
    // Also update Profile password_hash just in case it is ever used for fallback
    const profile = await Profile.findOne({ id: payload.id });
    if (profile) {
      profile.password_hash = hashedPassword;
      await profile.save();
    }

    // Generate new token without mustChangePassword flag
    const session = {
      ...payload,
      mustChangePassword: false,
    };
    
    // Remove standard jwt claims before signing again to avoid conflicts
    delete session.iat;
    delete session.exp;
    delete session.nbf;
    delete session.jti;

    const alg = 'HS256';
    const newToken = await new SignJWT({ ...session })
      .setProtectedHeader({ alg })
      .setIssuedAt()
      .setExpirationTime('30d')
      .sign(secret);

    const response = NextResponse.json({ success: true, message: "Password updated successfully" }, { status: 200 });
    
    response.cookies.set('auth_token', newToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24 * 30, // 30 days
      path: '/',
    });

    return response;
  } catch (error) {
    console.error("Reset password error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
