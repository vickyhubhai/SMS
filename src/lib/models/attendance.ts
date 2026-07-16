import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IAttendance extends Document {
  id: string; // custom public ID
  student_id: Types.ObjectId; // references Student
  subject_id: Types.ObjectId; // references Subject
  date: string; // YYYY-MM-DD
  status: "present" | "absent" | "late" | "medical_leave" | "official_leave" | "half_day";
  marked_by?: Types.ObjectId; // references Profile
  marked_at: Date;
  remarks?: string;
}


const AttendanceSchema = new Schema<IAttendance>(
  {
    id: { type: String, required: true, unique: true },
    student_id: { type: Schema.Types.ObjectId, ref: "Student", required: true },
    subject_id: { type: Schema.Types.ObjectId, ref: "Subject", required: true },
    date: { type: String, required: true },
    status: {
      type: String,
      enum: ["present", "absent", "late", "medical_leave", "official_leave", "half_day"],
      required: true,
    },
    marked_by: { type: Schema.Types.ObjectId, ref: "Profile" },
    marked_at: { type: Date, default: Date.now },
    remarks: { type: String },
  }
);

// Prevent duplicate attendance records
AttendanceSchema.index({ student_id: 1, subject_id: 1, date: 1 }, { unique: true });

const Attendance: Model<IAttendance> =
  mongoose.models.Attendance || mongoose.model<IAttendance>("Attendance", AttendanceSchema);

export default Attendance;

