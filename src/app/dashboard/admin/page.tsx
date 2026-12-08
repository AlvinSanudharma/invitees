import { redirect } from "next/navigation";
import { AdminCatalog } from "@/components/admin-catalog";
import { getCurrentUser } from "@/lib/current-user";

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user || (user.role !== "CONTENT_ADMIN" && user.role !== "OPERATIONS_ADMIN")) redirect("/dashboard");
  return <AdminCatalog />;
}
