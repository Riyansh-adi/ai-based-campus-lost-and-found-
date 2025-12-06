import { Schema, model, models, type Model } from "mongoose";
import type { IUser } from "@/models/User";

export type ItemStatus = "open" | "matched" | "resolved";
export type ItemType = "lost" | "found";

export interface IItem {
  _id: Schema.Types.ObjectId;
  owner: Schema.Types.ObjectId | IUser;
  title: string;
  description: string;
  category: string;
  status: ItemStatus;
  type: ItemType;
  location: string;
  date: Date;
  images: string[];
  aiSummary?: string;
  aiTags?: string[];
  aiCategorySuggestion?: string;
  verified: boolean;
  matchedItem?: Schema.Types.ObjectId;
  verificationQuestion?: string;
  verificationAnswerHash?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ItemSchema = new Schema<IItem>(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: { type: String, required: true },
    status: { type: String, enum: ["open", "matched", "resolved"], default: "open" },
    type: { type: String, enum: ["lost", "found"], required: true },
    location: { type: String, required: true },
    date: { type: Date, required: true },
    images: { type: [String], default: [] },
    aiSummary: { type: String },
    aiTags: { type: [String], default: [] },
    aiCategorySuggestion: { type: String },
    verified: { type: Boolean, default: false },
    matchedItem: { type: Schema.Types.ObjectId, ref: "Item" },
    verificationQuestion: { type: String },
    verificationAnswerHash: { type: String },
  },
  { timestamps: true }
);

ItemSchema.index({ owner: 1, type: 1, status: 1 });
ItemSchema.index({ category: 1 });
ItemSchema.index({ status: 1, createdAt: -1 });

export const Item: Model<IItem> = models.Item || model<IItem>("Item", ItemSchema);
