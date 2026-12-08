"use client";

import { FormEvent, useEffect, useState } from "react";

type Category = { id: string; name: string; slug: string; isArchived: boolean; _count?: { templates: number } };

export function AdminCatalog() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");
  const [isLoading, setIsLoading] = useState(true);
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);

  async function loadCategories() {
    setIsLoading(true);
    try {
      const response = await fetch("/api/admin/categories");
      if (response.ok) setCategories((await response.json()).categories);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => { void loadCategories(); }, []);
  useEffect(() => {
    if (!message) return;
    const timeout = window.setTimeout(() => setMessage(""), 1000);
    return () => window.clearTimeout(timeout);
  }, [message, messageType]);

  async function createCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setIsCreatingCategory(true);
    try {
      const response = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: form.get("name"), description: form.get("description") }),
      });
      setMessageType(response.ok ? "success" : "error");
      setMessage(response.ok ? "Kategori dibuat." : "Kategori gagal dibuat.");
      if (response.ok) {
        formElement.reset();
        await loadCategories();
      }
    } finally {
      setIsCreatingCategory(false);
    }
  }

  async function toggleCategory(category: Category) {
    await fetch(`/api/admin/categories/${category.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ isArchived: !category.isArchived }),
    });
    await loadCategories();
  }

  return <div className="admin-page">
    <div className="account-heading">
      <p className="eyebrow">CONTENT ADMIN</p>
      <h1>Kelola kategori</h1>
      <p>Tambah, urutkan, dan arsipkan kategori katalog tanpa deploy kode.</p>
    </div>
    {message && <p className={`admin-message admin-message-${messageType}`} role={messageType === "error" ? "alert" : "status"}>{message}</p>}
    <section className="account-card admin-panel">
      <h2>Tambah kategori</h2>
      <form onSubmit={createCategory}>
        <input name="name" placeholder="Nama kategori" required />
        <input name="description" placeholder="Deskripsi singkat" />
        <p className="admin-help">Slug dibuat otomatis dari nama kategori.</p>
        <button className="primary-button" type="submit" disabled={isCreatingCategory}>{isCreatingCategory ? "Menyimpan..." : "Buat kategori"}</button>
      </form>
    </section>
    <section className="account-card admin-panel admin-category-list">
      <h2>Daftar kategori</h2>
      <div className="admin-list">{isLoading ? <p className="admin-help">Memuat kategori...</p> : categories.length === 0 ? <p className="admin-help">Belum ada kategori.</p> : categories.map((category) => <div className="admin-list-row" key={category.id}><span><strong>{category.name}</strong><small>{category.slug} · {category._count?.templates ?? 0} template</small></span><button type="button" onClick={() => toggleCategory(category)}>{category.isArchived ? "Pulihkan" : "Arsipkan"}</button></div>)}</div>
    </section>
  </div>;
}
