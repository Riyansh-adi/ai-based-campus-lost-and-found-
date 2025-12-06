import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Item, type IItem } from "@/models/Item";
import { itemSchema, filtersSchema } from "@/lib/validators";
import { errorResponse } from "@/lib/utils";
import { getCurrentUser, hashPassword } from "@/lib/auth";
import { generateItemInsights } from "@/lib/ai";
import { refreshMatchesForItem } from "@/lib/matching";

export const GET = async (request: NextRequest) => {
  try {
    await connectDB();

    const params = Object.fromEntries(request.nextUrl.searchParams.entries());
    const parsed = filtersSchema.safeParse(params);
    if (!parsed.success) {
      return errorResponse("Invalid filters", 422);
    }

    const filter: Record<string, unknown> = {};
    if (parsed.data.type) filter.type = parsed.data.type;
    if (parsed.data.status) filter.status = parsed.data.status;
    if (parsed.data.category) filter.category = parsed.data.category;
    if (parsed.data.location)
      filter.location = new RegExp(escapeRegExp(parsed.data.location), "i");
    if (parsed.data.search) {
      filter.$or = [
        { title: new RegExp(escapeRegExp(parsed.data.search), "i") },
        { description: new RegExp(escapeRegExp(parsed.data.search), "i") },
      ];
    }

    if (parsed.data.mine === "true") {
      const user = await getCurrentUser();
      if (!user) {
        return errorResponse("Authentication required", 401);
      }
      filter.owner = user._id;
    }

    const items = await Item.find(filter)
      .sort({ createdAt: -1 })
      .populate("owner", "name email universityName role verified")
      .lean();

    const payload = items.map((item) => {
      const { verificationAnswerHash: _hash, ...rest } = item as typeof item & {
        verificationAnswerHash?: string;
      };
      return {
        ...rest,
        requiresVerification:
          item.type === "found" && typeof item.verificationQuestion === "string",
        _id: item._id.toString(),
        owner: sanitizeUserFromLean(item.owner),
        createdAt: item.createdAt?.toISOString(),
        updatedAt: item.updatedAt?.toISOString(),
      };
    });

    return NextResponse.json({ items: payload });
  } catch (error) {
    console.error("Items GET error", error);
    return errorResponse("Unable to fetch items", 500);
  }
};

export const POST = async (request: NextRequest) => {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return errorResponse("Authentication required", 401);
    }
    await connectDB();

    const payload = await request.json();
    const parsed = itemSchema.safeParse(payload);
    if (!parsed.success) {
      console.warn("Report validation failed", parsed.error.flatten().fieldErrors);
      return errorResponse("Invalid report payload", 422, {
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    const insights = await generateItemInsights(parsed.data.description);

    const verificationAnswerHash =
      parsed.data.type === "found" && parsed.data.verificationAnswer
        ? await hashPassword(parsed.data.verificationAnswer)
        : undefined;

    const created = await Item.create({
      owner: user._id as unknown as IItem["owner"],
      title: parsed.data.title,
      description: parsed.data.description,
      category: parsed.data.category,
      type: parsed.data.type,
      status: parsed.data.status ?? "open",
      location: parsed.data.location,
      date: new Date(parsed.data.date),
      images: parsed.data.images ?? [],
      aiSummary: insights.summary,
      aiTags: insights.tags,
      aiCategorySuggestion: insights.categorySuggestion,
      verified: user.role === "admin",
      verificationQuestion: parsed.data.verificationQuestion,
      verificationAnswerHash,
    } as Partial<IItem>);

    await refreshMatchesForItem(created._id.toString());

    const item = await Item.findById(created._id)
      .populate("owner", "name email universityName role verified")
      .lean();

    if (item) {
      delete (item as unknown as Record<string, unknown>).verificationAnswerHash;
    }

    return NextResponse.json({
      item: {
        ...item,
        _id: item?._id?.toString(),
        owner: sanitizeUserFromLean(item?.owner),
        requiresVerification:
          item?.type === "found" && typeof item?.verificationQuestion === "string",
      },
      insights,
    });
  } catch (error) {
    console.error("Item POST error", error);
    return errorResponse("Unable to create report", 500);
  }
};

type LeanOwner = {
  _id?: string | { toString(): string };
  name?: string;
  email?: string;
  universityName?: string;
  role?: string;
  verified?: boolean;
};

function sanitizeUserFromLean(user: unknown) {
  if (!user || typeof user !== "object") return null;
  const idValue =
    typeof (user as LeanOwner)._id === "string"
      ? (user as LeanOwner)._id
      : (user as LeanOwner)._id?.toString?.();
  return {
    _id: idValue,
    name: (user as LeanOwner).name ?? "",
    email: (user as LeanOwner).email ?? "",
    universityName: (user as LeanOwner).universityName ?? "",
    role: (user as LeanOwner).role ?? "student",
    verified: Boolean((user as LeanOwner).verified),
  };
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
