import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { getUserFromRequest, apiError, apiSuccess } from "@/lib/api-helpers";
import { hashPassword } from "@/lib/auth";
import { z } from "zod";

const createUserSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(["admin", "user"]),
});

const updateUserSchema = z.object({
  id: z.string().min(1),
  role: z.enum(["admin", "user"]),
});

export async function GET(req: NextRequest) {
  try {
    const currentUser = await getUserFromRequest(req);
    if (!currentUser || currentUser.role !== "admin") {
      return apiError("Unauthorized", 401);
    }

    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return apiSuccess(users);
  } catch (error) {
    console.error("Error in GET /api/settings/users:", error);
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return apiError(message, 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    const currentUser = await getUserFromRequest(req);
    if (!currentUser || currentUser.role !== "admin") {
      return apiError("Unauthorized", 401);
    }

    let body;
    try {
      body = await req.json();
    } catch {
      return apiError("Invalid JSON input", 400);
    }

    const parsed = createUserSchema.safeParse(body);
    if (!parsed.success) {
      return apiError("Invalid input: password must be at least 8 characters");
    }

    const { name, email, password, role } = parsed.data;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return apiError("Email already registered", 409);
    }

    const passwordHash = await hashPassword(password);
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    return apiSuccess(user, 201);
  } catch (error) {
    console.error("Error in POST /api/settings/users:", error);
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return apiError(message, 500);
  }
}

export async function PUT(req: NextRequest) {
  try {
    const currentUser = await getUserFromRequest(req);
    if (!currentUser || currentUser.role !== "admin") {
      return apiError("Unauthorized", 401);
    }

    let body;
    try {
      body = await req.json();
    } catch {
      return apiError("Invalid JSON input", 400);
    }

    const parsed = updateUserSchema.safeParse(body);
    if (!parsed.success) return apiError("Invalid input");

    const { id, role } = parsed.data;

    if (id === currentUser.id) {
      return apiError("Cannot change your own role", 400);
    }

    const user = await prisma.user.update({
      where: { id },
      data: { role },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    return apiSuccess(user);
  } catch (error) {
    console.error("Error in PUT /api/settings/users:", error);
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return apiError(message, 500);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const currentUser = await getUserFromRequest(req);
    if (!currentUser || currentUser.role !== "admin") {
      return apiError("Unauthorized", 401);
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return apiError("User ID is required");

    if (id === currentUser.id) {
      return apiError("Cannot delete yourself", 400);
    }

    await prisma.user.delete({ where: { id } });

    return apiSuccess({ deleted: true });
  } catch (error) {
    console.error("Error in DELETE /api/settings/users:", error);
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return apiError(message, 500);
  }
}
