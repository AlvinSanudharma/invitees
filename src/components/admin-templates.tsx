"use client";

import Link from "next/link";
import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { DEFAULT_CONTENT_SCHEMA, DEFAULT_THEME_CONFIG } from "@/lib/template-schema";

type Category = { id: string; name: string; isArchived: boolean };
type ContentField = { key: string; label: string; type: string; required?: boolean; maxLength?: number; maxItems?: number; default?: unknown };
type PreviewContent = { couple: { partnerOneName: string; partnerTwoName: string; shortBio: string }; event: { title: string; date: string; time: string; venue: string }; story: string };
type ThemeConfig = {
  colors: { primary: string; primaryHover: string; foreground: string; secondary: string; background: string; surface: string; muted: string; border: string; success: string; error: string };
  typography: { fontFamily: string; headingWeight: number; bodyWeight: number; headingLineHeight: number; bodyLineHeight: number };
  layout: { maxWidth: string; contentPadding: string; sectionSpacing: string; mobileBreakpoint: string };
  radius: { small: string; medium: string; large: string; pill: string };
  components: { buttonStyle: string; cardShadow: string; imageRadius: string; overlayOpacity: number };
};
type Version = { id: string; version: number; contentSchema: Record<string, unknown>; previewContent: PreviewContent | null; themeConfig: { config: Record<string, unknown> } | null };
type Template = { id: string; categoryId: string; name: string; slug: string; thumbnailUrl: string | null; previewUrl: string | null; status: "DRAFT" | "PUBLISHED" | "ARCHIVED"; category: { name: string }; versions: Version[] };

const emptyTheme = JSON.stringify(DEFAULT_THEME_CONFIG, null, 2);
const defaultTheme = (): ThemeConfig => JSON.parse(emptyTheme) as ThemeConfig;
const defaultFields = (): ContentField[] => DEFAULT_CONTENT_SCHEMA.fields.map((field) => ({ ...field }));
const defaultPreviewContent = (): PreviewContent => ({ couple: { partnerOneName: "", partnerTwoName: "", shortBio: "" }, event: { title: "", date: "", time: "", venue: "" }, story: "" });
const fieldTypes = ["text", "textarea", "richText", "boolean", "date", "datetime", "time", "timezone", "url", "image", "imageList", "bankAccountList"];
const fieldTypeLabels: Record<string, string> = { text: "Teks singkat", textarea: "Teks panjang", richText: "Teks berformat", boolean: "Ya / Tidak", date: "Tanggal", datetime: "Tanggal dan waktu", time: "Waktu", timezone: "Zona waktu", url: "Tautan", image: "Foto", imageList: "Galeri foto", bankAccountList: "Daftar rekening" };

function fieldsFromSchema(schema: Record<string, unknown> | undefined): ContentField[] {
  if (!schema || !Array.isArray(schema.fields)) return defaultFields();
  const fields = schema.fields.filter((field): field is Record<string, unknown> => typeof field === "object" && field !== null).map((field) => ({
    key: typeof field.key === "string" ? field.key : "",
    label: typeof field.label === "string" ? field.label : "",
    type: typeof field.type === "string" ? field.type : "text",
    ...(typeof field.required === "boolean" ? { required: field.required } : {}),
    ...(typeof field.maxLength === "number" ? { maxLength: field.maxLength } : {}),
    ...(typeof field.maxItems === "number" ? { maxItems: field.maxItems } : {}),
    ...(field.default !== undefined ? { default: field.default } : {}),
  }));
  return fields.length ? fields : defaultFields();
}

