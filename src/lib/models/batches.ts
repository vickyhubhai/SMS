import mongoose, { Schema, Document, Model } from "mongoose";

export interface IBatch extends Document {
  name: string; // e.g. Batch 1
  section: mongoose.Types.ObjectId;
}

const BatchSchema = new Schema<IBatch>({
  name: { type: String, required: true },
  section: { type: Schema.Types.ObjectId, ref: "Section", required: true },
});

const Batch: Model<IBatch> =
  mongoose.models.Batch || mongoose.model<IBatch>("Batch", BatchSchema);

export default Batch;
