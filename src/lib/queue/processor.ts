import { prisma } from "@/lib/db";
import { sendEmail } from "@/lib/email/sender";
import type { Settings } from "@/types";

const MAX_CONCURRENT = 3;

export async function processQueue(campaignId?: string) {
  const where = campaignId
    ? { status: "pending", campaignId }
    : { status: "pending" };

  const jobs = await prisma.queueJob.findMany({
    where: {
      ...where,
      processAt: { lte: new Date() },
      attempts: { lt: 3 },
    },
    orderBy: { createdAt: "asc" },
    take: MAX_CONCURRENT,
  });

  if (jobs.length === 0) return { processed: 0, failed: 0 };

  let processed = 0;
  let failed = 0;

  for (const job of jobs) {
    await prisma.queueJob.update({
      where: { id: job.id },
      data: { status: "processing", attempts: job.attempts + 1 },
    });

    try {
      const payload = JSON.parse(job.payload) as {
        settings: Settings;
        to: string;
        subject: string;
        html: string;
        trackingId: string;
        logId: string;
      };

      await sendEmail(payload);

      await prisma.$transaction([
        prisma.queueJob.update({
          where: { id: job.id },
          data: { status: "done" },
        }),
        prisma.emailLog.update({
          where: { id: payload.logId },
          data: { status: "sent", sentAt: new Date() },
        }),
        prisma.campaign.update({
          where: { id: job.campaignId },
          data: { sentCount: { increment: 1 } },
        }),
      ]);

      processed++;
    } catch (error) {
      const err = error instanceof Error ? error.message : String(error);
      const nextAttempt = job.attempts + 1;
      const shouldRetry = nextAttempt < job.maxAttempts;
      const retryDelay = shouldRetry ? nextAttempt * 60_000 : 0;

      await prisma.queueJob.update({
        where: { id: job.id },
        data: {
          status: shouldRetry ? "pending" : "failed",
          error: err,
          processAt: shouldRetry
            ? new Date(Date.now() + retryDelay)
            : new Date(),
        },
      });

      if (!shouldRetry) {
        const payload = JSON.parse(job.payload) as { logId: string };
        await prisma.$transaction([
          prisma.emailLog.update({
            where: { id: payload.logId },
            data: { status: "failed", failedAt: new Date(), error: err },
          }),
          prisma.campaign.update({
            where: { id: job.campaignId },
            data: { failedCount: { increment: 1 } },
          }),
        ]);
        failed++;
      }
    }
  }

  return { processed, failed };
}

export async function enqueueCampaignEmails({
  campaignId,
  settings,
  subject,
  html,
  contacts,
  delayMs,
}: {
  campaignId: string;
  settings: Settings;
  subject: string;
  html: string;
  contacts: Array<{ id: string; email: string }>;
  delayMs: number;
}) {
  const now = Date.now();

  for (let i = 0; i < contacts.length; i++) {
    const contact = contacts[i];

    const log = await prisma.emailLog.create({
      data: {
        campaignId,
        contactId: contact.id,
        email: contact.email,
        status: "pending",
      },
    });

    await prisma.queueJob.create({
      data: {
        campaignId,
        payload: JSON.stringify({
          settings,
          to: contact.email,
          subject,
          html,
          trackingId: log.trackingId,
          logId: log.id,
        }),
        processAt: new Date(now + i * delayMs),
      },
    });
  }
}
