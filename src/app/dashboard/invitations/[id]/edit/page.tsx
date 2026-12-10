import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { initialInvitationContent, schemaFields } from "@/lib/invitation-content";
import { InvitationEditor } from "@/components/invitation-editor";

export const dynamic = "force-dynamic";

export default async function EditInvitationPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");
  const { id } = await params;
  const invitation = await prisma.invitation.findFirst({ where: { id, ownerId: user.id }, include: { content: true, templateVersion: { include: { template: true, themeConfig: true } } } });
  if (!invitation) notFound();
  const fields = schemaFields(invitation.templateVersion.contentSchema);
  const stored = invitation.content?.content && typeof invitation.content.content === "object" ? invitation.content.content as Record<string, unknown> : {};
  const content = { ...initialInvitationContent(invitation.templateVersion.contentSchema), ...stored };
  return <InvitationEditor invitationId={invitation.id} templateName={invitation.templateVersion.template.name} fields={fields} initialContent={content} theme={(invitation.templateVersion.themeConfig?.config ?? {}) as Record<string, unknown>} />;
}
