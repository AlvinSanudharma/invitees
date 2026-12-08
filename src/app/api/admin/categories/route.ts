import { NextResponse } from "next/server";
import { z } from "zod";
import { requireContentAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { slugify, uniqueSlug } from "@/lib/slug";

const categorySchema = z.object({ name: z.string().trim().min(1).max(80), slug: z.string().optional(), description: z.string().trim().max(240).optional(), sortOrder: z.number().int().min(0).optional() });

export async function GET() {
  const auth = await requireContentAdmin();
  if (auth.response) return auth.response;
  return NextResponse.json({ categories: await prisma.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], include: { _count: { select: { templates: true } } } }) });
}

export async function POST(request: Request) {
  const auth = await requireContentAdmin();
  if (auth.response) return auth.response;
  const parsed = categorySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: "Invalid category data." }, { status: 400 });
  const { name, description, sortOrder } = parsed.data;
  const slug = await uniqueSlug(slugify(name, "kategori"), async (candidate) => Boolean(await prisma.category.findUnique({ where: { slug: candidate }, select: { id: true } })));
  const category = await prisma.category.create({ data: { name, slug, description, sortOrder } });
  await prisma.auditLog.create({ data: { actorId: auth.user.id, action: "category.created", targetType: "Category", targetId: category.id, result: { name: category.name } } });
  return NextResponse.json({ category }, { status: 201 });
}
