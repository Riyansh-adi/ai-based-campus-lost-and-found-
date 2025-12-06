import { Schema, model, models } from "mongoose";
import type { Model } from "mongoose";
import type { UserRole } from "@/types";

export interface IUser {
  _id: Schema.Types.ObjectId;
  name: string;
  universityName: string;
  email: string;
  password: string;
  studentId?: string;
  role: UserRole;
  verified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    universityName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    studentId: { type: String },
    role: { type: String, enum: ["student", "admin"], default: "student" },
    verified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

UserSchema.index({ email: 1 }, { unique: true });

export const User: Model<IUser> = models.User || model<IUser>("User", UserSchema);
