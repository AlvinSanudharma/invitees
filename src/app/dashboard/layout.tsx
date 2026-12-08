import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { getCurrentUser } from "@/lib/current-user";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");
  return <DashboardShell name={user.name ?? "Pengguna"} isAdmin={user.role !== "USER"}>{children}</DashboardShell>;
}
