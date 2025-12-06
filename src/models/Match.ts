import { Schema, model, models, type Model } from "mongoose";

export type MatchStatus = "pending" | "notified" | "resolved";

export interface IMatch {
  _id: Schema.Types.ObjectId;
  lostItem: Schema.Types.ObjectId;
  foundItem: Schema.Types.ObjectId;
  confidence: number;
  reasoning: string;
  status: MatchStatus;
  createdAt: Date;
  updatedAt: Date;
}

const MatchSchema = new Schema<IMatch>(
  {
    lostItem: { type: Schema.Types.ObjectId, ref: "Item", required: true },
    foundItem: { type: Schema.Types.ObjectId, ref: "Item", required: true },
    confidence: { type: Number, required: true },
    reasoning: { type: String, required: true },
    status: {
      type: String,
      enum: ["pending", "notified", "resolved"],
      default: "pending",
    },
  },
  { timestamps: true }
);

MatchSchema.index({ lostItem: 1, foundItem: 1 }, { unique: true });
MatchSchema.index({ confidence: -1 });

export const Match: Model<IMatch> = models.Match || model<IMatch>("Match", MatchSchema);
