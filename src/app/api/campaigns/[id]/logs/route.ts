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

  const url = new URL(req.url);
  const page = Math.max(1, Number(url.searchParams.get("page") ?? 1));
  const perPage = 50;

  const campaign = await prisma.campaign.findFirst({
    where: { id, userId: user.id },
  });
  if (!campaign) return apiError("Not found", 404);

  const [logs, total] = await Promise.all([
    prisma.emailLog.findMany({
      where: { campaignId: id },
      orderBy: { createdAt: "desc" },
      take: perPage,
      skip: (page - 1) * perPage,
    }),
    prisma.emailLog.count({ where: { campaignId: id } }),
  ]);

  return apiSuccess({ logs, total, page, perPage });
}
