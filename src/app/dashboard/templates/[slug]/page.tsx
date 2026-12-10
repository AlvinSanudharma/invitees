import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/current-user";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type PreviewContent = {
  couple?: {
    partnerOneName?: string;
    partnerTwoName?: string;
    shortBio?: string;
  };
  event?: { title?: string; date?: string; time?: string; venue?: string };
  story?: string;
  heroImage?: string;
};
type Theme = {
  colors: {
    primary: string;
    foreground: string;
    secondary: string;
    background: string;
    surface: string;
    muted: string;
    border: string;
  };
  typography: { fontFamily: string; headingWeight: number; bodyWeight: number };
  radius: { small: string; medium: string; large: string; pill: string };
};

const fallbackTheme: Theme = {
  colors: {
    primary: "#165DFF",
    foreground: "#080C1A",
    secondary: "#6A7686",
    background: "#FFFFFF",
    surface: "#F7F8FB",
    muted: "#EFF2F7",
    border: "#E8ECF2",
  },
  typography: {
    fontFamily: "Lexend Deca",
    headingWeight: 700,
    bodyWeight: 400,
  },
  radius: { small: "8px", medium: "16px", large: "24px", pill: "999px" },
};

function readTheme(config: unknown): Theme {
  if (!config || typeof config !== "object") return fallbackTheme;
  const value = config as Record<string, unknown>;
  const section = (key: string) =>
    typeof value[key] === "object" && value[key] !== null
      ? (value[key] as Record<string, unknown>)
      : {};
  return {
    colors: {
      ...fallbackTheme.colors,
      ...section("colors"),
    } as Theme["colors"],
    typography: {
      ...fallbackTheme.typography,
      ...section("typography"),
    } as Theme["typography"],
    radius: {
      ...fallbackTheme.radius,
      ...section("radius"),
    } as Theme["radius"],
  };
}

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

function readPreviewContent(content: unknown): PreviewContent {
  if (!content || typeof content !== "object") return {};
  const value = content as Record<string, unknown>;
  const fieldValues = Array.isArray(value.fields)
    ? Object.fromEntries(value.fields.filter((item): item is Record<string, unknown> => typeof item === "object" && item !== null && typeof item.key === "string" && (typeof item.label === "string" || typeof item.value === "string" || typeof item.default === "string")).map((item) => [item.key as string, typeof item.value === "string" ? item.value : typeof item.default === "string" ? item.default : item.label as string]))
    : {};
  const source = { ...fieldValues, ...value };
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
    story: typeof source.story === "string" ? source.story : typeof source["loveStory.body"] === "string" ? source["loveStory.body"] as string : undefined,
    heroImage: typeof source["hero.image"] === "string" ? source["hero.image"] as string : undefined,
  };
}

function mergePreviewContent(templateContent: PreviewContent, invitationContent: PreviewContent): PreviewContent {
  const value = (invitationValue: string | undefined, templateValue: string | undefined) => invitationValue?.trim() || templateValue;
  return {
    couple: {
      partnerOneName: value(invitationContent.couple?.partnerOneName, templateContent.couple?.partnerOneName),
      partnerTwoName: value(invitationContent.couple?.partnerTwoName, templateContent.couple?.partnerTwoName),
      shortBio: value(invitationContent.couple?.shortBio, templateContent.couple?.shortBio),
    },
    event: {
      title: value(invitationContent.event?.title, templateContent.event?.title),
      date: value(invitationContent.event?.date, templateContent.event?.date),
      time: value(invitationContent.event?.time, templateContent.event?.time),
      venue: value(invitationContent.event?.venue, templateContent.event?.venue),
    },
    story: value(invitationContent.story, templateContent.story),
    heroImage: value(invitationContent.heroImage, templateContent.heroImage),
  };
}

