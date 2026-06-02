import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { getUserFromRequest, apiError, apiSuccess } from "@/lib/api-helpers";
import { z } from "zod";

export async function GET(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req);
    if (!user) return apiError("Unauthorized", 401);

    const settings = await prisma.settings.findUnique({ where: { userId: user.id } });
    if (!settings) {
      return apiSuccess({
        smtpHost: process.env.SMTP_HOST ?? "smtp.ionos.com",
        smtpPort: Number(process.env.SMTP_PORT ?? 587),
        smtpUser: process.env.SMTP_USER ?? "",
        smtpPass: process.env.SMTP_PASS ? "••••••••" : "",
        smtpFrom: process.env.SMTP_FROM ?? "",
        smtpFromName: process.env.SMTP_FROM_NAME ?? "",
        batchSize: 50,
        delayMs: 1000,
        unsubscribeUrl: "",
      });
    }
    // Never return smtp password to frontend
    return apiSuccess({ ...settings, smtpPass: settings.smtpPass ? "••••••••" : "" });
  } catch (error) {
    console.error("Error in GET /api/settings:", error);
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return apiError(message, 500);
  }
}

const settingsSchema = z.object({
  smtpHost: z.string().optional(),
  smtpPort: z.number().optional(),
  smtpUser: z.string().optional(),
  smtpPass: z.string().optional(),
  smtpFrom: z.string().optional(),
  smtpFromName: z.string().optional(),
  batchSize: z.number().min(1).max(500).optional(),
  delayMs: z.number().min(0).optional(),
  unsubscribeUrl: z.string().optional(),
});

export async function PUT(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req);
    if (!user) return apiError("Unauthorized", 401);

    let body;
    try {
      body = await req.json();
    } catch {
      return apiError("Invalid JSON input", 400);
    }

    const parsed = settingsSchema.safeParse(body);
    if (!parsed.success) return apiError("Invalid input");

    const data = parsed.data;

    const existing = await prisma.settings.findUnique({ where: { userId: user.id } });

    // Only update password if it's not the masked value; fall back to env var
    const smtpPass =
      data.smtpPass && data.smtpPass !== "••••••••"
        ? data.smtpPass
        : existing?.smtpPass ?? process.env.SMTP_PASS ?? "";

    const settings = await prisma.settings.upsert({
      where: { userId: user.id },
      update: {
        smtpHost: data.smtpHost ?? existing?.smtpHost,
        smtpPort: data.smtpPort ?? existing?.smtpPort,
        smtpUser: data.smtpUser ?? existing?.smtpUser,
        smtpPass,
        smtpFrom: data.smtpFrom ?? existing?.smtpFrom,
        smtpFromName: data.smtpFromName ?? existing?.smtpFromName,
        batchSize: data.batchSize ?? existing?.batchSize,
        delayMs: data.delayMs ?? existing?.delayMs,
        unsubscribeUrl: data.unsubscribeUrl ?? existing?.unsubscribeUrl,
      },
      create: {
        userId: user.id,
        smtpHost: data.smtpHost ?? process.env.SMTP_HOST ?? "smtp.ionos.com",
        smtpPort: data.smtpPort ?? Number(process.env.SMTP_PORT ?? 587),
        smtpUser: data.smtpUser ?? process.env.SMTP_USER ?? "",
        smtpPass,
        smtpFrom: data.smtpFrom ?? process.env.SMTP_FROM ?? "",
        smtpFromName: data.smtpFromName ?? process.env.SMTP_FROM_NAME ?? "",
        batchSize: data.batchSize ?? 50,
        delayMs: data.delayMs ?? 1000,
        unsubscribeUrl: data.unsubscribeUrl ?? "",
      },
    });

    return apiSuccess({ ...settings, smtpPass: "••••••••" });
  } catch (error) {
    console.error("Error in PUT /api/settings:", error);
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return apiError(message, 500);
  }
}
