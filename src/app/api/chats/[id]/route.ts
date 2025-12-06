import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { connectDB } from "@/lib/db";
import { ChatRoom } from "@/models/ChatRoom";
import { ChatMessage } from "@/models/ChatMessage";
import { getCurrentUser } from "@/lib/auth";
import { errorResponse } from "@/lib/utils";

interface ParamsContext {
  params: Promise<{ id: string }>;
}

export const GET = async (_request: NextRequest, context: ParamsContext) => {
  const { id } = await context.params;
  if (!isValidObjectId(id)) {
    return errorResponse("Invalid chat id", 400);
  }

  const user = await getCurrentUser();
  if (!user) {
    return errorResponse("Authentication required", 401);
  }

  await connectDB();
  const chat = await ChatRoom.findById(id)
    .populate("participants", "name email universityName")
    .lean();

  if (!chat) {
    return errorResponse("Chat not found", 404);
  }

  const participantIds = (chat.participants ?? []).map((participant: any) =>
    participant?._id?.toString?.()
  );
  if (!participantIds.includes(user._id)) {
    return errorResponse("You are not part of this chat", 403);
  }

  const messages = await ChatMessage.find({ chat: chat._id })
    .sort({ createdAt: 1 })
    .populate("sender", "name email")
    .lean();

  return NextResponse.json({
    chat: {
      _id: chat._id.toString(),
      item: chat.item?.toString(),
      status: chat.status,
      participants: (chat.participants ?? []).map((participant: any) => ({
        _id: participant._id?.toString?.(),
        name: participant.name,
        email: participant.email,
        universityName: participant.universityName,
      })),
    },
    messages: messages.map((message) => ({
      _id: message._id.toString(),
      body: message.body,
      sender: serializeParticipant(message.sender),
      createdAt: message.createdAt?.toISOString(),
    })),
  });
};

function serializeParticipant(participant: any) {
  if (!participant) {
    return { _id: undefined, name: undefined, email: undefined };
  }

  if (typeof participant === "object" && "name" in participant) {
    return {
      _id: participant._id?.toString?.(),
      name: participant.name,
      email: participant.email,
    };
  }

  return {
    _id: participant?.toString?.(),
    name: undefined,
    email: undefined,
  };
}
