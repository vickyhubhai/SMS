import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface ISubject extends Document {
  id: string; // custom public ID e.g. sub_...
  name: string;
  code: string;
  department: Types.ObjectId; // references Department
  course: Types.ObjectId; // references Course
  academic_year: Types.ObjectId; // references AcademicYear
  semester: Types.ObjectId; // references Semester
  teacher?: Types.ObjectId; // references Profile
  credits: number;
  lecture_hours: number;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}


const SubjectSchema = new Schema<ISubject>(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    department: { type: Schema.Types.ObjectId, ref: "Department", required: true },
    course: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    academic_year: { type: Schema.Types.ObjectId, ref: "AcademicYear", required: true },
    semester: { type: Schema.Types.ObjectId, ref: "Semester", required: true },
    teacher: { type: Schema.Types.ObjectId, ref: "Profile" },
    credits: { type: Number, default: 3 },
    lecture_hours: { type: Number, default: 0 },
    is_active: { type: Boolean, default: true },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

SubjectSchema.index({ department: 1, academic_year: 1 });

const Subject: Model<ISubject> =
  mongoose.models.Subject || mongoose.model<ISubject>("Subject", SubjectSchema);

export default Subject;