function themeFromConfig(config: Record<string, unknown> | undefined): ThemeConfig {
  const fallback = defaultTheme();
  if (!config) return fallback;
  const section = (key: string) => typeof config[key] === "object" && config[key] !== null ? config[key] as Record<string, unknown> : {};
  const colors = section("colors"); const typography = section("typography"); const layout = section("layout"); const radius = section("radius"); const components = section("components");
  return {
    colors: { ...fallback.colors, ...colors } as ThemeConfig["colors"],
    typography: { ...fallback.typography, ...typography } as ThemeConfig["typography"],
    layout: { ...fallback.layout, ...layout } as ThemeConfig["layout"],
    radius: { ...fallback.radius, ...radius } as ThemeConfig["radius"],
    components: { ...fallback.components, ...components } as ThemeConfig["components"],
  };
}

export function AdminTemplates() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [heroImage, setHeroImage] = useState("");
  const [previewContent, setPreviewContent] = useState<PreviewContent>(defaultPreviewContent);
  const [status, setStatus] = useState<Template["status"]>("DRAFT");
  const [contentFields, setContentFields] = useState<ContentField[]>(defaultFields);
  const [themeConfig, setThemeConfig] = useState<ThemeConfig>(defaultTheme);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  async function loadData() {
    setIsLoading(true);
    try {
      const [categoryResponse, templateResponse] = await Promise.all([fetch("/api/admin/categories"), fetch("/api/admin/templates")]);
      if (categoryResponse.ok) setCategories((await categoryResponse.json()).categories);
      if (templateResponse.ok) setTemplates((await templateResponse.json()).templates);
    } finally { setIsLoading(false); }
  }

  useEffect(() => { void loadData(); }, []);
  useEffect(() => {
    if (!message) return;
    const timeout = window.setTimeout(() => setMessage(""), 1000);
    return () => window.clearTimeout(timeout);
  }, [message, messageType]);

  function resetForm() {
    setSelectedId(null); setName(""); setCategoryId(""); setThumbnailUrl(""); setPreviewUrl(""); setHeroImage(""); setStatus("DRAFT"); setContentFields(defaultFields()); setPreviewContent(defaultPreviewContent()); setThemeConfig(defaultTheme());
  }

  function editTemplate(template: Template) {
    const version = template.versions[0];
    const fields = fieldsFromSchema(version?.contentSchema);
    const heroField = fields.find((field) => field.key === "hero.image");
    setSelectedId(template.id); setName(template.name); setCategoryId(template.categoryId); setThumbnailUrl(template.thumbnailUrl ?? ""); setPreviewUrl(template.previewUrl ?? ""); setHeroImage(typeof heroField?.default === "string" ? heroField.default : ""); setStatus(template.status); setContentFields(fields); setPreviewContent(version?.previewContent ?? defaultPreviewContent()); setThemeConfig(themeFromConfig(version?.themeConfig?.config));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateField(index: number, changes: Partial<ContentField>) {
    setContentFields((fields) => fields.map((field, fieldIndex) => fieldIndex === index ? { ...field, ...changes } : field));
  }

  function addField() {
    setContentFields((fields) => {
      const additionalNumbers = fields.map((field) => /^additionalField(\d+)$/.exec(field.key)?.[1]).filter(Boolean).map(Number);
      const nextNumber = Math.max(0, ...additionalNumbers) + 1;
      return [...fields, { key: `additionalField${nextNumber}`, label: `Informasi tambahan ${nextNumber}`, type: "text", required: false }];
    });
  }

  function removeField(index: number) {
    setContentFields((fields) => fields.filter((_field, fieldIndex) => fieldIndex !== index));
  }

  function updateTheme(section: keyof ThemeConfig, key: string, value: string | number) {
    setThemeConfig((current) => ({ ...current, [section]: { ...current[section], [key]: value } } as ThemeConfig));
  }

  function handleImageChange(event: ChangeEvent<HTMLInputElement>, setter: (value: string) => void) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { setMessageType("error"); setMessage("File harus berupa gambar."); event.target.value = ""; return; }
    if (file.size > 5 * 1024 * 1024) { setMessageType("error"); setMessage("Ukuran gambar maksimal 5 MB."); event.target.value = ""; return; }
    const reader = new FileReader();
    reader.onload = () => { if (typeof reader.result === "string") setter(reader.result); };
    reader.onerror = () => { setMessageType("error"); setMessage("File gambar tidak dapat dibaca."); };
    reader.readAsDataURL(file);
  }

  function updatePreviewField(section: "couple" | "event", key: string, value: string) {
    setPreviewContent((current) => ({ ...current, [section]: { ...current[section], [key]: value } }));
  }

  async function saveTemplate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const parsedTheme = themeConfig as unknown as Record<string, unknown>;
      const parsedContent: Record<string, unknown> = { "$schema": "invitees.template-content/v1", version: 1, fields: contentFields.map((field) => field.key === "hero.image" ? { ...field, default: heroImage || null } : field) };
    setIsSaving(true);
    try {
      const response = await fetch(selectedId ? `/api/admin/templates/${selectedId}` : "/api/admin/templates", { method: selectedId ? "PATCH" : "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ categoryId, name, thumbnailUrl: thumbnailUrl || null, previewUrl: previewUrl || null, status, contentSchema: parsedContent, previewContent, themeConfig: parsedTheme }) });
      setMessageType(response.ok ? "success" : "error"); setMessage(response.ok ? "Template tersimpan." : "Template gagal disimpan.");
      if (response.ok) { await loadData(); formElement.reset(); resetForm(); }
    } finally { setIsSaving(false); }
  }

  return <div className="admin-page admin-templates-page">
    <div className="account-heading"><p className="eyebrow">CONTENT ADMIN</p><h1>Master template</h1><p>Kelola metadata, schema konten, tema visual, status, dan versi template.</p></div>
    {message && <p className={`admin-message admin-message-${messageType}`} role={messageType === "error" ? "alert" : "status"}>{message}</p>}
    <section className="account-card admin-panel template-editor-panel"><div className="admin-panel-heading"><div><h2>{selectedId ? "Ubah template" : "Tambah template"}</h2><p>Slug dibuat otomatis dari nama template.</p></div>{selectedId && <button type="button" className="secondary-button" onClick={resetForm}>Template baru</button>}</div>
      <form className="template-editor-form" onSubmit={saveTemplate}><label>Nama template<input value={name} onChange={(event) => setName(event.target.value)} placeholder="Contoh: Modern Minimalis" required maxLength={120} /></label><label>Kategori<select value={categoryId} onChange={(event) => setCategoryId(event.target.value)} required><option value="" disabled>Pilih kategori</option>{categories.filter((category) => !category.isArchived).map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}</select></label><label>Thumbnail<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={(event) => handleImageChange(event, setThumbnailUrl)} />{thumbnailUrl && <span className="template-file-preview" style={{ backgroundImage: `url(${thumbnailUrl})` }}>Thumbnail tersimpan</span>}</label><label>Preview<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={(event) => handleImageChange(event, setPreviewUrl)} />{previewUrl && <span className="template-file-preview" style={{ backgroundImage: `url(${previewUrl})` }}>Preview tersimpan</span>}</label><label>Foto hero<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={(event) => handleImageChange(event, setHeroImage)} />{heroImage && <span className="template-file-preview" style={{ backgroundImage: `url(${heroImage})` }}>Foto hero tersimpan</span>}</label><label>Status<select value={status} onChange={(event) => setStatus(event.target.value as Template["status"])}><option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option><option value="ARCHIVED">Archived</option></select></label>
        <div className="preview-content-builder"><div className="template-schema-heading"><div><h3>Isi preview undangan</h3><p>Data ini disimpan ke database dan digunakan saat membuka preview dari katalog.</p></div></div><div className="template-field-grid"><label>Nama pasangan 1<input value={previewContent.couple.partnerOneName} onChange={(event) => updatePreviewField("couple", "partnerOneName", event.target.value)} /></label><label>Nama pasangan 2<input value={previewContent.couple.partnerTwoName} onChange={(event) => updatePreviewField("couple", "partnerTwoName", event.target.value)} /></label><label>Kata pembuka<textarea value={previewContent.couple.shortBio} onChange={(event) => updatePreviewField("couple", "shortBio", event.target.value)} /></label><label>Judul acara<input value={previewContent.event.title} onChange={(event) => updatePreviewField("event", "title", event.target.value)} /></label><label>Tanggal acara<input value={previewContent.event.date} onChange={(event) => updatePreviewField("event", "date", event.target.value)} /></label><label>Waktu acara<input value={previewContent.event.time} onChange={(event) => updatePreviewField("event", "time", event.target.value)} /></label><label>Lokasi acara<input value={previewContent.event.venue} onChange={(event) => updatePreviewField("event", "venue", event.target.value)} /></label><label>Cerita pasangan<textarea value={previewContent.story} onChange={(event) => setPreviewContent({ ...previewContent, story: event.target.value })} /></label></div></div>
        <div className="template-schema-builder"><div className="template-schema-heading"><div><h3>Isi undangan</h3><p>Tentukan informasi yang nantinya dapat diisi saat membuat undangan.</p></div><button type="button" className="secondary-button" onClick={addField}>+ Tambah informasi</button></div><div className="template-field-list">{contentFields.map((field, index) => <div className="template-field-card" key={`${field.key}-${index}`}><div className="template-field-card-heading"><strong>{field.label || "Informasi baru"}</strong><button type="button" onClick={() => removeField(index)}>Hapus</button></div><div className="template-field-grid"><label>Nama yang ditampilkan<input value={field.label} onChange={(event) => updateField(index, { label: event.target.value })} placeholder="Nama pasangan" required /></label><label>Jenis informasi<select value={field.type} onChange={(event) => updateField(index, { type: event.target.value })}>{fieldTypes.map((type) => <option value={type} key={type}>{fieldTypeLabels[type]}</option>)}</select></label><label className="template-checkbox"><input type="checkbox" checked={field.required ?? false} onChange={(event) => updateField(index, { required: event.target.checked })} /> Wajib diisi</label>{["text", "textarea", "richText"].includes(field.type) && <label>Batas karakter<input type="number" min={1} value={field.maxLength ?? ""} onChange={(event) => updateField(index, { maxLength: event.target.value ? Number(event.target.value) : undefined })} placeholder="Opsional" /></label>}{["imageList", "bankAccountList"].includes(field.type) && <label>Maksimal item<input type="number" min={1} value={field.maxItems ?? ""} onChange={(event) => updateField(index, { maxItems: event.target.value ? Number(event.target.value) : undefined })} placeholder="Opsional" /></label>}</div></div>)}</div></div>
        <div className="theme-config-builder"><div className="template-schema-heading"><div><h3>Tampilan undangan</h3><p>Atur warna, tulisan, jarak, dan bentuk tampilan template.</p></div></div><div className="theme-config-section"><h4>Warna</h4><div className="theme-config-grid">{(["primary", "primaryHover", "foreground", "secondary", "background", "surface", "muted", "border", "success", "error"] as const).map((key) => <label key={key}>{({ primary: "Warna utama", primaryHover: "Warna utama saat disentuh", foreground: "Warna teks", secondary: "Warna teks sekunder", background: "Latar belakang", surface: "Latar kartu", muted: "Latar lembut", border: "Warna garis", success: "Warna berhasil", error: "Warna error" })[key]}<span className="theme-color-input"><input type="color" value={themeConfig.colors[key]} onChange={(event) => updateTheme("colors", key, event.target.value)} /><input value={themeConfig.colors[key]} onChange={(event) => updateTheme("colors", key, event.target.value)} pattern="^#[0-9A-Fa-f]{6}$" /></span></label>)}</div></div><div className="theme-config-section"><h4>Tipografi</h4><div className="theme-config-grid"> <label>Nama font<input value={themeConfig.typography.fontFamily} onChange={(event) => updateTheme("typography", "fontFamily", event.target.value)} /></label><label>Ketebalan judul<select value={themeConfig.typography.headingWeight} onChange={(event) => updateTheme("typography", "headingWeight", Number(event.target.value))}><option value={400}>Normal</option><option value={500}>Sedang</option><option value={600}>Semi tebal</option><option value={700}>Tebal</option></select></label><label>Ketebalan teks<select value={themeConfig.typography.bodyWeight} onChange={(event) => updateTheme("typography", "bodyWeight", Number(event.target.value))}><option value={400}>Normal</option><option value={500}>Sedang</option><option value={600}>Semi tebal</option></select></label><label>Jarak baris judul<input type="number" step="0.05" min="1" max="2" value={themeConfig.typography.headingLineHeight} onChange={(event) => updateTheme("typography", "headingLineHeight", Number(event.target.value))} /></label><label>Jarak baris teks<input type="number" step="0.05" min="1" max="2" value={themeConfig.typography.bodyLineHeight} onChange={(event) => updateTheme("typography", "bodyLineHeight", Number(event.target.value))} /></label></div></div><div className="theme-config-section"><h4>Layout dan bentuk</h4><div className="theme-config-grid"><label>Lebar maksimal konten<input value={themeConfig.layout.maxWidth} onChange={(event) => updateTheme("layout", "maxWidth", event.target.value)} /></label><label>Jarak sisi layar<input value={themeConfig.layout.contentPadding} onChange={(event) => updateTheme("layout", "contentPadding", event.target.value)} /></label><label>Jarak antar bagian<input value={themeConfig.layout.sectionSpacing} onChange={(event) => updateTheme("layout", "sectionSpacing", event.target.value)} /></label><label>Ukuran layar mobile<input value={themeConfig.layout.mobileBreakpoint} onChange={(event) => updateTheme("layout", "mobileBreakpoint", event.target.value)} /></label><label>Sudut kecil<input value={themeConfig.radius.small} onChange={(event) => updateTheme("radius", "small", event.target.value)} /></label><label>Sudut sedang<input value={themeConfig.radius.medium} onChange={(event) => updateTheme("radius", "medium", event.target.value)} /></label><label>Sudut besar<input value={themeConfig.radius.large} onChange={(event) => updateTheme("radius", "large", event.target.value)} /></label><label>Gaya tombol<select value={themeConfig.components.buttonStyle} onChange={(event) => updateTheme("components", "buttonStyle", event.target.value)}><option value="pill">Pil bulat</option><option value="rounded">Sudut membulat</option></select></label><label>Sudut gambar<input value={themeConfig.components.imageRadius} onChange={(event) => updateTheme("components", "imageRadius", event.target.value)} /></label><label>Transparansi overlay<input type="number" step="0.05" min="0" max="1" value={themeConfig.components.overlayOpacity} onChange={(event) => updateTheme("components", "overlayOpacity", Number(event.target.value))} /></label></div></div></div><div className="template-editor-actions"><button className="primary-button" type="submit" disabled={isSaving || isLoading}>{isSaving ? "Menyimpan..." : selectedId ? "Simpan perubahan" : "Buat template"}</button></div></form>
    </section>
    <section className="account-card admin-panel admin-template-list"><div className="admin-panel-heading"><div><h2>Daftar template</h2><p>{templates.length} template terdaftar</p></div></div><div className="admin-list">{isLoading ? <p className="admin-help">Memuat template...</p> : templates.length === 0 ? <p className="admin-help">Belum ada template.</p> : templates.map((template) => <div className="admin-list-row" key={template.id}><span><strong>{template.name}</strong><small>{template.slug} · {template.category.name} · versi {template.versions[0]?.version ?? 0}</small></span><div className="admin-template-actions"><span className={`template-status template-status-${template.status.toLowerCase()}`}>{template.status}</span><Link href={`/dashboard/admin/templates/${template.id}/preview`} target="_blank">Preview</Link><button type="button" onClick={() => editTemplate(template)}>Ubah</button></div></div>)}</div></section>
  </div>;
}
