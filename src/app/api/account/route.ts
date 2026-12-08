import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ message: "Authentication required." }, { status: 401 });
  const parsed = z.object({ name: z.string().trim().min(1).max(100) }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: "Name is required." }, { status: 400 });
  const updated = await prisma.user.update({ where: { id: user.id }, data: { name: parsed.data.name }, select: { id: true, name: true, email: true } });
  return NextResponse.json({ user: updated });
}
