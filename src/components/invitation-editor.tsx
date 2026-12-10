"use client";

import Link from "next/link";
import { CSSProperties, FormEvent, useState } from "react";

type Field = { key: string; label?: string; type?: string; required?: boolean; maxLength?: number; default?: unknown };
type Theme = { colors?: Record<string, string>; typography?: Record<string, string | number>; radius?: Record<string, string> };

function displayDate(value: string) { if (!value) return "Tanggal acara belum diisi"; const [year, month, day] = value.split("T")[0].split("-").map(Number); if (!year || !month || !day) return value; return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(year, month - 1, day))); }
function displayTime(value: string) { return value ? value.slice(0, 5) : "Waktu acara belum diisi"; }

export function InvitationEditor({ invitationId, templateName, fields, initialContent, theme }: { invitationId: string; templateName: string; fields: Field[]; initialContent: Record<string, unknown>; theme: Theme }) {
  const [content, setContent] = useState<Record<string, unknown>>(initialContent);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const value = (key: string) => typeof content[key] === "string" ? content[key] as string : "";
  const update = (key: string, next: unknown) => setContent((current) => ({ ...current, [key]: next }));
  async function uploadHero(file: File) {
    setUploading(true); setMessage("");
    try {
      const formData = new FormData(); formData.set("file", file);
      const response = await fetch(`/api/invitations/${invitationId}/hero`, { method: "POST", body: formData });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) { setMessage(result.message || "Foto hero gagal diunggah."); return; }
      update("hero.image", result.imageUrl); setMessage("Foto hero tersimpan.");
    } finally { setUploading(false); }
  }
  const partnerOne = value("couple.partnerOneName") || "Nama pasangan 1";
  const partnerTwo = value("couple.partnerTwoName") || "Nama pasangan 2";
  const date = displayDate(value("events.date") || value("events.reception.date"));
  const time = displayTime(value("events.time") || value("events.reception.time"));
  const title = value("events.title") || "Judul acara";
  const venue = value("events.reception.venue") || value("events.ceremony.venue") || "Lokasi acara";
  const style = { "--inv-primary": theme.colors?.primary ?? "#165DFF", "--inv-foreground": theme.colors?.foreground ?? "#080C1A", "--inv-secondary": theme.colors?.secondary ?? "#6A7686", "--inv-background": theme.colors?.background ?? "#FFFFFF", "--inv-surface": theme.colors?.surface ?? "#F7F8FB", "--inv-border": theme.colors?.border ?? "#E8ECF2", "--inv-font": theme.typography?.fontFamily ?? "Lexend Deca", "--inv-heading-weight": theme.typography?.headingWeight ?? 700, "--inv-body-weight": theme.typography?.bodyWeight ?? 400, "--inv-radius-medium": theme.radius?.medium ?? "16px", "--inv-radius-large": theme.radius?.large ?? "24px", "--inv-radius-pill": theme.radius?.pill ?? "999px" } as CSSProperties;
  async function save(event: FormEvent) { event.preventDefault(); setSaving(true); setMessage(""); try { const response = await fetch(`/api/invitations/${invitationId}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ content }) }); setMessage(response.ok ? "Undangan tersimpan." : "Undangan gagal disimpan."); } finally { setSaving(false); } }
  return <div className="invitation-editor-page"><header className="invitation-editor-header"><div><Link href="/dashboard" className="back-link">← Kembali ke katalog</Link><h1>Edit undangan</h1><p>Template: {templateName}</p></div><button className="primary-button" type="submit" form="invitation-editor-form" disabled={saving || uploading}>{saving ? "Menyimpan..." : uploading ? "Mengunggah..." : "Simpan perubahan"}</button></header>{message && <p className="admin-message admin-message-success">{message}</p>}<main className="invitation-editor-layout"><form id="invitation-editor-form" className="invitation-editor-form" onSubmit={save}><section className="invitation-editor-card"><div className="invitation-editor-card-title"><span>♡</span><h2>Data undangan</h2></div><div className="invitation-editor-fields">{fields.map((field) => { const isBoolean = field.type === "boolean"; const isImage = field.type === "image"; const type = field.type === "datetime" ? "datetime-local" : field.type === "date" ? "date" : field.type === "time" ? "time" : field.type === "url" ? "url" : "text"; const isLong = field.type === "textarea" || field.type === "richText"; if (isBoolean) return <label key={field.key} className="invitation-checkbox"><input type="checkbox" checked={content[field.key] === true} onChange={(event) => update(field.key, event.target.checked)} />{field.label || field.key}</label>; if (isImage) return <label key={field.key}>{field.label || field.key}<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={(event) => { const file = event.target.files?.[0]; if (file) void uploadHero(file); }} />{value(field.key) && <span className="invitation-image-preview" style={{ backgroundImage: `url(${value(field.key)})` }}>Foto hero tersimpan</span>}<small className="invitation-field-help">Gunakan JPG, PNG, WebP, atau GIF maksimal 5 MB.</small></label>; return <label key={field.key}>{field.label || field.key}{isLong ? <textarea value={value(field.key)} onChange={(event) => update(field.key, event.target.value)} maxLength={field.maxLength} required={field.required} /> : <input type={type} value={value(field.key)} onChange={(event) => update(field.key, event.target.value)} maxLength={field.maxLength} required={field.required} />}</label>; })}</div></section></form><section className="invitation-editor-live"><div className="template-live-preview-header"><span>◉ Live preview</span><small>Theme dikunci oleh template</small></div><div className="template-live-preview-canvas"><div className="invitation-device" style={style}><div className="invitation-hero" style={value("hero.image") ? { backgroundImage: `linear-gradient(rgb(0 0 0 / 28%), rgb(0 0 0 / 42%)), url(${value("hero.image")})` } : undefined}><span className="invitation-kicker">THE WEDDING OF</span><h2>{partnerOne}<br /><span>&amp;</span><br />{partnerTwo}</h2><p>{date}</p></div><div className="invitation-body"><p className="invitation-intro">Kami mengundang Anda untuk menjadi bagian dari momen istimewa ini.</p><p>{value("couple.shortBio") || "Kata pembuka undangan"}</p><div className="invitation-section-heading"><span>✦</span><h3>Save the date</h3><span>✦</span></div><div className="invitation-event-card"><strong>{title}</strong><span>{date} · {time}</span><span>{venue}</span><button type="button">Lihat lokasi</button></div><div className="invitation-section-heading"><span>✦</span><h3>Our story</h3><span>✦</span></div><p>{value("loveStory.body") || "Cerita pasangan"}</p><div className="invitation-footer"><span>Dengan cinta,</span><strong>{partnerOne} &amp; {partnerTwo}</strong></div></div></div></div></section></main></div>;
}
