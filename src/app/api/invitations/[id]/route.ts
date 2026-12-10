import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { validateInvitationContent } from "@/lib/invitation-content";

const updateSchema = z.object({ content: z.record(z.string(), z.unknown()), title: z.string().trim().max(160).optional() });

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ message: "Authentication required." }, { status: 401 });
  const { id } = await params;
  const invitation = await prisma.invitation.findFirst({ where: { id, ownerId: user.id }, include: { content: true, templateVersion: { include: { template: { include: { category: true } }, themeConfig: true } } } });
  if (!invitation) return NextResponse.json({ message: "Invitation not found." }, { status: 404 });
  return NextResponse.json({ invitation });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ message: "Authentication required." }, { status: 401 });
  const { id } = await params;
  const parsed = updateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: "Invalid invitation content." }, { status: 400 });
  const invitation = await prisma.invitation.findFirst({ where: { id, ownerId: user.id }, include: { templateVersion: true } });
  if (!invitation) return NextResponse.json({ message: "Invitation not found." }, { status: 404 });
  const content = validateInvitationContent(parsed.data.content, invitation.templateVersion.contentSchema);
  const updated = await prisma.$transaction(async (tx) => {
    await tx.invitation.update({ where: { id }, data: { ...(parsed.data.title !== undefined ? { title: parsed.data.title } : {}) } });
    return tx.invitationContent.upsert({ where: { invitationId: id }, create: { invitationId: id, content: content as Prisma.InputJsonValue, schemaVersion: typeof invitation.templateVersion.contentSchema === "object" && invitation.templateVersion.contentSchema !== null && typeof (invitation.templateVersion.contentSchema as { version?: unknown }).version === "number" ? (invitation.templateVersion.contentSchema as { version: number }).version : 1 }, update: { content: content as Prisma.InputJsonValue } });
  });
  return NextResponse.json({ content: updated });
}
