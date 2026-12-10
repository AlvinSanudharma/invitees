import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type PreviewContent = { couple?: { partnerOneName?: string; partnerTwoName?: string; shortBio?: string }; event?: { title?: string; date?: string; time?: string; venue?: string }; story?: string; heroImage?: string };
type Theme = { colors: { primary: string; foreground: string; secondary: string; background: string; surface: string; border: string }; typography: { fontFamily: string; headingWeight: number; bodyWeight: number }; radius: { medium: string; large: string; pill: string } };
function formatEventDate(value: string | undefined) {
  if (!value) return "Tanggal acara belum diisi";
  const datePart = value.split("T")[0];
  const [year, month, day] = datePart.split("-").map(Number);
  if (!year || !month || !day) return value;
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(year, month - 1, day)));
}

function formatEventTime(value: string | undefined) {
  if (!value) return "Waktu acara belum diisi";
  const match = /^(\d{1,2}):(\d{2})/.exec(value);
  return match ? `${match[1].padStart(2, "0")}:${match[2]}` : value;
}

function readPreviewContent(value: unknown): PreviewContent {
  if (!value || typeof value !== "object") return {};
  const data = value as Record<string, unknown>;
  const fieldValues = Array.isArray(data.fields) ? Object.fromEntries(data.fields.filter((item): item is Record<string, unknown> => typeof item === "object" && item !== null && typeof item.key === "string" && (typeof item.label === "string" || typeof item.value === "string" || typeof item.default === "string")).map((item) => [item.key as string, typeof item.value === "string" ? item.value : typeof item.default === "string" ? item.default : item.label as string])) : {};
  const source = { ...fieldValues, ...data };
  const couple = typeof source.couple === "object" && source.couple !== null ? source.couple as Record<string, unknown> : {};
  const event = typeof source.event === "object" && source.event !== null ? source.event as Record<string, unknown> : {};
  return {
    couple: {
      partnerOneName: typeof couple.partnerOneName === "string" ? couple.partnerOneName : typeof source["couple.partnerOneName"] === "string" ? source["couple.partnerOneName"] as string : undefined,
      partnerTwoName: typeof couple.partnerTwoName === "string" ? couple.partnerTwoName : typeof source["couple.partnerTwoName"] === "string" ? source["couple.partnerTwoName"] as string : undefined,
      shortBio: typeof couple.shortBio === "string" ? couple.shortBio : typeof source["couple.shortBio"] === "string" ? source["couple.shortBio"] as string : undefined,
    },
    event: {
      title: typeof event.title === "string" ? event.title : typeof source["event.title"] === "string" ? source["event.title"] as string : typeof source["events.title"] === "string" ? source["events.title"] as string : undefined,
      date: typeof event.date === "string" ? event.date : typeof source["event.date"] === "string" ? source["event.date"] as string : typeof source["events.date"] === "string" ? source["events.date"] as string : undefined,
      time: typeof event.time === "string" ? event.time : typeof source["event.time"] === "string" ? source["event.time"] as string : typeof source["events.time"] === "string" ? source["events.time"] as string : typeof source["events.reception.time"] === "string" ? source["events.reception.time"] as string : undefined,
      venue: typeof event.venue === "string" ? event.venue : typeof source["event.venue"] === "string" ? source["event.venue"] as string : typeof source["events.reception.venue"] === "string" ? source["events.reception.venue"] as string : typeof source["events.ceremony.venue"] === "string" ? source["events.ceremony.venue"] as string : undefined,
    },
    story: typeof source.story === "string" ? source.story : undefined,
    heroImage: typeof source["hero.image"] === "string" ? source["hero.image"] as string : undefined,
  };
}
const fallbackTheme: Theme = { colors: { primary: "#165DFF", foreground: "#080C1A", secondary: "#6A7686", background: "#FFFFFF", surface: "#F7F8FB", border: "#E8ECF2" }, typography: { fontFamily: "Lexend Deca", headingWeight: 700, bodyWeight: 400 }, radius: { medium: "16px", large: "24px", pill: "999px" } };

function readTheme(config: unknown): Theme {
  if (!config || typeof config !== "object") return fallbackTheme;
  const value = config as Record<string, unknown>;
  const section = (key: string) => typeof value[key] === "object" && value[key] !== null ? value[key] as Record<string, unknown> : {};
  return { colors: { ...fallbackTheme.colors, ...section("colors") } as Theme["colors"], typography: { ...fallbackTheme.typography, ...section("typography") } as Theme["typography"], radius: { ...fallbackTheme.radius, ...section("radius") } as Theme["radius"] };
}

