import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { initialInvitationContent } from "@/lib/invitation-content";

const createSchema = z.object({ templateId: z.string().min(1) });

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ message: "Authentication required." }, { status: 401 });
  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: "Template is required." }, { status: 400 });
  const template = await prisma.template.findFirst({ where: { id: parsed.data.templateId, status: "PUBLISHED", category: { isArchived: false } }, include: { versions: { orderBy: { version: "desc" }, take: 1 } } });
  const version = template?.versions[0];
  if (!template || !version) return NextResponse.json({ message: "Template not found." }, { status: 404 });
  const invitation = await prisma.invitation.create({ data: { ownerId: user.id, templateVersionId: version.id, title: template.name, content: { create: { content: initialInvitationContent(version.contentSchema) as Prisma.InputJsonValue, schemaVersion: typeof version.contentSchema === "object" && version.contentSchema !== null && typeof (version.contentSchema as { version?: unknown }).version === "number" ? (version.contentSchema as { version: number }).version : 1 } } }, select: { id: true } });
  return NextResponse.json({ invitation }, { status: 201 });
}
