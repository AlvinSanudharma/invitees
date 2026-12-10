import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { initialInvitationContent } from "@/lib/invitation-content";
import { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

export default async function NewInvitationPage({ searchParams }: { searchParams: Promise<{ template?: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");
  const { template } = await searchParams;
  if (!template) redirect("/dashboard");
  const selected = await prisma.template.findFirst({ where: { id: template, status: "PUBLISHED", category: { isArchived: false } }, include: { versions: { orderBy: { version: "desc" }, take: 1 } } });
  const version = selected?.versions[0];
  if (!selected || !version) redirect("/dashboard");
  const existing = await prisma.invitation.findFirst({ where: { ownerId: user.id, status: "DRAFT", templateVersion: { templateId: selected.id } }, orderBy: { updatedAt: "desc" }, select: { id: true } });
  if (existing) redirect(`/dashboard/invitations/${existing.id}/edit`);
  const invitation = await prisma.invitation.create({ data: { ownerId: user.id, templateVersionId: version.id, title: selected.name, content: { create: { content: initialInvitationContent(version.contentSchema) as Prisma.InputJsonValue, schemaVersion: typeof version.contentSchema === "object" && version.contentSchema !== null && typeof (version.contentSchema as { version?: unknown }).version === "number" ? (version.contentSchema as { version: number }).version : 1 } } }, select: { id: true } });
  redirect(`/dashboard/invitations/${invitation.id}/edit`);
}
