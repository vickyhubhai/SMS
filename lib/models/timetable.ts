import mongoose, { Schema, Document, Model } from "mongoose";

export interface ITimetable extends Document {
  id: string; // custom public ID
  department: string;
  academic_year: string;
  day: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday";
  start_time: string; // HH:MM
  end_time: string; // HH:MM
  subject_id: string; // references Subject.id
  teacher_id: string; // references Profile.id
  room?: string;
}

const TimetableSchema = new Schema<ITimetable>(
  {
    id: { type: String, required: true, unique: true },
    department: { type: String, required: true },
    academic_year: { type: String, required: true },
    day: {
      type: String,
      enum: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      required: true,
    },
    start_time: { type: String, required: true },
    end_time: { type: String, required: true },
    subject_id: { type: String, required: true },
    teacher_id: { type: String, required: true },
    room: { type: String },
  }
);

TimetableSchema.index({ department: 1, academic_year: 1, day: 1 });
TimetableSchema.index({ teacher_id: 1, day: 1 });

const Timetable: Model<ITimetable> =
  mongoose.models.Timetable || mongoose.model<ITimetable>("Timetable", TimetableSchema);

export default Timetable;
