import { NextRequest, NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { errorResponse } from "@/lib/utils";
import { getCurrentUser } from "@/lib/auth";

export const runtime = "nodejs";

export const POST = async (request: NextRequest) => {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return errorResponse("Authentication required", 401);
    }

    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return errorResponse("File payload missing", 400);
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadsDir, { recursive: true });

    const extension = path.extname(file.name) || ".png";
    const fileName = `${crypto.randomUUID()}${extension}`;
    await writeFile(path.join(uploadsDir, fileName), buffer);

    return NextResponse.json({
      url: `/uploads/${fileName}`,
      size: buffer.length,
      uploadedBy: user._id,
    });
  } catch (error) {
    console.error("Upload error", error);
    return errorResponse("Unable to upload image", 500);
  }
};
