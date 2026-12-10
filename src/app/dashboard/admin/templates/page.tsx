import { redirect } from "next/navigation";
import { AdminTemplates } from "@/components/admin-templates";
import { getCurrentUser } from "@/lib/current-user";

export default async function AdminTemplatesPage() {
  const user = await getCurrentUser();
  if (!user || (user.role !== "CONTENT_ADMIN" && user.role !== "OPERATIONS_ADMIN")) redirect("/dashboard");
  return <AdminTemplates />;
}
