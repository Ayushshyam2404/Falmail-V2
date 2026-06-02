import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { getUserFromRequest, apiError, apiSuccess } from "@/lib/api-helpers";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const user = await getUserFromRequest(req);
  if (!user) return apiError("Unauthorized", 401);

  const assets = await prisma.asset.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  return apiSuccess(assets);
}

export async function POST(req: NextRequest) {
  const user = await getUserFromRequest(req);
  if (!user) return apiError("Unauthorized", 401);

  const formData = await req.formData();
  const file = formData.get("file") as File | null;

  if (!file) return apiError("No file provided");

  const maxSize = 5 * 1024 * 1024; // 5MB
  if (file.size > maxSize) return apiError("File too large (max 5MB)");

  const allowedTypes = ["image/jpeg", "image/png", "image/gif", "image/webp", "image/svg+xml"];
  if (!allowedTypes.includes(file.type)) return apiError("Invalid file type");

  // Sanitize filename
  const ext = path.extname(file.name).toLowerCase();
  const safeName = `${user.id}-${Date.now()}${ext}`;
  const uploadDir = path.join(process.cwd(), "public", "uploads");

  await mkdir(uploadDir, { recursive: true });

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  await writeFile(path.join(uploadDir, safeName), buffer);

  const url = `/uploads/${safeName}`;

  const asset = await prisma.asset.create({
    data: {
      userId: user.id,
      name: file.name,
      url,
      type: "image",
      size: file.size,
      mimeType: file.type,
    },
  });

  return apiSuccess(asset, 201);
}
