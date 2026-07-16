import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISemester extends Document {
  name: string; // e.g. Semester 1
  course: mongoose.Types.ObjectId;
  academicYear: mongoose.Types.ObjectId;
}

const SemesterSchema = new Schema<ISemester>({
  name: { type: String, required: true },
  course: { type: Schema.Types.ObjectId, ref: "Course", required: true },
  academicYear: { type: Schema.Types.ObjectId, ref: "AcademicYear", required: true },
});

const Semester: Model<ISemester> =
  mongoose.models.Semester || mongoose.model<ISemester>("Semester", SemesterSchema);

export default Semester;
