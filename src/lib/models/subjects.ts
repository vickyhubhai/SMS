import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISubject extends Document {
  id: string; // custom public ID e.g. sub_...
  name: string;
  code: string;
  department: string;
  academic_year: string;
  teacher_id?: string; // references Profile.id
  credits: number;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

const SubjectSchema = new Schema<ISubject>(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    department: { type: String, required: true },
    academic_year: { type: String, required: true },
    teacher_id: { type: String },
    credits: { type: Number, default: 3 },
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
