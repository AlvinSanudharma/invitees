import Link from "next/link";
import { getCurrentUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const user = await getCurrentUser();
  const [categories, templates, invitations] = await Promise.all([
    prisma.category.findMany({ where: { isArchived: false }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }], select: { id: true, name: true, slug: true, description: true } }),
    prisma.template.findMany({ where: { status: "PUBLISHED", category: { isArchived: false, ...(category ? { slug: category } : {}) } }, orderBy: [{ category: { sortOrder: "asc" } }, { updatedAt: "desc" }], select: { id: true, name: true, slug: true, thumbnailUrl: true, previewUrl: true, category: { select: { name: true, slug: true } } } }),
    user ? prisma.invitation.findMany({ where: { ownerId: user.id, status: { not: "ARCHIVED" } }, orderBy: { updatedAt: "desc" }, take: 5, select: { id: true, title: true, status: true, updatedAt: true, templateVersion: { select: { template: { select: { name: true } } } } } }) : Promise.resolve([]),
  ]);
  return <>
    <section className="dashboard-hero"><div><p className="eyebrow">KATALOG TEMPLATE</p><h1>Temukan desain yang terasa seperti kalian.</h1><p>Pilih template undangan yang siap disesuaikan untuk cerita spesialmu.</p></div><div className="dashboard-hero-art" aria-hidden="true">✦</div></section>
    {invitations.length > 0 && <section className="account-card invitation-list-card"><div className="admin-panel-heading"><div><h2>Undangan saya</h2><p>Lanjutkan mengisi atau mengedit undanganmu.</p></div></div><div className="invitation-list">{invitations.map((invitation) => <Link key={invitation.id} href={`/dashboard/invitations/${invitation.id}/edit`} className="invitation-list-item"><span><strong>{invitation.title || invitation.templateVersion.template.name}</strong><small>{invitation.status} · Diubah {invitation.updatedAt.toLocaleDateString("id-ID")}</small></span><span>Ubah ↗</span></Link>)}</div></section>}
    <div className="catalog-toolbar"><div><h2>Template undangan</h2><p>{templates.length} desain siap digunakan</p></div><div className="catalog-filters"><Link href="/dashboard" className="catalog-filter active">Semua</Link>{categories.map((category) => <Link key={category.id} href={`/dashboard?category=${category.slug}`} className="catalog-filter">{category.name}</Link>)}</div></div>
    <section className="template-grid" aria-label="Katalog template">{templates.length ? templates.map((template) => <article className="template-card" key={template.id}><div className="template-image" style={template.thumbnailUrl ? { backgroundImage: `url(${template.thumbnailUrl})` } : undefined}><span className="template-category">{template.category.name}</span>{!template.thumbnailUrl && <span className="template-placeholder">✦</span>}</div><div className="template-card-body"><div><h3>{template.name}</h3><p>{template.category.name}</p></div><Link href={`/dashboard/templates/${template.slug}`} className="template-preview" aria-label={`Lihat preview isi undangan ${template.name}`}>Lihat preview isi undangan ↗</Link></div></article>) : <div className="empty-state"><span>✦</span><h3>Template segera hadir</h3><p>Tim kami sedang menyiapkan desain terbaik untukmu.</p></div>}</section>
  </>;
}
