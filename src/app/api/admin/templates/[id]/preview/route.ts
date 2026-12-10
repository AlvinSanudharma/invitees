import { NextResponse } from "next/server";
import { requireContentAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireContentAdmin();
  if (auth.response) return auth.response;
  const { id } = await params;
  const template = await prisma.template.findUnique({ where: { id }, include: { category: true, versions: { orderBy: { version: "desc" }, take: 1, include: { themeConfig: true } } } });
  if (!template) return NextResponse.json({ message: "Template not found." }, { status: 404 });
  return NextResponse.json({ template });
}
