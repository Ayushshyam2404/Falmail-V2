import nodemailer from "nodemailer";
import type { Settings } from "@/types";

export function createTransporter(settings: Settings) {
  return nodemailer.createTransport({
    host: settings.smtpHost,
    port: settings.smtpPort,
    secure: settings.smtpPort === 465,
    auth: {
      user: settings.smtpUser,
      pass: settings.smtpPass,
    },
    tls: {
      rejectUnauthorized: true,
    },
  });
}

export function makeUrlsAbsolute(html: string): string {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  return html
    .replace(/(src|href)=["']\/uploads\//g, (match, p1) => `${p1}="${appUrl}/uploads/`)
    .replace(/(src|href)=["']\/api\/assets\//g, (match, p1) => `${p1}="${appUrl}/api/assets/`);
}

export async function sendEmail({
  settings,
  to,
  subject,
  html,
  trackingId,
  messageId,
}: {
  settings: Settings;
  to: string;
  subject: string;
  html: string;
  trackingId: string;
  messageId?: string;
}) {
  const transporter = createTransporter(settings);

  const absoluteHtml = makeUrlsAbsolute(html);
  const htmlWithTracking = injectTrackingPixel(absoluteHtml, trackingId);
  const htmlWithUnsubscribe = injectUnsubscribeLink(
    htmlWithTracking,
    settings.unsubscribeUrl,
    to
  );

  const textFallback = htmlWithUnsubscribe
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, "\n")
    .replace(/\n\s*\n/g, "\n\n")
    .trim();

  const fromDomain = settings.smtpFrom.includes("@")
    ? settings.smtpFrom.split("@")[1]
    : "orangefn.com";
  const finalMessageId = messageId || `<${trackingId}@${fromDomain}>`;

  const headers: Record<string, string> = {
    "X-Mailer": "Falmail Mailer",
    "Message-ID": finalMessageId,
  };

  const isUnsubscribeUrlValid =
    settings.unsubscribeUrl &&
    (settings.unsubscribeUrl.startsWith("http://") ||
      settings.unsubscribeUrl.startsWith("https://"));

  if (isUnsubscribeUrlValid) {
    headers["List-Unsubscribe"] = `<${settings.unsubscribeUrl}?email=${encodeURIComponent(to)}>`;
    headers["List-Unsubscribe-Post"] = "List-Unsubscribe=One-Click";
  }

  const info = await transporter.sendMail({
    from: `"${settings.smtpFromName}" <${settings.smtpFrom}>`,
    to,
    subject,
    html: htmlWithUnsubscribe,
    text: textFallback,
    headers,
  });

  return info;
}

function injectTrackingPixel(html: string, trackingId: string): string {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const pixel = `<img src="${appUrl}/api/tracking/${trackingId}/open" width="1" height="1" style="display:none;" alt="" />`;
  if (html.includes("</body>")) {
    return html.replace("</body>", `${pixel}</body>`);
  }
  return html + pixel;
}

function injectUnsubscribeLink(
  html: string,
  unsubscribeUrl: string,
  email: string
): string {
  if (!unsubscribeUrl) return html;
  const url = `${unsubscribeUrl}?email=${encodeURIComponent(email)}`;
  const link = `
    <div style="text-align:center;padding:16px;font-size:12px;color:#888;">
      <a href="${url}" style="color:#888;">Unsubscribe</a>
    </div>`;
  if (html.includes("</body>")) {
    return html.replace("</body>", `${link}</body>`);
  }
  return html + link;
}

export async function verifySmtp(settings: Settings): Promise<boolean> {
  try {
    const transporter = createTransporter(settings);
    await transporter.verify();
    return true;
  } catch {
    return false;
  }
}
