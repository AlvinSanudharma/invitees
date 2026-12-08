import { NextResponse } from "next/server";
import { z } from "zod";
import { requireContentAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

const updateSchema = z.object({ name: z.string().trim().min(1).max(80).optional(), slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(), description: z.string().trim().max(240).nullable().optional(), sortOrder: z.number().int().min(0).optional(), isArchived: z.boolean().optional() }).strict();

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireContentAdmin();
  if (auth.response) return auth.response;
  const { id } = await params;
  const parsed = updateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: "Invalid category data." }, { status: 400 });
  try {
    const category = await prisma.category.update({ where: { id }, data: parsed.data });
    await prisma.auditLog.create({ data: { actorId: auth.user.id, action: "category.updated", targetType: "Category", targetId: id, result: parsed.data } });
    return NextResponse.json({ category });
  } catch { return NextResponse.json({ message: "Category not found or slug already exists." }, { status: 409 }); }
}
