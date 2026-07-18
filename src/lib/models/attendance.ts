import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IAttendance extends Document {
  id: string;
  student_id: Types.ObjectId;
  subject_id: Types.ObjectId;
  section_id?: Types.ObjectId;
  batch_id?: Types.ObjectId;
  date: string;
  day_name: string;
  slot_id: string;
  slot_start: string;
  slot_end: string;
  status: "present" | "absent" | "late";
  marked_by?: Types.ObjectId;
  updated_by?: Types.ObjectId;
  marked_at: Date;
  created_at: Date;
  updated_at: Date;
  remarks?: string;
  academic_year?: Types.ObjectId;
  semester?: Types.ObjectId;
}

const AttendanceSchema = new Schema<IAttendance>(
  {
    id: { type: String, required: true, unique: true },
    student_id: { type: Schema.Types.ObjectId, ref: "Student", required: true },
    subject_id: { type: Schema.Types.ObjectId, ref: "Subject", required: true },
    section_id: { type: Schema.Types.ObjectId, ref: "Section" },
    batch_id: { type: Schema.Types.ObjectId, ref: "Batch" },
    date: { type: String, required: true },
    day_name: { type: String, required: true },
    slot_id: { type: String, required: true },
    slot_start: { type: String, required: true },
    slot_end: { type: String, required: true },
    status: {
      type: String,
      enum: ["present", "absent", "late"],
      required: true,
    },
    marked_by: { type: Schema.Types.ObjectId, ref: "Profile" },
    updated_by: { type: Schema.Types.ObjectId, ref: "Profile" },
    marked_at: { type: Date, default: Date.now },
    created_at: { type: Date, default: Date.now },
    updated_at: { type: Date, default: Date.now },
    remarks: { type: String },
    academic_year: { type: Schema.Types.ObjectId, ref: "AcademicYear" },
    semester: { type: Schema.Types.ObjectId, ref: "Semester" },
  }
);

AttendanceSchema.index({ student_id: 1, subject_id: 1, date: 1, slot_id: 1 }, { unique: true });
AttendanceSchema.index({ marked_by: 1, date: -1 });
AttendanceSchema.index({ subject_id: 1, date: -1, slot_id: 1 });
AttendanceSchema.index({ section_id: 1, batch_id: 1, date: -1 });
AttendanceSchema.index({ date: -1, slot_id: 1 });

const Attendance: Model<IAttendance> =
  mongoose.models.Attendance || mongoose.model<IAttendance>("Attendance", AttendanceSchema);

export default Attendance;
