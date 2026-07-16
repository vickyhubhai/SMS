import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { SignJWT } from "jose";
import { connectToDatabase } from "@/lib/mongodb";
import Profile from "@/lib/models/profiles";
import Student from "@/lib/models/students";
import Teacher from "@/lib/models/teachers";
import ActivityLog from "@/lib/models/activity-logs";
import { generatePublicId } from "@/lib/utils/nanoid";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, enrollmentNumber } = body;
    const identifier = (email || enrollmentNumber || "").toLowerCase().trim();

    if (!identifier || !password) {
      return NextResponse.json(
        { success: false, error: "Username/Email and password are required" },
        { status: 400 }
      );
    }

    await connectToDatabase();

    let session: any = null;
    let hashedPassword = "";
    let isActive = false;
    let mustChangePassword = false;
    let profileId = "";

    // 1. Try to find a student first
    const student = await Student.findOne({ 
      $or: [
        { enrollment_number: identifier }, 
        { email: identifier }
      ] 
    });

    if (student) {
      const profile = await Profile.findOne({ id: student.id });
      profileId = student.id;
      hashedPassword = student.password || "";
      isActive = student.accountStatus === "ACTIVE";
      mustChangePassword = student.mustChangePassword;
      
      session = {
        id: student.id,
        role: "student",
        name: profile?.name || "Student",
        email: student.email || student.enrollment_number,
        avatar: profile?.avatar,
        department: student.department,
        academicYear: student.academic_year,
        mustChangePassword: student.mustChangePassword
      };

      if (student.accountStatus === "SUSPENDED") {
        return NextResponse.json(
          { success: false, error: "Account Suspended. Contact administrator." },
          { status: 403 }
        );
      }
    } else {
      // 2. Fallback to Profile for Admin/Teacher
      const profile = await Profile.findOne({ email: identifier });
      if (profile) {
        profileId = profile.id;
        hashedPassword = profile.password_hash || "";
        isActive = profile.is_active;
        mustChangePassword = false; // Teachers/Admins don't have this in current schema

        let department: string | undefined;
        if (profile.role === "teacher") {
          const teacher = await Teacher.findOne({ id: profile.id });
          department = teacher?.department;
        }

        session = {
          id: profile.id,
          role: profile.role,
          name: profile.name,
          email: profile.email,
          avatar: profile.avatar,
          department,
        };
      }
    }

    if (!session) {
      return NextResponse.json(
        { success: false, error: "Invalid credentials" },
        { status: 401 }
      );
    }

    if (!isActive) {
      return NextResponse.json(
        { success: false, error: "Account Disabled. Contact administrator." },
        { status: 403 }
      );
    }

    // Validate password
    const isValidPassword = await bcrypt.compare(password, hashedPassword);
    if (!isValidPassword) {
      await ActivityLog.create({
        id: generatePublicId("act"),
        user_id: profileId,
        user_name: session.name,
        action: "Failed Login",
        details: `Failed login attempt for ${identifier}`,
      });
      return NextResponse.json(
        { success: false, error: "Incorrect Password" },
        { status: 401 }
      );
    }

    // Update lastLogin for student
    if (session.role === "student" && student) {
      student.lastLogin = new Date();
      await student.save();
    }

    await ActivityLog.create({
      id: generatePublicId("act"),
      user_id: profileId,
      user_name: session.name,
      action: "Login",
      details: `Successful login as ${session.role}`,
    });

    const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'your-super-secret-jwt-key-min-32-chars');
    const alg = 'HS256';

    const token = await new SignJWT({ ...session })
      .setProtectedHeader({ alg })
      .setIssuedAt()
      .setExpirationTime('30d')
      .sign(secret);

    const response = NextResponse.json({ success: true, data: session }, { status: 200 });
    
    response.cookies.set('auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24 * 30, // 30 days
      path: '/',
    });

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
