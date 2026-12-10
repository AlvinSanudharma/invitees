import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";

export default async function AdminTemplatePreview({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user || (user.role !== "CONTENT_ADMIN" && user.role !== "OPERATIONS_ADMIN")) redirect("/dashboard");
  const { id } = await params;
  const template = await prisma.template.findUnique({ where: { id }, include: { category: true, versions: { orderBy: { version: "desc" }, take: 1, include: { themeConfig: true } } } });
  if (!template) notFound();
  const version = template.versions[0];
  return <div className="template-preview-page"><Link href="/dashboard/admin/templates" className="back-link">← Kembali ke master template</Link><div className="admin-preview-banner">PREVIEW ADMIN · Status: {template.status}</div><div className="template-preview-card"><div className="template-preview-image" style={template.thumbnailUrl ? { backgroundImage: `url(${template.thumbnailUrl})` } : undefined}><span>✦</span></div><div className="template-preview-copy"><p className="eyebrow">{template.category.name} · Versi {version?.version ?? 0}</p><h1>{template.name}</h1><p>Preview ini menggunakan versi schema dan theme config terbaru. Template dapat dipublish setelah konten dan tampilan selesai ditinjau.</p><div className="preview-data"><strong>Content schema</strong><code>{JSON.stringify(version?.contentSchema ?? {}, null, 2)}</code><strong>Theme config</strong><code>{JSON.stringify(version?.themeConfig?.config ?? {}, null, 2)}</code></div></div></div></div>;
}
