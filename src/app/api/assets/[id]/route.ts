import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { getUserFromRequest, apiError, apiSuccess } from "@/lib/api-helpers";
import { unlink } from "fs/promises";
import path from "path";

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getUserFromRequest(req);
  if (!user) return apiError("Unauthorized", 401);
  const { id } = await params;

  const asset = await prisma.asset.findFirst({ where: { id, userId: user.id } });
  if (!asset) return apiError("Not found", 404);

  // Delete file from disk
  try {
    const filePath = path.join(process.cwd(), "public", asset.url);
    await unlink(filePath);
  } catch {
    // ignore if file not found
  }

  await prisma.asset.delete({ where: { id } });
  return apiSuccess({ ok: true });
}
