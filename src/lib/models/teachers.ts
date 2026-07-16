import mongoose, { Schema, Document, Model } from "mongoose";

export interface ITeacher extends Document {
  id: string; // references Profile.id
  employee_id: string;
  department: string;
  qualification?: string;
  specialization?: string;
  phone?: string;
}

const TeacherSchema = new Schema<ITeacher>(
  {
    id: { type: String, required: true, unique: true },
    employee_id: { type: String, required: true, unique: true },
    department: { type: String, required: true },
    qualification: { type: String },
    specialization: { type: String },
    phone: { type: String },
  }
);

const Teacher: Model<ITeacher> =
  mongoose.models.Teacher || mongoose.model<ITeacher>("Teacher", TeacherSchema);

export default Teacher;
