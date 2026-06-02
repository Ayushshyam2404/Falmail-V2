import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { getUserFromRequest, apiError, apiSuccess } from "@/lib/api-helpers";
import { z } from "zod";

const schema = z.object({
  name: z.string().min(1),
  subject: z.string().optional(),
  previewText: z.string().optional(),
  blocks: z.array(z.any()).optional(),
  html: z.string().optional(),
});

export async function GET(req: NextRequest) {
  const user = await getUserFromRequest(req);
  if (!user) return apiError("Unauthorized", 401);

  const templates = await prisma.template.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
  });

  return apiSuccess(
    templates.map((t) => ({
      ...t,
      blocks: JSON.parse(t.blocks),
    }))
  );
}

export async function POST(req: NextRequest) {
  const user = await getUserFromRequest(req);
  if (!user) return apiError("Unauthorized", 401);

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError("Invalid input");

  const { name, subject = "", previewText = "", blocks = [], html = "" } = parsed.data;

  const template = await prisma.template.create({
    data: {
      userId: user.id,
      name,
      subject,
      previewText,
      blocks: JSON.stringify(blocks),
      html,
    },
  });

  return apiSuccess({ ...template, blocks }, 201);
}
