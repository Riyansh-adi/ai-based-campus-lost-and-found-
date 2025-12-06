import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId, Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { Item } from "@/models/Item";
import { VerificationRequest, type IVerificationRequest } from "@/models/VerificationRequest";
import { ChatRoom } from "@/models/ChatRoom";
import { errorResponse } from "@/lib/utils";
import { getCurrentUser } from "@/lib/auth";
import { buildParticipantsKey } from "@/lib/chat";
import type { PendingApproval, SafeUser, UserRole } from "@/types";

type ParamsContext = { params: Promise<{ id: string }> };

export const GET = async (_request: NextRequest, context: ParamsContext) => {
  const { id } = await context.params;
  if (!isValidObjectId(id)) {
    return errorResponse("Invalid report id", 400);
  }

  try {
    await connectDB();
    const item = await Item.findById(id)
      .populate("owner", "name email universityName role verified")
      .lean();

    if (!item) {
      return errorResponse("Report not found", 404);
    }

    const viewer = await getCurrentUser();
    const ownerId = extractId(item.owner);
    const viewerId = viewer?._id ?? null;
    const isOwner = Boolean(viewerId && ownerId && viewerId === ownerId);

    const viewerRequest =
      viewerId && ownerId
        ? await VerificationRequest.findOne({
            item: item._id,
            requester: new Types.ObjectId(viewerId) as unknown as IVerificationRequest["requester"],
          })
            .lean()
        : null;

    const pendingApprovals = isOwner
      ? await VerificationRequest.find({ item: item._id, status: "verified" })
          .populate("requester", "name email universityName role verified")
          .lean()
      : [];

    const chatRoom =
      viewerRequest?.status === "approved" && ownerId && viewerId
        ? await ChatRoom.findOne({
            participantsKey: buildParticipantsKey(id, ownerId, viewerId),
          }).lean()
        : null;

    const { verificationAnswerHash: _hash, ...itemWithoutHash } = item;

    return NextResponse.json({
      item: {
        ...itemWithoutHash,
        _id: item._id?.toString(),
        owner: serializeOwner(item.owner),
        requiresVerification:
          item.type === "found" && typeof item.verificationQuestion === "string",
        verificationQuestion: item.verificationQuestion ?? null,
        viewerState: viewer
          ? {
              isOwner,
              verified: viewerRequest?.status === "verified" || viewerRequest?.status === "approved",
              approved: viewerRequest?.status === "approved",
              canApprove: isOwner,
              chatId: chatRoom?._id?.toString() ?? null,
              pendingApprovals: isOwner
                ? pendingApprovals
                    .map((request) => {
                      const requester = serializeOwner(request.requester);
                      if (!requester) return null;
                      return {
                        requestId: request._id?.toString() ?? "",
                        requester,
                        verifiedAt: request.verifiedAt?.toISOString?.(),
                      } satisfies PendingApproval;
                    })
                    .filter(Boolean) as PendingApproval[]
                : undefined,
            }
          : undefined,
      },
    });
  } catch (error) {
    console.error("Report GET error", error);
    return errorResponse("Unable to load report", 500);
  }

  function serializeOwner(owner: unknown): SafeUser | null {
    if (!owner || typeof owner !== "object") return null;
    const typedOwner = owner as Record<string, unknown> & {
      _id?: string | { toString(): string };
      role?: UserRole;
    };
    const rawId = typedOwner._id;
    const normalizedId =
      typeof rawId === "string"
        ? rawId
        : typeof rawId === "object"
        ? rawId?.toString?.() ?? null
        : null;
    if (!normalizedId) {
      return null;
    }
    const isoNow = new Date().toISOString();
    return {
      _id: normalizedId,
      name: (typedOwner.name as string) ?? "",
      email: (typedOwner.email as string) ?? "",
      universityName: (typedOwner.universityName as string) ?? "",
      studentId: typedOwner.studentId as string | undefined,
      role: typedOwner.role ?? "student",
      verified: Boolean(typedOwner.verified),
      createdAt:
        typeof typedOwner.createdAt === "string"
          ? typedOwner.createdAt
          : typedOwner.createdAt instanceof Date
          ? typedOwner.createdAt.toISOString()
          : isoNow,
      updatedAt:
        typeof typedOwner.updatedAt === "string"
          ? typedOwner.updatedAt
          : typedOwner.updatedAt instanceof Date
          ? typedOwner.updatedAt.toISOString()
          : isoNow,
    };
  }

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
};
