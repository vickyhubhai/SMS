import mongoose, { Schema, Document, Model } from "mongoose";

export interface IAttendance extends Document {
  id: string; // custom public ID
  student_id: string; // references Profile.id
  subject_id: string; // references Subject.id
  date: string; // YYYY-MM-DD
  status: "present" | "absent" | "late" | "medical_leave" | "official_leave" | "half_day";
  marked_by?: string; // references Profile.id
  marked_at: Date;
  remarks?: string;
}

const AttendanceSchema = new Schema<IAttendance>(
  {
    id: { type: String, required: true, unique: true },
    student_id: { type: String, required: true },
    subject_id: { type: String, required: true },
    date: { type: String, required: true },
    status: {
      type: String,
      enum: ["present", "absent", "late", "medical_leave", "official_leave", "half_day"],
      required: true,
    },
    marked_by: { type: String },
    marked_at: { type: Date, default: Date.now },
    remarks: { type: String },
  }
);

// Prevent duplicate attendance records
AttendanceSchema.index({ student_id: 1, subject_id: 1, date: 1 }, { unique: true });

const Attendance: Model<IAttendance> =
  mongoose.models.Attendance || mongoose.model<IAttendance>("Attendance", AttendanceSchema);

export default Attendance;
