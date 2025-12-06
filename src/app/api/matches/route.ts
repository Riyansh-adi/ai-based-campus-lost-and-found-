import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Match } from "@/models/Match";
import { getCurrentUser } from "@/lib/auth";
import { errorResponse } from "@/lib/utils";

type LeanOwner = {
  _id: string | { toString(): string };
  name: string;
  email: string;
  universityName: string;
  role: string;
  verified: boolean;
};

type LeanMatchItem = {
  _id: string | { toString(): string };
  title: string;
  description: string;
  location: string;
  date: Date | string;
  aiSummary?: string;
  owner?: LeanOwner;
};

type LeanMatchRecord = {
  _id: string | { toString(): string };
  lostItem?: LeanMatchItem | null;
  foundItem?: LeanMatchItem | null;
  confidence: number;
  reasoning: string;
  status: "pending" | "notified" | "resolved";
};

export const GET = async () => {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return errorResponse("Authentication required", 401);
    }

    await connectDB();
    const matches = await Match.find({ status: { $ne: "resolved" } })
      .sort({ confidence: -1 })
      .populate({
        path: "lostItem",
        populate: { path: "owner", select: "name email universityName role verified" },
      })
      .populate({
        path: "foundItem",
        populate: { path: "owner", select: "name email universityName role verified" },
      })
      .lean<LeanMatchRecord[]>();

    const filtered = matches.filter((match) => {
      if (user.role === "admin") return true;
      const lostOwner = match.lostItem?.owner?._id?.toString?.() ?? "";
      const foundOwner = match.foundItem?.owner?._id?.toString?.() ?? "";
      return lostOwner === user._id || foundOwner === user._id;
    });

    const payload = filtered.map((match) => ({
      ...match,
      _id: typeof match._id === "string" ? match._id : match._id.toString(),
      lostItem: serializeItem(match.lostItem),
      foundItem: serializeItem(match.foundItem),
    }));

    return NextResponse.json({ matches: payload });
  } catch (error) {
    console.error("Matches GET error", error);
    return errorResponse("Unable to fetch matches", 500);
  }
};

function serializeItem(item?: LeanMatchItem | null) {
  if (!item) return null;
  return {
    ...item,
    _id: item._id?.toString?.() ?? item._id,
    date: typeof item.date === "string" ? item.date : item.date.toISOString(),
    owner: item.owner
      ? {
          ...item.owner,
          _id: item.owner._id?.toString?.() ?? item.owner._id,
        }
      : null,
  };
}
