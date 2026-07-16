import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { SignJWT } from "jose";
import { connectToDatabase } from "@/lib/mongodb";
import Profile from "@/lib/models/profiles";
import Student from "@/lib/models/students";
import Teacher from "@/lib/models/teachers";
import Role from "@/lib/models/roles";
import ActivityLog from "@/lib/models/activity-logs";
import { generatePublicId } from "@/lib/utils/nanoid";
import { logger } from "@/lib/logger";

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    
    const body = await request.json();
    const { email, password, enrollmentNumber } = body;
    const identifier = (email || enrollmentNumber || "").toLowerCase().trim();

    if (!identifier || !password) {
      return NextResponse.json(
        { success: false, error: "Username/Email and password are required" },
        { status: 400 }
      );
    }

    logger.info(`Login attempt initiated for: ${identifier}`);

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
    })
    .populate("department")
    .populate("course")
    .populate("academic_year")
    .populate("semester")
    .populate("section")
    .populate("batch");

    if (student) {
      const profile = await Profile.findOne({ id: student.id }).populate("role");
      profileId = student.id;
      hashedPassword = student.password || "";
      isActive = student.accountStatus === "ACTIVE";
      mustChangePassword = student.mustChangePassword;
      
      const roleName = (profile?.role as any)?.name || "student";

      session = {
        id: student.id,
        role: roleName,
        name: profile?.name || "Student",
        email: student.email || student.enrollment_number,
        avatar: profile?.avatar,
        department: (student.department as any)?.code || "",
        course: (student.course as any)?.code || "",
        academicYear: (student.academic_year as any)?.name || "",
        semester: (student.semester as any)?.name || "",
        section: (student.section as any)?.name || "",
        batch: (student.batch as any)?.name || "",
        mustChangePassword: student.mustChangePassword
      };

      if (student.accountStatus === "SUSPENDED") {
        logger.warn(`Login failed: Suspended student account ${identifier}`);
        return NextResponse.json(
          { success: false, error: "Account Suspended. Contact administrator." },
          { status: 403 }
        );
      }
    } else {
      // 2. Fallback to Profile for Admin/Teacher
      const profile = await Profile.findOne({ email: identifier }).populate("role");
      if (profile) {
        profileId = profile.id;
        hashedPassword = profile.password_hash || "";
        isActive = profile.is_active;
        mustChangePassword = false;

        const roleName = (profile.role as any)?.name || "admin";
        let departmentCode = "";
        let teacherObj: any = null;

        if (roleName === "teacher") {
          teacherObj = await Teacher.findOne({ id: profile.id }).populate("department");
          departmentCode = (teacherObj?.department as any)?.code || "";
        }

        session = {
          id: profile.id,
          role: roleName,
          name: profile.name,
          email: profile.email,
          avatar: profile.avatar,
          department: departmentCode,
        };
      }
    }

    if (!session) {
      logger.warn(`Login failed: No profile matched credentials for ${identifier}`);
      return NextResponse.json(
        { success: false, error: "Invalid credentials" },
        { status: 401 }
      );
    }

    if (!isActive) {
      logger.warn(`Login failed: Account disabled for ${identifier}`);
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
        created_at: new Date(),
      });
      logger.warn(`Login failed: Incorrect password for ${identifier}`);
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
      created_at: new Date(),
    });

    logger.info(`Login successful: Authenticated ${session.name} as ${session.role}`);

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
  } catch (error: any) {
    logger.error("Login route failed with internal error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
