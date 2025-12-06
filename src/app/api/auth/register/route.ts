import { NextRequest, NextResponse } from "next/server";
import { registerSchema } from "@/lib/validators";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { hashPassword, createSession } from "@/lib/auth";
import { errorResponse, isValidUniversityEmail, sanitizeUser } from "@/lib/utils";
import type { UserRole } from "@/types";

export const POST = async (request: NextRequest) => {
  try {
    const payload = await request.json();
    const parsed = registerSchema.safeParse(payload);

    if (!parsed.success) {
      return errorResponse("Invalid registration details", 422, {
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    const data = parsed.data;
    if (!isValidUniversityEmail(data.email)) {
      return errorResponse("Please use a valid university email address", 400);
    }

    await connectDB();
    const existing = await User.findOne({ email: data.email.toLowerCase() });
    if (existing) {
      return errorResponse("An account already exists for this email", 409);
    }

    const hashed = await hashPassword(data.password);
    let role: UserRole = "student";
    if (
      data.adminCode &&
      process.env.ADMIN_REGISTRATION_CODE &&
      data.adminCode === process.env.ADMIN_REGISTRATION_CODE
    ) {
      role = "admin";
    }

    const createdUser = await User.create({
      name: data.name,
      universityName: data.universityName,
      email: data.email.toLowerCase(),
      password: hashed,
      studentId: data.studentId,
      role,
      verified: role === "admin",
    });

    const user = sanitizeUser(createdUser);
    await createSession(user);

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    console.error("Register error", error);
    const detail = error instanceof Error ? error.message : undefined;
    return errorResponse(
      "Unable to register",
      500,
      detail ? { details: detail } : undefined
    );
  }
};
