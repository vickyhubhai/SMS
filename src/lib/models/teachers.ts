import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface ITeacher extends Document {
  id: string; // references Profile.id
  employee_id: string;
  department: Types.ObjectId; // references Department
  courses: Types.ObjectId[]; // references Course
  academic_years: Types.ObjectId[]; // references AcademicYear
  subjects: Types.ObjectId[]; // references Subject
  qualification?: string;
  specialization?: string;
  designation?: string;
  phone?: string;
  joining_date: Date;
  status: "ACTIVE" | "INACTIVE";
}


const TeacherSchema = new Schema<ITeacher>(
  {
    id: { type: String, required: true, unique: true },
    employee_id: { type: String, required: true, unique: true },
    department: { type: Schema.Types.ObjectId, ref: "Department", required: true },
    courses: [{ type: Schema.Types.ObjectId, ref: "Course" }],
    academic_years: [{ type: Schema.Types.ObjectId, ref: "AcademicYear" }],
    subjects: [{ type: Schema.Types.ObjectId, ref: "Subject" }],
    qualification: { type: String },
    specialization: { type: String },
    designation: { type: String },
    phone: { type: String },
    joining_date: { type: Date, default: Date.now },
    status: { type: String, enum: ["ACTIVE", "INACTIVE"], default: "ACTIVE" },
  }
);

const Teacher: Model<ITeacher> =
  mongoose.models.Teacher || mongoose.model<ITeacher>("Teacher", TeacherSchema);

export default Teacher;

