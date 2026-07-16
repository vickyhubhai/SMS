import mongoose, { Schema, Document, Model } from "mongoose";

export interface IActivityLog extends Document {
  id: string; // custom public ID
  user_id?: string; // references Profile.id
  user_name: string;
  action: string;
  details: string;
  created_at: Date;
}

const ActivityLogSchema = new Schema<IActivityLog>(
  {
    id: { type: String, required: true, unique: true },
    user_id: { type: String },
    user_name: { type: String, required: true },
    action: { type: String, required: true },
    details: { type: String, required: true },
    created_at: { type: Date, default: Date.now },
  }
);

ActivityLogSchema.index({ created_at: -1 });

const ActivityLog: Model<IActivityLog> =
  mongoose.models.ActivityLog || mongoose.model<IActivityLog>("ActivityLog", ActivityLogSchema);

export default ActivityLog;
