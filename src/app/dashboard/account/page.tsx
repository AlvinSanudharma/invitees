import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { AccountForm } from "@/components/account-form";

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const subscription = await prisma.subscription.findFirst({ where: { userId: user.id, status: "ACTIVE" }, orderBy: { endsAt: "desc" }, include: { plan: true } });
  const used = await prisma.invitation.count({ where: { ownerId: user.id, status: { not: "ARCHIVED" } } });
  const limit = subscription?.plan.maxActiveInvitations ?? 0;
  const percentage = limit ? Math.min(100, Math.round((used / limit) * 100)) : 0;
  const joined = user.createdAt.toLocaleDateString("id-ID", { month: "short", year: "numeric" });
  return <div className="account-page"><div className="account-heading"><div><p className="eyebrow">PENGATURAN AKUN</p><h1>Account</h1><p>Kelola profil dan penggunaan akunmu.</p></div></div>
    <section className="account-profile account-card"><div className="account-avatar-large">{(user.name || user.email).slice(0, 1).toUpperCase()}</div><div className="account-profile-copy"><h2>{user.name || "Pengguna Invitees"}</h2><p>{user.email}</p><div className="account-badges"><span className="badge-primary">{subscription ? subscription.plan.name : "Free"}</span><span className="badge-muted">Bergabung {joined}</span></div></div><span className="account-role">{user.role === "USER" ? "Member" : "Admin"}</span></section>
    <section className="account-card subscription-card"><div className="account-section-title"><div><span className="section-icon">▣</span><h2>Subscription &amp; Kuota</h2></div><span className={`status-pill ${subscription ? "status-active" : "status-muted"}`}>{subscription ? "● Aktif" : "● Belum berlangganan"}</span></div><div className="subscription-body"><div className="plan-row"><div><p className="field-caption">Paket saat ini</p><h3>{subscription?.plan.name ?? "Free"}</h3><p className="subscription-renew">{subscription ? `Maksimal ${subscription.plan.maxActiveInvitations} undangan aktif` : "Mulai dengan paket pilihanmu"}</p></div><button className="primary-button" type="button">Kelola paket</button></div><div className="quota-block"><div className="quota-label"><div><p className="field-caption">Kuota undangan aktif</p><strong>{used} <small>/ {limit || "—"} digunakan</small></strong></div><b>{percentage}%</b></div><div className="progress-track"><div className="progress-value" style={{ width: `${percentage}%` }} /></div><p className="quota-note">{limit ? <>Kamu masih bisa membuat <strong>{Math.max(0, limit - used)} undangan</strong> pada paket saat ini.</> : <>Pilih paket untuk mulai membuat undangan digital.</>}</p></div></div></section>
    <AccountForm name={user.name ?? ""} email={user.email} />
  </div>;
}
