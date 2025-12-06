import { Schema, model, models, type Model, Types } from "mongoose";

export interface IChatMessage {
  _id?: Types.ObjectId;
  chat: Types.ObjectId;
  sender: Types.ObjectId;
  body: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const ChatMessageSchema = new Schema<IChatMessage>(
  {
    chat: { type: Schema.Types.ObjectId, ref: "ChatRoom", required: true },
    sender: { type: Schema.Types.ObjectId, ref: "User", required: true },
    body: { type: String, required: true, trim: true, maxlength: 2000 },
  },
  { timestamps: true }
);

ChatMessageSchema.index({ chat: 1, createdAt: -1 });

export const ChatMessage: Model<IChatMessage> =
  models.ChatMessage || model<IChatMessage>("ChatMessage", ChatMessageSchema);