export default async function AdminTemplatePreview({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user || (user.role !== "CONTENT_ADMIN" && user.role !== "OPERATIONS_ADMIN")) redirect("/dashboard");
  const { id } = await params;
  const template = await prisma.template.findUnique({ where: { id }, include: { category: true, versions: { orderBy: { version: "desc" }, take: 1, include: { themeConfig: true } } } });
  if (!template) notFound();
  const version = template.versions[0];
  const invitation = await prisma.invitation.findFirst({ where: { templateVersion: { templateId: template.id } }, orderBy: { updatedAt: "desc" }, include: { content: true } });
  const schemaContent = readPreviewContent(version?.contentSchema);
  const templateContent = readPreviewContent(version?.previewContent);
  const invitationContent = readPreviewContent(invitation?.content?.content);
  const content: PreviewContent = {
    couple: { ...templateContent.couple, ...invitationContent.couple, ...schemaContent.couple },
    event: { ...templateContent.event, ...invitationContent.event, ...schemaContent.event },
    story: schemaContent.story || invitationContent.story || templateContent.story,
    heroImage: invitationContent.heroImage || schemaContent.heroImage || templateContent.heroImage,
  };
  const theme = readTheme(version?.themeConfig?.config);
  const couple = content.couple ?? {};
  const event = content.event ?? {};
  const partnerOne = couple.partnerOneName?.trim() || "Nama pasangan 1 belum diisi";
  const partnerTwo = couple.partnerTwoName?.trim() || "Nama pasangan 2 belum diisi";
  const bio = couple.shortBio?.trim() || "Kata pembuka belum diisi";
  const eventTitle = event.title?.trim() || "Judul acara belum diisi";
  const eventDate = formatEventDate(event.date?.trim());
  const eventTime = formatEventTime(event.time?.trim());
  const eventVenue = event.venue?.trim() || "Lokasi acara belum diisi";
  const story = content.story?.trim() || "Cerita pasangan belum diisi";
  const style = { "--inv-primary": theme.colors.primary, "--inv-foreground": theme.colors.foreground, "--inv-secondary": theme.colors.secondary, "--inv-background": theme.colors.background, "--inv-surface": theme.colors.surface, "--inv-border": theme.colors.border, "--inv-font": theme.typography.fontFamily, "--inv-heading-weight": theme.typography.headingWeight, "--inv-body-weight": theme.typography.bodyWeight, "--inv-radius-medium": theme.radius.medium, "--inv-radius-large": theme.radius.large, "--inv-radius-pill": theme.radius.pill } as React.CSSProperties;
  const heroImage = content.heroImage || template.previewUrl || template.thumbnailUrl;

  return <div className="template-preview-page"><Link href="/dashboard/admin/templates" className="back-link">← Kembali ke master template</Link><div className="admin-preview-banner">PREVIEW ADMIN · Status: {template.status} · Versi {version?.version ?? 0}</div><div className="template-preview-heading"><div><p className="eyebrow">{template.category.name}</p><h1>{template.name}</h1><p>Preview ini membaca isi undangan dari data template yang tersimpan.</p></div></div><section className="invitation-preview-layout" aria-label={`Preview undangan ${template.name}`}><div className="invitation-device" style={style}><div className="invitation-hero" style={heroImage ? { backgroundImage: `linear-gradient(rgb(0 0 0 / 28%), rgb(0 0 0 / 42%)), url(${heroImage})` } : undefined}><span className="invitation-kicker">THE WEDDING OF</span><h2>{partnerOne}<br /><span>&amp;</span><br />{partnerTwo}</h2><p>{eventDate}</p></div><div className="invitation-body"><p className="invitation-intro">Kami mengundang Anda untuk menjadi bagian dari momen istimewa ini.</p><p>{bio}</p><div className="invitation-section-heading"><span>✦</span><h3>Save the date</h3><span>✦</span></div><div className="invitation-event-card"><strong>{eventTitle}</strong><span>{eventDate} · {eventTime}</span><span>{eventVenue}</span><button type="button">Lihat lokasi</button></div><div className="invitation-section-heading"><span>✦</span><h3>Our story</h3><span>✦</span></div><p>{story}</p><div className="invitation-footer"><span>Dengan cinta,</span><strong>{partnerOne} &amp; {partnerTwo}</strong></div></div></div><aside className="template-preview-details"><p className="eyebrow">DATA TEMPLATE</p><h2>Preview admin terbaru</h2><p>Nama, acara, cerita, dan tampilan di sebelah kiri diambil dari versi template terbaru di database.</p></aside></section></div>;
}
