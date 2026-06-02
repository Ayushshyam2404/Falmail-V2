import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { getUserFromRequest, apiError, apiSuccess } from "@/lib/api-helpers";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getUserFromRequest(req);
  if (!user) return apiError("Unauthorized", 401);
  const { id } = await params;

  const template = await prisma.template.findFirst({
    where: { id, userId: user.id },
  });
  if (!template) return apiError("Not found", 404);
  return apiSuccess({ ...template, blocks: JSON.parse(template.blocks) });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getUserFromRequest(req);
  if (!user) return apiError("Unauthorized", 401);
  const { id } = await params;

  const body = await req.json();
  const template = await prisma.template.findFirst({
    where: { id, userId: user.id },
  });
  if (!template) return apiError("Not found", 404);

  const updated = await prisma.template.update({
    where: { id },
    data: {
      name: body.name ?? template.name,
      subject: body.subject ?? template.subject,
      previewText: body.previewText ?? template.previewText,
      blocks: body.blocks ? JSON.stringify(body.blocks) : template.blocks,
      html: body.html ?? template.html,
      thumbnail: body.thumbnail ?? template.thumbnail,
    },
  });

  return apiSuccess({ ...updated, blocks: JSON.parse(updated.blocks) });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getUserFromRequest(req);
  if (!user) return apiError("Unauthorized", 401);
  const { id } = await params;

  const template = await prisma.template.findFirst({
    where: { id, userId: user.id },
  });
  if (!template) return apiError("Not found", 404);

  await prisma.template.delete({ where: { id } });
  return apiSuccess({ ok: true });
}
