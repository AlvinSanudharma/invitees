import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireContentAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { imageValueSchema } from "@/lib/media";

const jsonSchema = z.record(z.string(), z.unknown());
const updateSchema = z.object({ categoryId: z.string().min(1).optional(), name: z.string().trim().min(1).max(120).optional(), slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(), thumbnailUrl: imageValueSchema, previewUrl: imageValueSchema, status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(), contentSchema: jsonSchema.optional(), previewContent: jsonSchema.optional(), themeConfig: jsonSchema.optional() }).strict();

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireContentAdmin();
  if (auth.response) return auth.response;
  const { id } = await params;
  const template = await prisma.template.findUnique({ where: { id }, include: { category: true, versions: { orderBy: { version: "desc" }, include: { themeConfig: true } } } });
  if (!template) return NextResponse.json({ message: "Template not found." }, { status: 404 });
  return NextResponse.json({ template });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireContentAdmin();
  if (auth.response) return auth.response;
  const { id } = await params;
  const parsed = updateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: "Invalid template data." }, { status: 400 });
  const { contentSchema, previewContent, themeConfig, ...data } = parsed.data;
  try {
    const template = await prisma.$transaction(async (tx) => {
      const updated = await tx.template.update({ where: { id }, data });
      if (contentSchema || previewContent || themeConfig) {
        const latest = await tx.templateVersion.findFirst({ where: { templateId: id }, orderBy: { version: "desc" }, include: { themeConfig: true } });
        const version = await tx.templateVersion.create({ data: { templateId: id, version: (latest?.version ?? 0) + 1, contentSchema: (contentSchema ?? latest?.contentSchema ?? {}) as Prisma.InputJsonValue, previewContent: (previewContent ?? latest?.previewContent ?? undefined) as Prisma.InputJsonValue | undefined, themeConfig: { create: { config: (themeConfig ?? latest?.themeConfig?.config ?? {}) as Prisma.InputJsonValue } } } });
        await tx.auditLog.create({ data: { actorId: auth.user.id, action: "template.version_created", targetType: "Template", targetId: id, result: { versionId: version.id } } });
      }
      await tx.auditLog.create({ data: { actorId: auth.user.id, action: "template.updated", targetType: "Template", targetId: id, result: data } });
      return updated;
    });
    revalidatePath("/dashboard");
    revalidatePath(`/dashboard/templates/${template.slug}`);
    return NextResponse.json({ template });
  } catch { return NextResponse.json({ message: "Template not found or slug already exists." }, { status: 409 }); }
}
