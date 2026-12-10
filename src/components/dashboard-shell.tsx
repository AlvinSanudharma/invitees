"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

export function DashboardShell({
  children,
  name,
  isAdmin = false,
}: {
  children: React.ReactNode;
  name: string;
  isAdmin?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  async function signOut() {
    await fetch("/api/auth/sign-out", { method: "POST" });
    router.push("/sign-in?loggedOut=1");
  }
  const links = [
    { href: "/dashboard", label: "Katalog", icon: "◈" },
    { href: "/dashboard/account", label: "Account", icon: "○" },
  ];
  return (
    <div className="dashboard-app">
      <aside
        className={`dashboard-sidebar ${open ? "dashboard-sidebar-open" : ""}`}
      >
        <div className="dashboard-brand">
          <span className="dashboard-brand-mark">✦</span>
          <span>Invitees</span>
        </div>
        <nav className="dashboard-nav" aria-label="Navigasi utama">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={pathname === link.href ? "active" : ""}
              onClick={() => setOpen(false)}
            >
              <span>{link.icon}</span>
              {link.label}
            </Link>
          ))}
          {isAdmin && (
            <>
              <Link href="/dashboard/admin" className={pathname === "/dashboard/admin" ? "active" : ""} onClick={() => setOpen(false)}><span>⚙</span>Kelola Kategori</Link>
              <Link href="/dashboard/admin/templates" className={pathname.startsWith("/dashboard/admin/templates") ? "active" : ""} onClick={() => setOpen(false)}><span>▣</span>Master Template</Link>
            </>
          )}
        </nav>
        <div className="dashboard-sidebar-bottom">
          <button type="button" onClick={signOut}>
            ↪ <span>Keluar</span>
          </button>
        </div>
      </aside>
      <div className="dashboard-main-wrap">
        <header className="dashboard-topbar">
          <button
            type="button"
            className="dashboard-menu"
            onClick={() => setOpen(!open)}
            aria-label="Buka navigasi"
          >
            ☰
          </button>
          <div className="dashboard-greeting">
            Selamat datang kembali, <strong>{name || "Pengguna"}</strong>
          </div>
          <Link
            href="/dashboard/account"
            className="dashboard-avatar"
            aria-label="Buka account"
          >
            {(name || "P").slice(0, 1).toUpperCase()}
          </Link>
        </header>
        <main className="dashboard-content">{children}</main>
      </div>
    </div>
  );
}
