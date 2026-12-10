import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireContentAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { slugify, uniqueSlug } from "@/lib/slug";
import { imageValueSchema } from "@/lib/media";
import { DEFAULT_CONTENT_SCHEMA, DEFAULT_THEME_CONFIG } from "@/lib/template-schema";

const jsonSchema = z.record(z.string(), z.unknown());
const templateSchema = z.object({ categoryId: z.string().min(1), name: z.string().trim().min(1).max(120), slug: z.string().optional(), thumbnailUrl: imageValueSchema, previewUrl: imageValueSchema, status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(), contentSchema: jsonSchema.default(DEFAULT_CONTENT_SCHEMA), previewContent: jsonSchema.optional(), themeConfig: jsonSchema.default(DEFAULT_THEME_CONFIG) });

export async function GET() {
  const auth = await requireContentAdmin();
  if (auth.response) return auth.response;
  return NextResponse.json({ templates: await prisma.template.findMany({ orderBy: { updatedAt: "desc" }, include: { category: true, versions: { orderBy: { version: "desc" }, take: 1, include: { themeConfig: true } } } }) });
}

export async function POST(request: Request) {
  const auth = await requireContentAdmin();
  if (auth.response) return auth.response;
  const parsed = templateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: "Invalid template data." }, { status: 400 });
  const { contentSchema, previewContent, themeConfig, ...rest } = parsed.data;
  const { name } = rest;
  const slug = await uniqueSlug(slugify(name, "template"), async (candidate) => Boolean(await prisma.template.findUnique({ where: { slug: candidate }, select: { id: true } })));
  const data = { ...rest, name, slug };
  try {
    const template = await prisma.$transaction(async (tx) => {
      const created = await tx.template.create({ data: { ...data, status: data.status ?? "DRAFT" } });
      const version = await tx.templateVersion.create({ data: { templateId: created.id, version: 1, contentSchema: contentSchema as Prisma.InputJsonValue, previewContent: previewContent as Prisma.InputJsonValue | undefined, themeConfig: { create: { config: themeConfig as Prisma.InputJsonValue } } }, include: { themeConfig: true } });
      await tx.auditLog.create({ data: { actorId: auth.user.id, action: "template.created", targetType: "Template", targetId: created.id, result: { versionId: version.id } } });
      return { ...created, version };
    });
    revalidatePath("/dashboard");
    revalidatePath(`/dashboard/templates/${template.slug}`);
    return NextResponse.json({ template }, { status: 201 });
  } catch { return NextResponse.json({ message: "Template could not be created. Check the category and slug." }, { status: 409 }); }
}
