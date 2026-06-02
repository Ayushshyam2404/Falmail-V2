import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ trackingId: string }> }
) {
  const { trackingId } = await params;

  const updateResult = await prisma.emailLog.updateMany({
    where: { trackingId, openedAt: null },
    data: { openedAt: new Date(), status: "opened" },
  });

  // Only increment campaign.openCount if this is a unique open (i.e., updated 1 row)
  if (updateResult.count > 0) {
    const log = await prisma.emailLog.findUnique({ where: { trackingId } });
    if (log) {
      await prisma.campaign.update({
        where: { id: log.campaignId },
        data: { openCount: { increment: 1 } },
      }).catch(() => {});
    }
  }

  // Return a 1x1 transparent GIF
  const gif = Buffer.from(
    "R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
    "base64"
  );

  return new NextResponse(gif, {
    headers: {
      "Content-Type": "image/gif",
      "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
      Pragma: "no-cache",
    },
  });
}
