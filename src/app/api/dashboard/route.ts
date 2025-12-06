import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { errorResponse } from "@/lib/utils";
import { getDashboardSnapshot } from "@/lib/analytics";

export const GET = async () => {
  const user = await getCurrentUser();
  if (!user) {
    return errorResponse("Authentication required", 401);
  }

  const snapshot = await getDashboardSnapshot(user);
  return NextResponse.json({ snapshot, user });
};
