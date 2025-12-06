import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { ChatRoom, type IChatRoom } from "@/models/ChatRoom";
import { ChatMessage } from "@/models/ChatMessage";

export interface ChatRoomPayload {
  _id: string;
  item: string;
  participants: string[];
  status: string;
}

export function buildParticipantsKey(itemId: string, ownerId: string, requesterId: string) {
  return [itemId, ownerId, requesterId]
    .map((value) => value.toString())
    .sort()
    .join(":");
}

export async function getOrCreateChatRoom(
  params: { itemId: string; ownerId: string; requesterId: string }
) {
  await connectDB();
  const itemObjectId = new Types.ObjectId(params.itemId);
  const ownerObjectId = new Types.ObjectId(params.ownerId);
  const requesterObjectId = new Types.ObjectId(params.requesterId);
  const participantsKey = buildParticipantsKey(params.itemId, params.ownerId, params.requesterId);

  const existing = await ChatRoom.findOne({ participantsKey });
  if (existing) {
    return existing;
  }

  return ChatRoom.create({
    item: itemObjectId,
    participants: [ownerObjectId, requesterObjectId],
    participantsKey,
  } as Partial<IChatRoom>);
}

export async function fetchChatWithMessages(chatId: string, limit = 100) {
  await connectDB();
  const chat = await ChatRoom.findById(chatId).populate("participants", "name email").lean();
  if (!chat) {
    return null;
  }

  const messages = await ChatMessage.find({ chat: chat._id })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate("sender", "name email")
    .lean();

  return {
    chat: {
      ...chat,
      _id: chat._id.toString(),
      item: chat.item?.toString(),
      participants: (chat.participants ?? []).map((participant: any) => ({
        ...participant,
        _id: participant._id?.toString?.(),
      })),
    },
    messages: messages
      .map((message) => ({
        ...message,
        _id: message._id.toString(),
        chat: message.chat?.toString(),
        sender: {
          ...message.sender,
          _id: message.sender?._id?.toString?.(),
        },
        createdAt: message.createdAt?.toISOString(),
      }))
      .reverse(),
  };
}
