import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { getUserFromRequest, apiError, apiSuccess } from "@/lib/api-helpers";

export async function GET(req: NextRequest) {
  const user = await getUserFromRequest(req);
  if (!user) return apiError("Unauthorized", 401);

  const url = new URL(req.url);
  const page = Math.max(1, Number(url.searchParams.get("page") ?? 1));
  const perPage = 50;

  const isAdmin = user.role === "admin";
  const where = isAdmin ? {} : { campaign: { userId: user.id } };

  const [logs, total] = await Promise.all([
    prisma.emailLog.findMany({
      where,
      include: {
        campaign: {
          select: {
            id: true,
            name: true,
            user: { select: { id: true, name: true, email: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: perPage,
      skip: (page - 1) * perPage,
    }),
    prisma.emailLog.count({
      where,
    }),
  ]);

  return apiSuccess({ logs, total, page, perPage });
}
