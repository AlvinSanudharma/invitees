import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const category = new URL(request.url).searchParams.get("category");
  const templates = await prisma.template.findMany({
    where: { status: "PUBLISHED", category: { isArchived: false, ...(category ? { slug: category } : {}) } },
    orderBy: [{ category: { sortOrder: "asc" } }, { updatedAt: "desc" }],
    select: {
      id: true, name: true, slug: true, thumbnailUrl: true, previewUrl: true,
      category: { select: { id: true, name: true, slug: true } },
    },
  });
  const categories = await prisma.category.findMany({
    where: { isArchived: false }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { id: true, name: true, slug: true, description: true },
  });
  return NextResponse.json({ categories, templates });
}
