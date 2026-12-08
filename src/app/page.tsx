import { SignOutButton } from "@/components/sign-out-button";

export default function Home() {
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
