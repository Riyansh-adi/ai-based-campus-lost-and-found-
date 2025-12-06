import { connectDB } from "@/lib/db";
import { Notification, type INotification } from "@/models/Notification";
import type { SafeUser } from "@/types";
import { Types } from "mongoose";

export async function notifyFinderOfRequest(params: {
  ownerId: string;
  itemId: string;
  requester: Pick<SafeUser, "_id" | "name" | "email">;
}) {
  await connectDB();
  const ownerObjectId = new Types.ObjectId(params.ownerId);
  await Notification.create({
    user: ownerObjectId,
    type: "verification-request",
    payload: {
      itemId: params.itemId,
      requesterId: params.requester._id,
      requesterName: params.requester.name,
      requesterEmail: params.requester.email,
      createdAt: new Date().toISOString(),
    },
  } as Partial<INotification>);
}

export async function notifyRequesterApproved(params: {
  requesterId: string;
  itemId: string;
  itemTitle: string;
  ownerName: string;
}) {
  await connectDB();
  const requesterObjectId = new Types.ObjectId(params.requesterId);
  await Notification.create({
    user: requesterObjectId,
    type: "verification-approved",
    payload: {
      itemId: params.itemId,
      itemTitle: params.itemTitle,
      ownerName: params.ownerName,
      approvedAt: new Date().toISOString(),
    },
  } as Partial<INotification>);
}
