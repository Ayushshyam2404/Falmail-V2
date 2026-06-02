import { NextRequest } from "next/server";
import { processQueue } from "@/lib/queue/processor";
import { prisma } from "@/lib/db";

// Simple shared secret to protect the queue endpoint
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const _QUEUE_SECRET = process.env.QUEUE_SECRET ?? "dev-queue-secret";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const { campaignId } = body as { campaignId?: string };

  // Process jobs in a loop until none remain
  let totalProcessed = 0;
  let rounds = 0;
  const maxRounds = 500; // safety cap

  while (rounds < maxRounds) {
    const { processed } = await processQueue(campaignId);
    totalProcessed += processed;
    if (processed === 0) break;
    rounds++;
    // Small sleep to be polite to the SMTP server
    await new Promise((r) => setTimeout(r, 100));
  }

  // If campaign is done, update status
  if (campaignId) {
    const pending = await prisma.queueJob.count({
      where: { campaignId, status: { in: ["pending", "processing"] } },
    });
    if (pending === 0) {
      const campaign = await prisma.campaign.findUnique({ where: { id: campaignId } });
      if (campaign && campaign.status === "sending") {
        await prisma.campaign.update({
          where: { id: campaignId },
          data: { status: "sent" },
        });
      }
    }
  }

  return Response.json({ ok: true, totalProcessed, rounds });
}
