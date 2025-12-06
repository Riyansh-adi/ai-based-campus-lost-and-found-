import { NextResponse } from "next/server";
import type { SafeUser } from "@/types";
import type { HydratedDocument } from "mongoose";
import type { IUser } from "@/models/User";

export function errorResponse(
  message: string,
  status = 400,
  extras?: Record<string, unknown>
) {
  return NextResponse.json({ message, ...extras }, { status });
}

export function sanitizeUser(userDoc: HydratedDocument<IUser>): SafeUser {
  const user = userDoc.toObject({ virtuals: false });
  return {
    _id: user._id.toString(),
    name: user.name,
    email: user.email,
    universityName: user.universityName,
    studentId: user.studentId,
    role: user.role,
    verified: user.verified,
    createdAt: user.createdAt?.toISOString() ?? new Date().toISOString(),
    updatedAt: user.updatedAt?.toISOString() ?? new Date().toISOString(),
  };
}

export function isValidUniversityEmail(email: string) {
  const domain = email.split("@")[1] ?? "";
  return domain.endsWith(".edu") || domain.includes(".ac.") || domain.includes("university");
}

export function toPlainObject<T extends { _id: unknown }>(doc: T) {
  if (!doc) return doc;
  const plain = JSON.parse(JSON.stringify(doc));
  if (plain._id) {
    plain._id = plain._id.toString();
  }
  return plain as T;
}

export const asyncHandler = <T extends (...args: never[]) => Promise<Response>>(fn: T) =>
  (async (...args: Parameters<T>) => {
    try {
      return await fn(...args);
    } catch (error) {
      console.error(error);
      return errorResponse("Unexpected server error", 500);
    }
  }) as T;
