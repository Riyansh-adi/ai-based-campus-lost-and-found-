import { Schema, model, models, type Model } from "mongoose";

export type VerificationStatus = "verified" | "approved";

export interface IVerificationRequest {
  _id: Schema.Types.ObjectId;
  item: Schema.Types.ObjectId;
  requester: Schema.Types.ObjectId;
  status: VerificationStatus;
  verifiedAt: Date;
  approvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const VerificationRequestSchema = new Schema<IVerificationRequest>(
  {
    item: { type: Schema.Types.ObjectId, ref: "Item", required: true },
    requester: { type: Schema.Types.ObjectId, ref: "User", required: true },
    status: { type: String, enum: ["verified", "approved"], default: "verified" },
    verifiedAt: { type: Date, default: () => new Date() },
    approvedAt: { type: Date },
  },
  { timestamps: true }
);

VerificationRequestSchema.index({ item: 1, requester: 1 }, { unique: true });

export const VerificationRequest: Model<IVerificationRequest> =
  models.VerificationRequest || model<IVerificationRequest>("VerificationRequest", VerificationRequestSchema);
