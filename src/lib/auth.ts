import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";

const SESSION_COOKIE = "hub_session";
const SALT_ROUNDS = 12;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSession(userId: string): Promise<string> {
  const expiry = Date.now() + 7 * 24 * 60 * 60 * 1000; // 7 days
  const payload = `${userId}|${expiry}`;
  const hash = await bcrypt.hash(payload, 8);
  return Buffer.from(JSON.stringify({ payload, hash })).toString("base64url");
}

export async function verifySession(
  token: string
): Promise<string | null> {
  try {
    const decoded = JSON.parse(
      Buffer.from(token, "base64url").toString("utf8")
    ) as { payload: string; hash: string };
    const valid = await bcrypt.compare(decoded.payload, decoded.hash);
    if (!valid) return null;
    const [userId, expiryStr] = decoded.payload.split("|");
    if (Date.now() > Number(expiryStr)) return null;
    const user = await prisma.user.findUnique({ where: { id: userId } });
    return user ? userId : null;
  } catch {
    return null;
  }
}

export { SESSION_COOKIE };
