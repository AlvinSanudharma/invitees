import { SignOutButton } from "@/components/sign-out-button";
import { getCurrentUser } from "@/lib/current-user";
import { redirect } from "next/navigation";

export default async function Home() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  return (
    <main className="home-page">
      <div className="home-card">
        <h1>Invitees</h1>
        <p>Platform undangan digital pernikahan Indonesia.</p>
        <SignOutButton />
      </div>
    </main>
  );
}
