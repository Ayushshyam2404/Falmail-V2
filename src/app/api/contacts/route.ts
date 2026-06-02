import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { getUserFromRequest, apiError, apiSuccess } from "@/lib/api-helpers";
import { z } from "zod";

export async function GET(req: NextRequest) {
  const user = await getUserFromRequest(req);
  if (!user) return apiError("Unauthorized", 401);

  const lists = await prisma.contactList.findMany({
    include: { _count: { select: { contacts: true } } },
    orderBy: { createdAt: "desc" },
  });

  return apiSuccess(lists);
}

const createListSchema = z.object({ name: z.string().min(1) });

export async function POST(req: NextRequest) {
  const user = await getUserFromRequest(req);
  if (!user) return apiError("Unauthorized", 401);

  const body = await req.json();
  const parsed = createListSchema.safeParse(body);
  if (!parsed.success) return apiError("Invalid input");

  const list = await prisma.contactList.create({
    data: { name: parsed.data.name },
    include: { _count: { select: { contacts: true } } },
  });

  return apiSuccess(list, 201);
}
