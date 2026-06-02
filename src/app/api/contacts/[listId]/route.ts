import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { getUserFromRequest, apiError, apiSuccess } from "@/lib/api-helpers";
import { z } from "zod";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ listId: string }> }
) {
  const user = await getUserFromRequest(req);
  if (!user) return apiError("Unauthorized", 401);
  const { listId } = await params;

  const url = new URL(req.url);
  const page = Math.max(1, Number(url.searchParams.get("page") ?? 1));
  const perPage = 100;

  const [contacts, total] = await Promise.all([
    prisma.contact.findMany({
      where: { listId },
      orderBy: { createdAt: "desc" },
      take: perPage,
      skip: (page - 1) * perPage,
    }),
    prisma.contact.count({ where: { listId } }),
  ]);

  return apiSuccess({
    contacts: contacts.map((c) => ({ ...c, tags: JSON.parse(c.tags) })),
    total,
    page,
    perPage,
  });
}

const contactSchema = z.object({
  email: z.string().email(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  company: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ listId: string }> }
) {
  const user = await getUserFromRequest(req);
  if (!user) return apiError("Unauthorized", 401);
  const { listId } = await params;

  const body = await req.json();
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) return apiError("Invalid input");

  const { email, firstName = "", lastName = "", company = "", tags = [] } = parsed.data;

  const contact = await prisma.contact.upsert({
    where: { email_listId: { email, listId } },
    update: { firstName, lastName, company, tags: JSON.stringify(tags) },
    create: { email, firstName, lastName, company, tags: JSON.stringify(tags), listId },
  });

  return apiSuccess({ ...contact, tags: JSON.parse(contact.tags) }, 201);
}
