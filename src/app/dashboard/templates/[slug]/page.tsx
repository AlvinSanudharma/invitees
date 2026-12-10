import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

export default async function TemplatePreview({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const template = await prisma.template.findFirst({ where: { slug, status: "PUBLISHED" }, include: { category: true, versions: { orderBy: { version: "desc" }, take: 1 } } });
  if (!template) notFound();
  const previewImage = template.previewUrl ?? template.thumbnailUrl;
  return <div className="template-preview-page"><Link href="/dashboard" className="back-link">← Kembali ke katalog</Link><div className="template-preview-card"><div className="template-preview-image" style={previewImage ? { backgroundImage: `url(${previewImage})` } : undefined}><span>✦</span></div><div className="template-preview-copy"><p className="eyebrow">{template.category.name}</p><h1>{template.name}</h1><p>Template ini siap menjadi awal untuk undangan digitalmu. Konten dan desain akan mengikuti versi template yang dipilih.</p><button className="primary-button" type="button">Gunakan template</button></div></div></div>;
}
