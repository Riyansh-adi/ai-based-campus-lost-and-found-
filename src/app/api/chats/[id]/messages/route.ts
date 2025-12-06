import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId, Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { ChatRoom } from "@/models/ChatRoom";
import { ChatMessage, type IChatMessage } from "@/models/ChatMessage";
import { getCurrentUser } from "@/lib/auth";
import { errorResponse } from "@/lib/utils";

interface ParamsContext {
  params: Promise<{ id: string }>;
}

export const POST = async (request: NextRequest, context: ParamsContext) => {
  const { id } = await context.params;
  if (!isValidObjectId(id)) {
    return errorResponse("Invalid chat id", 400);
  }

  const user = await getCurrentUser();
  if (!user) {
    return errorResponse("Authentication required", 401);
  }

  const payload = await request.json().catch(() => null);
  const body = payload?.body as string | undefined;
  if (!body?.trim()) {
    return errorResponse("Message body is required", 422);
  }

  await connectDB();
  const chat = await ChatRoom.findById(id).lean();
  if (!chat) {
    return errorResponse("Chat not found", 404);
  }

  const participantIds = (chat.participants ?? []).map((participant: any) =>
    participant?.toString?.()
  );
  if (!participantIds.includes(user._id)) {
    return errorResponse("You are not part of this chat", 403);
  }

  const message = await ChatMessage.create({
    chat: new Types.ObjectId(id),
    sender: new Types.ObjectId(user._id),
    body: body.trim().slice(0, 1000),
  } as IChatMessage);

  return NextResponse.json({
    message: {
      _id: message._id.toString(),
      body: message.body,
      sender: {
        _id: user._id,
        name: user.name,
        email: user.email,
      },
      createdAt: message.createdAt?.toISOString() ?? new Date().toISOString(),
    },
  });
};
