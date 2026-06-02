import { NextRequest } from "next/server";
import { verifySmtp } from "@/lib/email/sender";
import { getUserFromRequest, apiError, apiSuccess } from "@/lib/api-helpers";
import { prisma } from "@/lib/db";
import type { Settings } from "@/types";

export async function POST(req: NextRequest) {
  const user = await getUserFromRequest(req);
  if (!user) return apiError("Unauthorized", 401);

  const settings = await prisma.settings.findUnique({ where: { userId: user.id } });
  if (!settings) return apiError("No SMTP settings configured");

  const smtpSettings: Settings = {
    smtpHost: settings.smtpHost,
    smtpPort: settings.smtpPort,
    smtpUser: settings.smtpUser,
    smtpPass: settings.smtpPass,
    smtpFrom: settings.smtpFrom,
    smtpFromName: settings.smtpFromName,
    batchSize: settings.batchSize,
    delayMs: settings.delayMs,
    unsubscribeUrl: settings.unsubscribeUrl,
  };

  const ok = await verifySmtp(smtpSettings);
  if (ok) {
    return apiSuccess({ ok: true, message: "SMTP connection successful!" });
  } else {
    return apiError("SMTP connection failed. Check your credentials and try again.");
  }
}
