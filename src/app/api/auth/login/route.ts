import { NextRequest, NextResponse } from "next/server";
import { loginSchema } from "@/lib/validators";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { verifyPassword, createSession } from "@/lib/auth";
import { errorResponse, sanitizeUser } from "@/lib/utils";

export const POST = async (request: NextRequest) => {
  try {
    const payload = await request.json();
    const parsed = loginSchema.safeParse(payload);
    if (!parsed.success) {
      return errorResponse("Invalid email or password", 422);
    }

    await connectDB();
    const userDoc = await User.findOne({ email: parsed.data.email.toLowerCase() });
    if (!userDoc) {
      return errorResponse("Incorrect credentials", 401);
    }

    const isValid = await verifyPassword(parsed.data.password, userDoc.password);
    if (!isValid) {
      return errorResponse("Incorrect credentials", 401);
    }

    const user = sanitizeUser(userDoc);
    await createSession(user);
    return NextResponse.json({ user });
  } catch (error) {
    console.error("Login error", error);
    return errorResponse("Unable to login", 500);
  }
};
