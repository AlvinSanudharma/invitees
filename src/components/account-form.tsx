"use client";

import { FormEvent, useState } from "react";

export function AccountForm({ name, email }: { name: string; email: string }) {
  const [currentName, setCurrentName] = useState(name);
  const [message, setMessage] = useState("");
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setMessage("");
    const response = await fetch("/api/account", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: currentName }) });
    setMessage(response.ok ? "Perubahan profil tersimpan." : "Profil belum dapat disimpan.");
  }
  return <section className="account-card personal-card"><div className="account-section-title"><div><h2>Detail personal</h2><p>Informasi ini digunakan untuk akunmu.</p></div></div><form onSubmit={save} className="account-form"><label>Nama lengkap<input value={currentName} onChange={(event) => setCurrentName(event.target.value)} required maxLength={100} /></label><label>Email address<input value={email} type="email" disabled /></label><div className="account-form-actions"><button className="primary-button" type="submit">Simpan perubahan</button>{message && <span role="status">{message}</span>}</div></form></section>;
}
