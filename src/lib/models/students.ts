import mongoose, { Schema, Document, Model } from "mongoose";

export interface IStudent extends Document {
  id: string; // references Profile.id
  enrollment_number: string;
  roll_number: string;
  department: string;
  academic_year: string;
  phone?: string;
  guardian_name?: string;
  guardian_phone?: string;
  join_date: Date;
  email: string;
  password?: string;
  mustChangePassword: boolean;
  lastLogin?: Date;
  accountStatus: "ACTIVE" | "INACTIVE" | "SUSPENDED";
}

const StudentSchema = new Schema<IStudent>(
  {
    id: { type: String, required: true, unique: true },
    enrollment_number: { type: String, required: true, unique: true },
    roll_number: { type: String, required: true, unique: true },
    department: { type: String, required: true },
    academic_year: { type: String, required: true },
    phone: { type: String },
    guardian_name: { type: String },
    guardian_phone: { type: String },
    join_date: { type: Date, default: Date.now },
    email: { type: String, unique: true },
    password: { type: String },
    mustChangePassword: { type: Boolean, default: true },
    lastLogin: { type: Date },
    accountStatus: { type: String, enum: ["ACTIVE", "INACTIVE", "SUSPENDED"], default: "ACTIVE" }
  }
);

StudentSchema.index({ department: 1, academic_year: 1 });

const Student: Model<IStudent> =
  mongoose.models.Student || mongoose.model<IStudent>("Student", StudentSchema);

export default Student;
