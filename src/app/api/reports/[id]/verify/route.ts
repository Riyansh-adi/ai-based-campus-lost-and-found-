import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId, Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { Item } from "@/models/Item";
import { VerificationRequest, type IVerificationRequest } from "@/models/VerificationRequest";
import { errorResponse } from "@/lib/utils";
import { getCurrentUser, verifyPassword } from "@/lib/auth";
import { notifyFinderOfRequest } from "@/lib/notifications";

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
  const answer = body?.answer as string | undefined;
  if (!answer?.trim()) {
    return errorResponse("Answer is required", 422);
  }

  await connectDB();
  const item = await Item.findById(id).populate("owner", "name email").lean();
  if (!item || item.type !== "found") {
    return errorResponse("Verification is only available for found reports", 400);
  }

  const ownerId = extractId(item.owner);
  if (ownerId === user._id) {
    return errorResponse("You cannot verify your own report", 400);
  }

  if (!item.verificationAnswerHash || !item.verificationQuestion) {
    return errorResponse("This report is missing verification data", 422);
  }

  const existing = await VerificationRequest.findOne({
    item: item._id,
    requester: new Types.ObjectId(user._id) as unknown as IVerificationRequest["requester"],
  });
  if (existing) {
    return NextResponse.json({ verified: true, alreadyApproved: existing.status === "approved" });
  }

  const matches = await verifyPassword(answer.trim(), item.verificationAnswerHash);
  if (!matches) {
    return NextResponse.json({ verified: false });
  }

  await VerificationRequest.create({
    item: item._id,
    requester: new Types.ObjectId(user._id) as unknown as IVerificationRequest["requester"],
    status: "verified",
    verifiedAt: new Date(),
  } as Partial<IVerificationRequest>);

  if (ownerId) {
    await notifyFinderOfRequest({
      ownerId,
      itemId: id,
      requester: { _id: user._id, name: user.name, email: user.email },
    });
  }

  return NextResponse.json({ verified: true });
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
