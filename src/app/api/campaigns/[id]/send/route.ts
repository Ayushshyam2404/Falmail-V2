import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { getUserFromRequest, apiError, apiSuccess } from "@/lib/api-helpers";
import { renderBlocksToHtml } from "@/lib/email/renderer";
import { enqueueCampaignEmails } from "@/lib/queue/processor";
import type { EmailBlock, Settings } from "@/types";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getUserFromRequest(req);
  if (!user) return apiError("Unauthorized", 401);
  const { id } = await params;

  const campaign = await prisma.campaign.findFirst({
    where: { id, userId: user.id },
    include: { template: true, list: { include: { contacts: true } } },
  });

  if (!campaign) return apiError("Campaign not found", 404);
  if (!campaign.template) return apiError("Campaign has no template");
  if (!campaign.list) return apiError("Campaign has no contact list");
  if (campaign.status === "sending" || campaign.status === "sent") {
    return apiError("Campaign already sent or sending");
  }

  const dbSettings = await prisma.settings.findUnique({
    where: { userId: user.id },
  });

  // Fall back to environment variables if no DB settings
  const smtpUser = dbSettings?.smtpUser || process.env.SMTP_USER || "";
  const smtpPass = dbSettings?.smtpPass || process.env.SMTP_PASS || "";

  if (!smtpUser || !smtpPass) {
    return apiError("SMTP not configured. Please set up SMTP in Settings.");
  }

  const settings: Settings = {
    smtpHost: dbSettings?.smtpHost || process.env.SMTP_HOST || "smtp.ionos.com",
    smtpPort: dbSettings?.smtpPort || Number(process.env.SMTP_PORT || 587),
    smtpUser,
    smtpPass,
    smtpFrom: dbSettings?.smtpFrom || process.env.SMTP_FROM || smtpUser,
    smtpFromName: dbSettings?.smtpFromName || process.env.SMTP_FROM_NAME || "",
    batchSize: dbSettings?.batchSize ?? 50,
    delayMs: dbSettings?.delayMs ?? 1000,
    unsubscribeUrl: dbSettings?.unsubscribeUrl ?? "",
  };

  const activeContacts = campaign.list.contacts.filter(
    (c) => !c.unsubscribed && !c.bounced
  );

  if (activeContacts.length === 0) {
    return apiError("No active contacts in this list");
  }

  const blocks = JSON.parse(campaign.template.blocks) as EmailBlock[];
  const html = campaign.template.html || renderBlocksToHtml(blocks, campaign.subject);

  const smtpSettings: Settings = {
    ...settings,
    smtpFrom: campaign.fromEmail || settings.smtpFrom,
    smtpFromName: campaign.fromName || settings.smtpFromName,
  };

  await prisma.campaign.update({
    where: { id },
    data: {
      status: "sending",
      totalRecipients: activeContacts.length,
      sentAt: new Date(),
    },
  });

  await enqueueCampaignEmails({
    campaignId: id,
    settings: smtpSettings,
    subject: campaign.subject,
    html,
    contacts: activeContacts.map((c) => ({ id: c.id, email: c.email })),
    delayMs: settings.delayMs,
  });

  // Trigger queue processing asynchronously
  const origin = req.nextUrl.origin;
  fetch(`${origin}/api/queue/process`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ campaignId: id }),
  }).catch(() => {});

  return apiSuccess({
    ok: true,
    queued: activeContacts.length,
    message: `Queued ${activeContacts.length} emails for sending.`,
  });
}
