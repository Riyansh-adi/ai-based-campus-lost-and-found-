import { Schema, model, models, type Model, Types } from "mongoose";

export type ChatStatus = "active" | "closed";

export interface IChatRoom {
  _id?: Types.ObjectId;
  item: Types.ObjectId;
  participants: Types.ObjectId[];
  participantsKey: string;
  status: ChatStatus;
  createdAt?: Date;
  updatedAt?: Date;
}

const ChatRoomSchema = new Schema<IChatRoom>(
  {
    item: { type: Schema.Types.ObjectId, ref: "Item", required: true },
    participants: [{ type: Schema.Types.ObjectId, ref: "User", required: true }],
    participantsKey: { type: String, required: true, unique: true },
    status: { type: String, enum: ["active", "closed"], default: "active" },
  },
  { timestamps: true }
);

ChatRoomSchema.index({ item: 1 });
ChatRoomSchema.index({ participantsKey: 1 }, { unique: true });

export const ChatRoom: Model<IChatRoom> = models.ChatRoom || model<IChatRoom>("ChatRoom", ChatRoomSchema);
