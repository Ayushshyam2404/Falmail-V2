import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { getUserFromRequest, apiError, apiSuccess } from "@/lib/api-helpers";

export async function GET(req: NextRequest) {
  const user = await getUserFromRequest(req);
  if (!user) return apiError("Unauthorized", 401);

  const isAdmin = user.role === "admin";
  const campaignWhere = isAdmin ? {} : { userId: user.id };
  const logWhere = isAdmin ? {} : { campaign: { userId: user.id } };

  const [
    totalCampaigns,
    totalContacts,
    sentLogs,
    failedLogs,
    openedLogs,
    recentCampaigns,
  ] = await Promise.all([
    prisma.campaign.count({ where: campaignWhere }),
    prisma.contact.count({ where: { unsubscribed: false } }),
    prisma.emailLog.count({
      where: { ...logWhere, status: { in: ["sent", "opened"] } },
    }),
    prisma.emailLog.count({
      where: { ...logWhere, status: "failed" },
    }),
    prisma.emailLog.count({
      where: { ...logWhere, status: "opened" },
    }),
    prisma.campaign.findMany({
      where: campaignWhere,
      orderBy: { updatedAt: "desc" },
      take: 5,
      include: {
        template: { select: { id: true, name: true } },
        list: { select: { id: true, name: true } },
        user: { select: { id: true, name: true, email: true } },
      },
    }),
  ]);

  const totalSent = sentLogs;
  const openRate = totalSent > 0 ? Math.round((openedLogs / totalSent) * 100) : 0;

  return apiSuccess({
    totalCampaigns,
    totalContacts,
    totalSent,
    totalFailed: failedLogs,
    openRate,
    recentCampaigns,
  });
}
