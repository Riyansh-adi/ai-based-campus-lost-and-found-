import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Match } from "@/models/Match";
import { Item } from "@/models/Item";
import { errorResponse } from "@/lib/utils";
import { getCurrentUser } from "@/lib/auth";

const allowedStatuses = ["pending", "notified", "resolved"] as const;

type ParamsContext = { params: Promise<{ id: string }> };

export const PATCH = async (
  request: NextRequest,
  context: ParamsContext
) => {
  const { id } = await context.params;
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return errorResponse("Admin access required", 403);
    }

    await connectDB();
    const body = await request.json();
    const status = body?.status as (typeof allowedStatuses)[number];
    if (!allowedStatuses.includes(status)) {
      return errorResponse("Invalid status", 422);
    }

    const match = await Match.findById(id);
    if (!match) {
      return errorResponse("Match not found", 404);
    }

    match.status = status;
    await match.save();

    if (status === "resolved") {
      await Item.updateMany(
        { _id: { $in: [match.lostItem, match.foundItem] } },
        { status: "resolved" }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Match PATCH error", error);
    return errorResponse("Unable to update match", 500);
  }
};