export default async function TemplatePreview({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");
  const { slug } = await params;
  const template = await prisma.template.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: {
      category: true,
      versions: {
        orderBy: { version: "desc" },
        take: 1,
        include: { themeConfig: true },
      },
    },
  });
  if (!template) notFound();

  const version = template.versions[0];
  const invitation = await prisma.invitation.findFirst({
    where: { ownerId: user.id, templateVersion: { templateId: template.id } },
    orderBy: { updatedAt: "desc" },
    include: { content: true },
  });
  const schemaContent = readPreviewContent(version?.contentSchema);
  const templatePreviewContent = readPreviewContent(version?.previewContent);
  const invitationContent = readPreviewContent(invitation?.content?.content);
  const previewContent = mergePreviewContent(schemaContent, mergePreviewContent(invitationContent, templatePreviewContent));
  const theme = readTheme(version?.themeConfig?.config);
  const partnerOne =
    previewContent.couple?.partnerOneName?.trim() ||
    "Nama pasangan 1 belum diisi";
  const partnerTwo =
    previewContent.couple?.partnerTwoName?.trim() ||
    "Nama pasangan 2 belum diisi";
  const bio =
    previewContent.couple?.shortBio?.trim() || "Kata pembuka belum diisi";
  const eventTitle =
    previewContent.event?.title?.trim() || "Judul acara belum diisi";
  const eventDate = formatEventDate(previewContent.event?.date?.trim());
  const eventTime = formatEventTime(previewContent.event?.time?.trim());
  const eventVenue =
    previewContent.event?.venue?.trim() || "Lokasi acara belum diisi";
  const story = previewContent.story?.trim() || "Cerita pasangan belum diisi";
  const heroImage = previewContent.heroImage || template.previewUrl || template.thumbnailUrl;
  const cssVariables = {
    "--inv-primary": theme.colors.primary,
    "--inv-foreground": theme.colors.foreground,
    "--inv-secondary": theme.colors.secondary,
    "--inv-background": theme.colors.background,
    "--inv-surface": theme.colors.surface,
    "--inv-muted": theme.colors.muted,
    "--inv-border": theme.colors.border,
    "--inv-font": theme.typography.fontFamily,
    "--inv-heading-weight": theme.typography.headingWeight,
    "--inv-body-weight": theme.typography.bodyWeight,
    "--inv-radius-small": theme.radius.small,
    "--inv-radius-medium": theme.radius.medium,
    "--inv-radius-large": theme.radius.large,
    "--inv-radius-pill": theme.radius.pill,
  } as React.CSSProperties;

  return (
    <div className="template-preview-page">
      <Link href="/dashboard" className="back-link">
        ← Kembali ke katalog
      </Link>
      <div className="template-preview-heading">
        <div>
          <p className="eyebrow">PREVIEW TEMPLATE · {template.category.name}</p>
          <h1>{template.name}</h1>
          <p>
            Lihat contoh isi undangan dan tampilan visualnya sebelum memilih
            template ini.
          </p>
        </div>
        <Link href={`/dashboard/invitations/new?template=${template.id}`} className="primary-button">
          Gunakan template
        </Link>
      </div>
      <section
        className="invitation-preview-layout"
        aria-label={`Preview undangan ${template.name}`}
      >
        <div className="invitation-device" style={cssVariables}>
          <div
            className="invitation-hero"
            style={
              heroImage
                ? {
                    backgroundImage: `linear-gradient(rgb(0 0 0 / 28%), rgb(0 0 0 / 42%)), url(${heroImage})`,
                  }
                : undefined
            }
          >
            <span className="invitation-kicker">THE WEDDING OF</span>
            <h2>
              {partnerOne}
              <br />
              <span>&amp;</span>
              <br />
              {partnerTwo}
            </h2>
            <p>{eventDate}</p>
          </div>
          <div className="invitation-body">
            <p className="invitation-intro">
              Kami mengundang Anda untuk menjadi bagian dari momen istimewa ini.
            </p>
            <p>{bio}</p>
            <div className="invitation-section-heading">
              <span>✦</span>
              <h3>Save the date</h3>
              <span>✦</span>
            </div>
            <div className="invitation-event-card">
              <strong>{eventTitle}</strong>
              <span>
                {eventDate} · {eventTime}
              </span>
              <span>{eventVenue}</span>
              <button type="button">Lihat lokasi</button>
            </div>
            <div className="invitation-section-heading">
              <span>✦</span>
              <h3>Our story</h3>
              <span>✦</span>
            </div>
            <p>{story}</p>
            <div className="invitation-footer">
              <span>Dengan cinta,</span>
              <strong>
                {partnerOne} &amp; {partnerTwo}
              </strong>
            </div>
          </div>
        </div>
        <aside className="template-preview-details">
          <div>
            <p className="eyebrow">ISI &amp; TAMPILAN</p>
            <h2>Begini gambaran undangannya</h2>
            <p>
              Konten di sebelah kiri adalah contoh yang akan menjadi dasar saat
              undanganmu disesuaikan.
            </p>
          </div>
          <div className="preview-detail-list">
            <div>
              <span className="preview-detail-icon">Aa</span>
              <p>
                <strong>Konten siap diisi</strong>
                <small>
                  Nama pasangan, cerita, acara, lokasi, galeri, dan lainnya.
                </small>
              </p>
            </div>
            <div>
              <span className="preview-detail-icon">◐</span>
              <p>
                <strong>Tampilan sesuai tema</strong>
                <small>
                  Warna, font, jarak, dan bentuk mengikuti konfigurasi template.
                </small>
              </p>
            </div>
            <div>
              <span className="preview-detail-icon">↗</span>
              <p>
                <strong>Responsif di semua perangkat</strong>
                <small>
                  Preview ini menggambarkan tampilan undangan di ponsel.
                </small>
              </p>
            </div>
          </div>
          <div className="preview-version">
            Versi template {version?.version ?? 1}
          </div>
        </aside>
      </section>
    </div>
  );
}
