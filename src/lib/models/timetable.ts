import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface ITimetable extends Document {
  id: string; // custom public ID
  department: Types.ObjectId; // references Department
  academic_year: Types.ObjectId; // references AcademicYear
  day: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday";
  start_time: string; // HH:MM
  end_time: string; // HH:MM
  subject_id: Types.ObjectId; // references Subject
  teacher_id: Types.ObjectId; // references Profile
  room?: string;
}


const TimetableSchema = new Schema<ITimetable>(
  {
    id: { type: String, required: true, unique: true },
    department: { type: Schema.Types.ObjectId, ref: "Department", required: true },
    academic_year: { type: Schema.Types.ObjectId, ref: "AcademicYear", required: true },
    day: {
      type: String,
      enum: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      required: true,
    },
    start_time: { type: String, required: true },
    end_time: { type: String, required: true },
    subject_id: { type: Schema.Types.ObjectId, ref: "Subject", required: true },
    teacher_id: { type: Schema.Types.ObjectId, ref: "Profile", required: true },
    room: { type: String },
  }
);

TimetableSchema.index({ department: 1, academic_year: 1, day: 1 });
TimetableSchema.index({ teacher_id: 1, day: 1 });

const Timetable: Model<ITimetable> =
  mongoose.models.Timetable || mongoose.model<ITimetable>("Timetable", TimetableSchema);

export default Timetable;

