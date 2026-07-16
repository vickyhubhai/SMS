import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface ILeaveRequest extends Document {
  id: string; // custom public ID
  student_id: Types.ObjectId; // references Student
  from_date: string; // YYYY-MM-DD
  to_date: string; // YYYY-MM-DD
  reason: string;
  type: "medical" | "personal" | "official" | "other";
  status: "pending" | "approved" | "rejected";
  approved_by?: Types.ObjectId; // references Profile
  approved_at?: Date;
  created_at: Date;
  updated_at: Date;
}


const LeaveRequestSchema = new Schema<ILeaveRequest>(
  {
    id: { type: String, required: true, unique: true },
    student_id: { type: Schema.Types.ObjectId, ref: "Student", required: true },
    from_date: { type: String, required: true },
    to_date: { type: String, required: true },
    reason: { type: String, required: true },
    type: { type: String, enum: ["medical", "personal", "official", "other"], required: true },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    approved_by: { type: Schema.Types.ObjectId, ref: "Profile" },
    approved_at: { type: Date },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

LeaveRequestSchema.index({ student_id: 1 });
LeaveRequestSchema.index({ status: 1 });

const LeaveRequest: Model<ILeaveRequest> =
  mongoose.models.LeaveRequest || mongoose.model<ILeaveRequest>("LeaveRequest", LeaveRequestSchema);

export default LeaveRequest;

