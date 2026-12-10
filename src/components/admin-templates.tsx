"use client";

import Link from "next/link";
import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { DEFAULT_CONTENT_SCHEMA, DEFAULT_THEME_CONFIG } from "@/lib/template-schema";

type Category = { id: string; name: string; isArchived: boolean };
type Version = { id: string; version: number; contentSchema: Record<string, unknown>; themeConfig: { config: Record<string, unknown> } | null };
type Template = { id: string; categoryId: string; name: string; slug: string; thumbnailUrl: string | null; previewUrl: string | null; status: "DRAFT" | "PUBLISHED" | "ARCHIVED"; category: { name: string }; versions: Version[] };

const emptySchema = JSON.stringify(DEFAULT_CONTENT_SCHEMA, null, 2);
const emptyTheme = JSON.stringify(DEFAULT_THEME_CONFIG, null, 2);

export function AdminTemplates() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [status, setStatus] = useState<Template["status"]>("DRAFT");
  const [contentSchema, setContentSchema] = useState(emptySchema);
  const [themeConfig, setThemeConfig] = useState(emptyTheme);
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
    setSelectedId(null); setName(""); setCategoryId(""); setThumbnailUrl(""); setPreviewUrl(""); setStatus("DRAFT"); setContentSchema(emptySchema); setThemeConfig(emptyTheme);
  }

  function editTemplate(template: Template) {
    const version = template.versions[0];
    setSelectedId(template.id); setName(template.name); setCategoryId(template.categoryId); setThumbnailUrl(template.thumbnailUrl ?? ""); setPreviewUrl(template.previewUrl ?? ""); setStatus(template.status); setContentSchema(JSON.stringify(version?.contentSchema ?? {}, null, 2)); setThemeConfig(JSON.stringify(version?.themeConfig?.config ?? {}, null, 2));
    window.scrollTo({ top: 0, behavior: "smooth" });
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

  async function saveTemplate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    let parsedContent: Record<string, unknown>; let parsedTheme: Record<string, unknown>;
    try { parsedContent = JSON.parse(contentSchema) as Record<string, unknown>; parsedTheme = JSON.parse(themeConfig) as Record<string, unknown>; } catch { setMessageType("error"); setMessage("JSON schema/theme tidak valid."); return; }
    setIsSaving(true);
    try {
      const response = await fetch(selectedId ? `/api/admin/templates/${selectedId}` : "/api/admin/templates", { method: selectedId ? "PATCH" : "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ categoryId, name, thumbnailUrl: thumbnailUrl || null, previewUrl: previewUrl || null, status, contentSchema: parsedContent, themeConfig: parsedTheme }) });
      setMessageType(response.ok ? "success" : "error"); setMessage(response.ok ? "Template tersimpan." : "Template gagal disimpan.");
      if (response.ok) { await loadData(); formElement.reset(); resetForm(); }
    } finally { setIsSaving(false); }
  }

  return <div className="admin-page admin-templates-page">
    <div className="account-heading"><p className="eyebrow">CONTENT ADMIN</p><h1>Master template</h1><p>Kelola metadata, schema konten, tema visual, status, dan versi template.</p></div>
    {message && <p className={`admin-message admin-message-${messageType}`} role={messageType === "error" ? "alert" : "status"}>{message}</p>}
    <section className="account-card admin-panel template-editor-panel"><div className="admin-panel-heading"><div><h2>{selectedId ? "Ubah template" : "Tambah template"}</h2><p>Slug dibuat otomatis dari nama template.</p></div>{selectedId && <button type="button" className="secondary-button" onClick={resetForm}>Template baru</button>}</div>
      <form className="template-editor-form" onSubmit={saveTemplate}><label>Nama template<input value={name} onChange={(event) => setName(event.target.value)} placeholder="Contoh: Modern Minimalis" required maxLength={120} /></label><label>Kategori<select value={categoryId} onChange={(event) => setCategoryId(event.target.value)} required><option value="" disabled>Pilih kategori</option>{categories.filter((category) => !category.isArchived).map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}</select></label><label>Thumbnail<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={(event) => handleImageChange(event, setThumbnailUrl)} />{thumbnailUrl && <span className="template-file-preview" style={{ backgroundImage: `url(${thumbnailUrl})` }}>Thumbnail tersimpan</span>}</label><label>Preview<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={(event) => handleImageChange(event, setPreviewUrl)} />{previewUrl && <span className="template-file-preview" style={{ backgroundImage: `url(${previewUrl})` }}>Preview tersimpan</span>}</label><label>Status<select value={status} onChange={(event) => setStatus(event.target.value as Template["status"])}><option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option><option value="ARCHIVED">Archived</option></select></label><label className="template-json-field">Content schema (JSON)<textarea value={contentSchema} onChange={(event) => setContentSchema(event.target.value)} rows={9} spellCheck={false} /></label><label className="template-json-field">Theme config (JSON)<textarea value={themeConfig} onChange={(event) => setThemeConfig(event.target.value)} rows={9} spellCheck={false} /></label><div className="template-editor-actions"><button className="primary-button" type="submit" disabled={isSaving || isLoading}>{isSaving ? "Menyimpan..." : selectedId ? "Simpan perubahan" : "Buat template"}</button></div></form>
    </section>
    <section className="account-card admin-panel admin-template-list"><div className="admin-panel-heading"><div><h2>Daftar template</h2><p>{templates.length} template terdaftar</p></div></div><div className="admin-list">{isLoading ? <p className="admin-help">Memuat template...</p> : templates.length === 0 ? <p className="admin-help">Belum ada template.</p> : templates.map((template) => <div className="admin-list-row" key={template.id}><span><strong>{template.name}</strong><small>{template.slug} · {template.category.name} · versi {template.versions[0]?.version ?? 0}</small></span><div className="admin-template-actions"><span className={`template-status template-status-${template.status.toLowerCase()}`}>{template.status}</span><Link href={`/dashboard/admin/templates/${template.id}/preview`} target="_blank">Preview</Link><button type="button" onClick={() => editTemplate(template)}>Ubah</button></div></div>)}</div></section>
  </div>;
}
