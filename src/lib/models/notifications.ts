import mongoose, { Schema, Document, Model } from "mongoose";

export interface INotification extends Document {
  id: string; // custom public ID
  user_id: string; // references Profile.id
  title: string;
  message: string;
  type: "info" | "warning" | "success" | "error" | "attendance" | "leave" | "announcement";
  is_read: boolean;
  link?: string;
  created_at: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    id: { type: String, required: true, unique: true },
    user_id: { type: String, required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: ["info", "warning", "success", "error", "attendance", "leave", "announcement"],
      default: "info",
    },
    is_read: { type: Boolean, default: false },
    link: { type: String },
    created_at: { type: Date, default: Date.now },
  }
);

NotificationSchema.index({ user_id: 1, is_read: 1 });

const Notification: Model<INotification> =
  mongoose.models.Notification || mongoose.model<INotification>("Notification", NotificationSchema);

export default Notification;
