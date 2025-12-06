import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Item, type ItemStatus } from "@/models/Item";
import { Match } from "@/models/Match";
import { updateItemSchema } from "@/lib/validators";
import { errorResponse } from "@/lib/utils";
import { getCurrentUser } from "@/lib/auth";
import { refreshMatchesForItem } from "@/lib/matching";

type ParamsContext = { params: Promise<{ id: string }> };

export const GET = async (_request: NextRequest, context: ParamsContext) => {
  const { id } = await context.params;
  try {
    await connectDB();
    const item = await Item.findById(id)
      .populate("owner", "name email universityName role verified")
      .lean();

    if (!item) {
      return errorResponse("Report not found", 404);
    }

    return NextResponse.json({
      item: {
        ...item,
        _id: item._id.toString(),
        owner: serializeOwner(item.owner),
      },
    });
  } catch (error) {
    console.error("Item GET error", error);
    return errorResponse("Unable to load report", 500);
  }
};

export const PATCH = async (
  request: NextRequest,
  context: ParamsContext
) => {
  const { id } = await context.params;
  try {
    const user = await getCurrentUser();
    if (!user) {
      return errorResponse("Authentication required", 401);
    }

    await connectDB();
    const body = await request.json();
    const parsed = updateItemSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse("Invalid update payload", 422);
    }

    const item = await Item.findById(id);
    if (!item) {
      return errorResponse("Report not found", 404);
    }

    const isOwner = item.owner.toString() === user._id;
    if (!isOwner && user.role !== "admin") {
      return errorResponse("Not authorized to update this report", 403);
    }

    const mutableItem = item as typeof item & Record<string, unknown>;
    Object.entries(parsed.data).forEach(([key, value]) => {
      if (value === undefined) return;
      if (key === "date" && typeof value === "string") {
        item.date = new Date(value);
        return;
      }
      if (key === "images" && Array.isArray(value)) {
        item.images = value;
        return;
      }
      if (key === "status" && typeof value === "string") {
        item.status = value as ItemStatus;
        return;
      }
      if (key === "verified" && typeof value === "boolean") {
        item.verified = value;
        return;
      }
      mutableItem[key] = value;
    });

    if (parsed.data.status === "resolved") {
      item.matchedItem = undefined;
    }

    await item.save();
    await refreshMatchesForItem(item._id.toString());

    const fresh = await Item.findById(item._id)
      .populate("owner", "name email universityName role verified")
      .lean();

    if (!fresh) {
      return errorResponse("Report not found", 404);
    }

    return NextResponse.json({
      item: {
        ...fresh,
        _id: fresh?._id?.toString(),
        owner: serializeOwner(fresh.owner),
      },
    });
  } catch (error) {
    console.error("Item PATCH error", error);
    return errorResponse("Unable to update report", 500);
  }
};

export const DELETE = async (
  _request: NextRequest,
  context: ParamsContext
) => {
  const { id } = await context.params;
  try {
    const user = await getCurrentUser();
    if (!user) {
      return errorResponse("Authentication required", 401);
    }
    await connectDB();

    const item = await Item.findById(id);
    if (!item) {
      return errorResponse("Report not found", 404);
    }

    const isOwner = item.owner.toString() === user._id;
    if (!isOwner && user.role !== "admin") {
      return errorResponse("Not authorized", 403);
    }

    await item.deleteOne();
    await Match.deleteMany({ $or: [{ lostItem: item._id }, { foundItem: item._id }] });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Item DELETE error", error);
    return errorResponse("Unable to delete report", 500);
  }
};

function serializeOwner(owner: unknown) {
  if (!owner || typeof owner !== "object") return null;
  const typedOwner = owner as Record<string, unknown> & {
    _id?: string | { toString(): string };
  };
  const rawId = typedOwner._id;
  const normalizedId =
    typeof rawId === "string"
      ? rawId
      : typeof rawId === "object"
      ?	 rawId?.toString?.() ?? null
      : null;
  return {
    ...typedOwner,
    _id: normalizedId,
  };
}
