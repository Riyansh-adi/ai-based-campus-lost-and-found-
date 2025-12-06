import { connectDB } from "@/lib/db";
import { Item, type IItem } from "@/models/Item";
import { Match } from "@/models/Match";
import type { SafeUser } from "@/types";
import { Types } from "mongoose";

export async function getDashboardSnapshot(user: SafeUser) {
  await connectDB();

  if (user.role !== "admin") {
    if (!user._id || !Types.ObjectId.isValid(user._id)) {
      return {
        totals: { open: 0, matched: 0, resolved: 0, lost: 0, found: 0 },
        recentItems: [],
        activeMatches: 0,
      };
    }
  }

  const ownerObjectId: Types.ObjectId | null =
    user.role === "admin" || !user._id ? null : new Types.ObjectId(user._id);
  const ownerFilter = ownerObjectId as unknown as IItem["owner"];

  const withOwner = (criteria: Record<string, unknown>) =>
    ownerObjectId ? { owner: ownerFilter, ...criteria } : criteria;

  const [totalOpen, totalMatched, totalResolved, lostCount, foundCount] =
    await Promise.all([
      Item.countDocuments(withOwner({ status: "open" })),
      Item.countDocuments(withOwner({ status: "matched" })),
      Item.countDocuments(withOwner({ status: "resolved" })),
      Item.countDocuments(withOwner({ type: "lost" })),
      Item.countDocuments(withOwner({ type: "found" })),
    ]);

  let activeMatches = 0;
  if (user.role === "admin") {
    activeMatches = await Match.countDocuments({ status: { $ne: "resolved" } });
  } else {
    const userItems = await Item.find({ owner: ownerFilter }).select("_id");
    const ids = userItems.map((entry) => entry._id);
    activeMatches = await Match.countDocuments({
      status: { $ne: "resolved" },
      $or: [{ lostItem: { $in: ids } }, { foundItem: { $in: ids } }],
    });
  }

  const recentItems = await Item.find(withOwner({}))
    .sort({ createdAt: -1 })
    .limit(5)
    .populate("owner", "name email role universityName")
    .lean();

  return {
    totals: {
      open: totalOpen,
      matched: totalMatched,
      resolved: totalResolved,
      lost: lostCount,
      found: foundCount,
    },
    recentItems: recentItems.map((item) => {
      const ownerDetails =
        item.owner && typeof item.owner === "object" && "_id" in item.owner
          ? {
              ...item.owner,
              _id:
                (item.owner as { _id?: { toString?: () => string } | string })._id?.
                  toString?.() ??
                (item.owner as { _id?: unknown })._id,
            }
          : { _id: item.owner };

      return {
        ...item,
        _id: item._id.toString(),
        owner: ownerDetails,
        createdAt: item.createdAt?.toISOString(),
      };
    }),
    activeMatches,
  };
}
