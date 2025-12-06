import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId, Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { Item } from "@/models/Item";
import { VerificationRequest, type IVerificationRequest } from "@/models/VerificationRequest";
import { errorResponse } from "@/lib/utils";
import { getCurrentUser } from "@/lib/auth";
import { getOrCreateChatRoom } from "@/lib/chat";
import { notifyRequesterApproved } from "@/lib/notifications";

interface ParamsContext {
  params: Promise<{ id: string }>;
}

export const POST = async (request: NextRequest, context: ParamsContext) => {
  const { id } = await context.params;
  if (!isValidObjectId(id)) {
    return errorResponse("Invalid report id", 400);
  }

  const user = await getCurrentUser();
  if (!user) {
    return errorResponse("Authentication required", 401);
  }

  const body = await request.json().catch(() => null);
  const requesterId = body?.requesterId as string | undefined;
  if (!requesterId || !isValidObjectId(requesterId)) {
    return errorResponse("Valid requesterId is required", 422);
  }

  await connectDB();
  const item = await Item.findById(id).populate("owner", "name email").lean();
  if (!item || item.type !== "found") {
    return errorResponse("Only found reports support approvals", 400);
  }

  const ownerId = extractId(item.owner);
  if (ownerId !== user._id) {
    return errorResponse("Only the finder can approve requests", 403);
  }

  const requestRecord = await VerificationRequest.findOne({
    item: item._id,
    requester: new Types.ObjectId(requesterId) as unknown as IVerificationRequest["requester"],
  });

  if (!requestRecord) {
    return errorResponse("No verification request was found", 404);
  }

  if (requestRecord.status !== "verified") {
    return errorResponse("Request is not awaiting approval", 400);
  }

  requestRecord.status = "approved";
  requestRecord.approvedAt = new Date();
  await requestRecord.save();

  const chatRoom = await getOrCreateChatRoom({
    itemId: id,
    ownerId,
    requesterId,
  });

  await notifyRequesterApproved({
    requesterId,
    itemId: id,
    itemTitle: item.title,
    ownerName: user.name,
  });

  return NextResponse.json({
    approved: true,
    chatId: chatRoom._id.toString(),
  });
};

function extractId(value: unknown): string | null {
  if (!value) return null;
  if (typeof value === "string") return value;
  if (typeof value === "object" && value !== null && "_id" in (value as Record<string, unknown>)) {
    return extractId((value as Record<string, unknown>)._id);
  }
  if (typeof value === "object" && "toString" in value) {
    try {
      return (value as { toString(): string }).toString();
    } catch {
      return null;
    }
  }
  return null;
}
