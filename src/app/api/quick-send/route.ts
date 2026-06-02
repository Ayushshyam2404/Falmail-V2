import { NextRequest } from "next/server";
import { getUserFromRequest, apiError, apiSuccess } from "@/lib/api-helpers";
import { prisma } from "@/lib/db";
import { createTransporter, makeUrlsAbsolute } from "@/lib/email/sender";
import type { Settings } from "@/types";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  const user = await getUserFromRequest(req);
  if (!user) return apiError("Unauthorized", 401);

  const body = await req.json();
  const { to, subject, html, fromName } = body as {
    to: string | string[];
    subject: string;
    html: string;
    fromName?: string;
  };

  if (!to || !subject || !html) {
    return apiError("to, subject, and html are required");
  }

  // Normalize recipients
  const recipients: string[] = Array.isArray(to)
    ? to.map((e) => e.trim()).filter(Boolean)
    : to
        .split(/[,;\n]+/)
        .map((e) => e.trim())
        .filter(Boolean);

  if (recipients.length === 0) return apiError("No valid recipients");

  // Load SMTP settings, fall back to env
  const dbSettings = await prisma.settings.findFirst();
  let settings: Settings;
  if (!dbSettings) {
    settings = {
      smtpHost: process.env.SMTP_HOST ?? "",
      smtpPort: parseInt(process.env.SMTP_PORT ?? "587"),
      smtpUser: process.env.SMTP_USER ?? "",
      smtpPass: process.env.SMTP_PASS ?? "",
      smtpFrom: process.env.SMTP_FROM ?? process.env.SMTP_USER ?? "",
      smtpFromName: fromName ?? process.env.SMTP_FROM_NAME ?? "Falmail",
      unsubscribeUrl: `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/unsubscribe`,
      batchSize: 50,
      delayMs: 100,
    };
  } else {
    settings = { ...dbSettings, ...(fromName ? { smtpFromName: fromName } : {}) };
  }

  if (!settings.smtpHost || !settings.smtpUser || !settings.smtpPass) {
    return apiError("SMTP not configured. Go to Settings first.");
  }

  const transporter = createTransporter(settings);

  let sent = 0;
  let failed = 0;
  const errors: string[] = [];

  const absoluteHtml = makeUrlsAbsolute(html);

  // Generate plain text fallback for better spam scores
  const textFallback = absoluteHtml
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, "\n")
    .replace(/\n\s*\n/g, "\n\n")
    .trim();

  const fromDomain = settings.smtpFrom.includes("@")
    ? settings.smtpFrom.split("@")[1]
    : "orangefn.com";

  for (const email of recipients) {
    try {
      const messageId = `<${crypto.randomUUID()}@${fromDomain}>`;
      const isUnsubscribeUrlValid =
        settings.unsubscribeUrl &&
        (settings.unsubscribeUrl.startsWith("http://") ||
          settings.unsubscribeUrl.startsWith("https://"));

      const headers: Record<string, string> = {
        "X-Mailer": "Falmail Quick Send",
        "Message-ID": messageId,
      };

      if (isUnsubscribeUrlValid) {
        headers["List-Unsubscribe"] = `<${settings.unsubscribeUrl}?email=${encodeURIComponent(email)}>`;
      }

      await transporter.sendMail({
        from: `"${settings.smtpFromName}" <${settings.smtpFrom}>`,
        to: email,
        subject,
        html: absoluteHtml,
        text: textFallback,
        headers,
      });
      sent++;
    } catch (err: unknown) {
      failed++;
      const message = err instanceof Error ? err.message : String(err);
      errors.push(`${email}: ${message}`);
    }
  }

  return apiSuccess({ sent, failed, errors });
}
