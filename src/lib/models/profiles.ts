import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IProfile extends Document {
  id: string; // custom public ID e.g. usr_admin, STU_..., TCH_...
  email: string;
  password_hash: string;
  name: string;
  role: Types.ObjectId; // references Role
  avatar?: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}


const ProfileSchema = new Schema<IProfile>(
  {
    id: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password_hash: { type: String, required: true },
    name: { type: String, required: true },
    role: { type: Schema.Types.ObjectId, ref: "Role", required: true },
    avatar: { type: String },
    is_active: { type: Boolean, default: true },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

// Add index
ProfileSchema.index({ role: 1 });
ProfileSchema.index({ name: 1 });


const Profile: Model<IProfile> =
  mongoose.models.Profile || mongoose.model<IProfile>("Profile", ProfileSchema);

export default Profile;

