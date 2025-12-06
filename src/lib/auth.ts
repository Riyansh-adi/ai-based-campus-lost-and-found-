import "server-only";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AUTH_COOKIE_NAME } from "@/lib/constants";
import type { SafeUser, UserRole } from "@/types";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { sanitizeUser } from "@/lib/utils";

const AUTH_SECRET = process.env.AUTH_SECRET ?? "dev-secret-key";

interface TokenPayload {
  userId: string;
  role: UserRole;
}

export async function hashPassword(raw: string) {
  return bcrypt.hash(raw, 12);
}

export async function verifyPassword(raw: string, hash: string) {
  return bcrypt.compare(raw, hash);
}

export function signToken(payload: TokenPayload) {
  return jwt.sign(payload, AUTH_SECRET, { expiresIn: "7d" });
}

export function decodeToken(token: string) {
  try {
    return jwt.verify(token, AUTH_SECRET) as TokenPayload;
  } catch (error) {
    console.warn("Invalid token", error);
    return null;
  }
}

export async function setSessionCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(AUTH_COOKIE_NAME);
}

export async function createSession(user: SafeUser) {
  const token = signToken({ userId: user._id, role: user.role });
  await setSessionCookie(token);
  return token;
}

export async function getCurrentUser(): Promise<SafeUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return null;
  const payload = decodeToken(token);
  if (!payload) return null;
  await connectDB();
  const userDoc = await User.findById(payload.userId);
  if (!userDoc) return null;
  return sanitizeUser(userDoc);
}

export async function requireUser(roles?: UserRole[]) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth/sign-in");
  }
  if (roles && !roles.includes(user.role)) {
    redirect("/dashboard");
  }
  return user;
}

export async function requireAdmin() {
  return requireUser(["admin"]);
}
