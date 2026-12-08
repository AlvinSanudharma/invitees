import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { hashSessionToken, SESSION_COOKIE_NAME } from "@/lib/session";

export async function getCurrentUser() {
  try {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!sessionToken) return null;

    const session = await prisma.session.findUnique({
      where: { tokenHash: hashSessionToken(sessionToken) },
      select: {
        expiresAt: true,
        user: { select: { id: true, name: true, email: true, emailVerifiedAt: true, role: true, createdAt: true } },
      },
    });

    if (!session || session.expiresAt <= new Date()) return null;
    return session.user;
  } catch {
    return null;
  }
}
