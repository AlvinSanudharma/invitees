import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";
import { validateInvitationContent } from "@/lib/invitation-content";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MIME_EXTENSIONS: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" };

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ message: "Authentication required." }, { status: 401 });
  const { id } = await params;
  const invitation = await prisma.invitation.findFirst({ where: { id, ownerId: user.id }, include: { content: true, templateVersion: true } });
  if (!invitation) return NextResponse.json({ message: "Invitation not found." }, { status: 404 });

  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) return NextResponse.json({ message: "Hero image is required." }, { status: 400 });
  if (!MIME_EXTENSIONS[file.type]) return NextResponse.json({ message: "Only JPG, PNG, WebP, or GIF images are allowed." }, { status: 400 });
  if (file.size > MAX_FILE_SIZE) return NextResponse.json({ message: "Hero image must be 5 MB or smaller." }, { status: 400 });

  const path = `inline:${id}/hero-${Date.now()}.${MIME_EXTENSIONS[file.type]}`;
  const bytes = Buffer.from(await file.arrayBuffer());
  const publicUrl = `data:${file.type};base64,${bytes.toString("base64")}`;
  const storedContent = invitation.content?.content && typeof invitation.content.content === "object" ? invitation.content.content : {};
  const content = validateInvitationContent({ ...(storedContent as Record<string, unknown>), "hero.image": publicUrl }, invitation.templateVersion.contentSchema);
  const saved = await prisma.$transaction(async (tx) => {
    await tx.invitationAsset.create({ data: { invitationId: id, storagePath: path, publicUrl, mimeType: file.type, sizeBytes: file.size, metadata: { role: "hero", storage: "database-base64" } as Prisma.InputJsonValue } });
    return tx.invitationContent.upsert({ where: { invitationId: id }, create: { invitationId: id, content: content as Prisma.InputJsonValue, schemaVersion: 1 }, update: { content: content as Prisma.InputJsonValue } });
  });
  return NextResponse.json({ content: saved.content, imageUrl: publicUrl });
}
