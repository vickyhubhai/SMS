import mongoose, { Schema, Document, Model } from "mongoose";

export interface IAcademicYear extends Document {
  name: string; // e.g. First Year, Second Year
  order: number;
}

const AcademicYearSchema = new Schema<IAcademicYear>({
  name: { type: String, required: true, unique: true },
  order: { type: Number, required: true },
});

const AcademicYear: Model<IAcademicYear> =
  mongoose.models.AcademicYear || mongoose.model<IAcademicYear>("AcademicYear", AcademicYearSchema);

export default AcademicYear;
