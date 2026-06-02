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

  const campaign = await prisma.campaign.findFirst({
    where: { id, userId: user.id },
    include: {
      template: true,
      list: { include: { _count: { select: { contacts: true } } } },
    },
  });
  if (!campaign) return apiError("Not found", 404);

  return apiSuccess({
    ...campaign,
    template: campaign.template
      ? { ...campaign.template, blocks: JSON.parse(campaign.template.blocks) }
      : null,
  });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getUserFromRequest(req);
  if (!user) return apiError("Unauthorized", 401);
  const { id } = await params;

  const campaign = await prisma.campaign.findFirst({
    where: { id, userId: user.id },
  });
  if (!campaign) return apiError("Not found", 404);
  if (campaign.status === "sending") return apiError("Cannot edit a sending campaign");

  const body = await req.json();

  const updated = await prisma.campaign.update({
    where: { id },
    data: {
      name: body.name ?? campaign.name,
      subject: body.subject ?? campaign.subject,
      previewText: body.previewText ?? campaign.previewText,
      templateId: body.templateId !== undefined ? body.templateId || null : campaign.templateId,
      listId: body.listId !== undefined ? body.listId || null : campaign.listId,
      fromName: body.fromName ?? campaign.fromName,
      fromEmail: body.fromEmail ?? campaign.fromEmail,
      status: body.status ?? campaign.status,
      scheduledAt: body.scheduledAt ? new Date(body.scheduledAt) : campaign.scheduledAt,
    },
    include: {
      template: { select: { id: true, name: true } },
      list: { select: { id: true, name: true } },
    },
  });

  return apiSuccess(updated);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getUserFromRequest(req);
  if (!user) return apiError("Unauthorized", 401);
  const { id } = await params;

  const campaign = await prisma.campaign.findFirst({
    where: { id, userId: user.id },
  });
  if (!campaign) return apiError("Not found", 404);

  await prisma.campaign.delete({ where: { id } });
  return apiSuccess({ ok: true });
}
