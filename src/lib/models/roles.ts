import mongoose, { Schema, Document, Model } from "mongoose";

export interface IRole extends Document {
  name: string; // admin, teacher, student
}

const RoleSchema = new Schema<IRole>({
  name: { type: String, required: true, unique: true },
});

const Role: Model<IRole> =
  mongoose.models.Role || mongoose.model<IRole>("Role", RoleSchema);

export default Role;
