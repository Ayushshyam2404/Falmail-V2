import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { getUserFromRequest, apiError, apiSuccess } from "@/lib/api-helpers";
import { z } from "zod";

const schema = z.object({
  name: z.string().min(1),
  subject: z.string().optional(),
  previewText: z.string().optional(),
  templateId: z.string().optional(),
  listId: z.string().optional(),
  fromName: z.string().optional(),
  fromEmail: z.string().email().optional(),
  scheduledAt: z.string().optional(),
});

export async function GET(req: NextRequest) {
  const user = await getUserFromRequest(req);
  if (!user) return apiError("Unauthorized", 401);

  const isAdmin = user.role === "admin";
  const campaigns = await prisma.campaign.findMany({
    where: isAdmin ? {} : { userId: user.id },
    include: {
      template: { select: { id: true, name: true } },
      list: { select: { id: true, name: true } },
      user: { select: { id: true, name: true, email: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return apiSuccess(campaigns);
}

export async function POST(req: NextRequest) {
  const user = await getUserFromRequest(req);
  if (!user) return apiError("Unauthorized", 401);

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError("Invalid input");

  const {
    name,
    subject = "",
    previewText = "",
    templateId,
    listId,
    fromName = "",
    fromEmail = "",
    scheduledAt,
  } = parsed.data;

  const campaign = await prisma.campaign.create({
    data: {
      userId: user.id,
      name,
      subject,
      previewText,
      templateId: templateId || null,
      listId: listId || null,
      fromName,
      fromEmail,
      scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
    },
    include: {
      template: { select: { id: true, name: true } },
      list: { select: { id: true, name: true } },
    },
  });

  return apiSuccess(campaign, 201);
}
