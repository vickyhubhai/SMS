import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Profile from "@/lib/models/profiles";
import Student from "@/lib/models/students";
import ActivityLog from "@/lib/models/activity-logs";
import { generatePublicId } from "@/lib/utils/nanoid";
import { logger } from "@/lib/logger";

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const body = await request.json();
    const { email } = body;

    const identifier = (email || "").toLowerCase().trim();
    if (!identifier) {
      return NextResponse.json(
        { success: false, error: "Email or Enrollment number is required." },
        { status: 400 }
      );
    }

    logger.info(`Forgot password request received for identifier: ${identifier}`);

    // Try to find in Student or Profile
    const student = await Student.findOne({
      $or: [{ enrollment_number: identifier }, { email: identifier }],
    });

    let foundUser = false;
    let userId = "";
    let userName = "";

    if (student) {
      foundUser = true;
      userId = student.id;
      const profileObj = await Profile.findOne({ id: student.id });
      userName = profileObj?.name || "Student";
    } else {
      const profile = await Profile.findOne({ email: identifier });
      if (profile) {
        foundUser = true;
        userId = profile.id;
        userName = profile.name;
      }
    }

    if (foundUser) {
      logger.info(`Forgot password match: Logged password reset request for user ${userName} (${userId})`);
      await ActivityLog.create({
        id: generatePublicId("act"),
        user_id: userId,
        user_name: userName,
        action: "Forgot Password",
        details: `Requested password reset for ${identifier}`,
        created_at: new Date(),
      });
    } else {
      logger.warn(`Forgot password: No account found matching identifier ${identifier}`);
    }

    // Always return a generic success to prevent account enumeration attacks
    return NextResponse.json(
      {
        success: true,
        message: "If an account matches that email, a password reset link has been generated and logged in system logs.",
      },
      { status: 200 }
    );
  } catch (error: any) {
    logger.error("Forgot password API failed:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
