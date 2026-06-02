import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { getUserFromRequest, apiError, apiSuccess } from "@/lib/api-helpers";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ listId: string }> }
) {
  const user = await getUserFromRequest(req);
  if (!user) return apiError("Unauthorized", 401);
  const { listId } = await params;

  const body = await req.json();
  const { csv } = body as { csv: string };

  if (!csv) return apiError("No CSV data provided");

  const lines = csv.split("\n").map((l: string) => l.trim()).filter(Boolean);
  const headers = lines[0].toLowerCase().split(",").map((h: string) => h.trim().replace(/"/g, ""));

  const emailIdx = headers.indexOf("email");
  if (emailIdx === -1) return apiError("CSV must have an 'email' column");

  const firstIdx = headers.indexOf("firstname") !== -1 ? headers.indexOf("firstname") : headers.indexOf("first_name");
  const lastIdx = headers.indexOf("lastname") !== -1 ? headers.indexOf("lastname") : headers.indexOf("last_name");
  const companyIdx = headers.indexOf("company");

  let imported = 0;
  let skipped = 0;

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(",").map((c: string) => c.trim().replace(/"/g, ""));
    const email = cols[emailIdx]?.toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      skipped++;
      continue;
    }

    try {
      await prisma.contact.upsert({
        where: { email_listId: { email, listId } },
        update: {},
        create: {
          email,
          firstName: firstIdx !== -1 ? cols[firstIdx] ?? "" : "",
          lastName: lastIdx !== -1 ? cols[lastIdx] ?? "" : "",
          company: companyIdx !== -1 ? cols[companyIdx] ?? "" : "",
          tags: "[]",
          listId,
        },
      });
      imported++;
    } catch {
      skipped++;
    }
  }

  return apiSuccess({ imported, skipped });
}
