import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISection extends Document {
  name: string; // e.g. A, B
  semester: mongoose.Types.ObjectId;
}

const SectionSchema = new Schema<ISection>({
  name: { type: String, required: true },
  semester: { type: Schema.Types.ObjectId, ref: "Semester", required: true },
});

const Section: Model<ISection> =
  mongoose.models.Section || mongoose.model<ISection>("Section", SectionSchema);

export default Section;
