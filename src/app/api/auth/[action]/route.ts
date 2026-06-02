import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { hashPassword, verifyPassword, createSession, SESSION_COOKIE } from "@/lib/auth";
import { z } from "zod";

const registerSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const { pathname } = new URL(req.url);

    if (pathname.endsWith("/register")) {
      const body = await req.json();
      const parsed = registerSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Invalid input" }, { status: 400 });
      }
      const { name, email, password } = parsed.data;
      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) {
        return NextResponse.json({ error: "Email already registered" }, { status: 409 });
      }
      
      const totalUsers = await prisma.user.count();
      const role = totalUsers === 0 ? "admin" : "user";
      
      const passwordHash = await hashPassword(password);
      const user = await prisma.user.create({
        data: { name, email, passwordHash, role },
      });
      const token = await createSession(user.id);
      const res = NextResponse.json({ id: user.id, name: user.name, email: user.email, role: user.role });
      res.cookies.set(SESSION_COOKIE, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60,
        path: "/",
      });
      return res;
    }

    if (pathname.endsWith("/login")) {
      const body = await req.json();
      const parsed = loginSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Invalid input" }, { status: 400 });
      }
      const { email, password } = parsed.data;
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) {
        return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
      }
      const valid = await verifyPassword(password, user.passwordHash);
      if (!valid) {
        return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
      }
      
      // Auto-promote the only user in the system to admin so they don't get locked out
      if (user.role === "user") {
        const totalUsers = await prisma.user.count();
        if (totalUsers === 1) {
          await prisma.user.update({
            where: { id: user.id },
            data: { role: "admin" },
          });
          user.role = "admin";
        }
      }
      
      const token = await createSession(user.id);
      const res = NextResponse.json({ id: user.id, name: user.name, email: user.email, role: user.role });
      res.cookies.set(SESSION_COOKIE, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60,
        path: "/",
      });
      return res;
    }

    return NextResponse.json({ error: "Not found" }, { status: 404 });
  } catch (error) {
    console.error("AUTH ERROR IN POST /api/auth/[action]:", error);
    const message = error instanceof Error ? error.message : "Internal Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
