"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { AuthToast, AuthToastState } from "@/components/auth-toast";

type IconName = "arrow-right" | "eye" | "eye-off" | "lock" | "mail" | "mail-open" | "quote";

function Icon({ name, className = "" }: { name: IconName; className?: string }) {
  const common = {
    className: `sign-in-icon ${className}`,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  const paths: Record<IconName, React.ReactNode> = {
    "arrow-right": <><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></>,
    eye: <><path d="M2.06 12.35a1 1 0 0 1 0-.7C3.2 8.16 7.16 5 12 5s8.8 3.16 9.94 6.65a1 1 0 0 1 0 .7C20.8 15.84 16.84 19 12 19s-8.8-3.16-9.94-6.65Z" /><circle cx="12" cy="12" r="3" /></>,
    "eye-off": <><path d="m3 3 18 18" /><path d="M10.58 10.58a2 2 0 0 0 2.83 2.83" /><path d="M9.36 5.37A10.6 10.6 0 0 1 12 5c4.84 0 8.8 3.16 9.94 6.65a1 1 0 0 1 0 .7 10.7 10.7 0 0 1-4.01 4.75" /><path d="M6.61 6.61A10.7 10.7 0 0 0 2.06 11.65a1 1 0 0 0 0 .7C3.2 15.84 7.16 19 12 19a10.7 10.7 0 0 0 3.39-.55" /></>,
    lock: <><rect width="16" height="11" x="4" y="11" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></>,
    mail: <><rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></>,
    "mail-open": <><path d="M3 9.5 12 4l9 5.5" /><path d="M5 8.3V19h14V8.3" /><path d="m5 19 4-6h6l4 6" /></>,
    quote: <><path d="M3 21c3 0 5-2 5-5V8H3v5h3" /><path d="M14 21c3 0 5-2 5-5V8h-5v5h3" /></>,
  };

  return <svg {...common}>{paths[name]}</svg>;
}

export default function SignInPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [toast, setToast] = useState<AuthToastState | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("registered") === "1") {
      setToast({ type: "success", message: "Account created successfully. Please login to continue." });
      window.history.replaceState({}, "", window.location.pathname);
    } else if (params.get("loggedOut") === "1") {
      setToast({ type: "success", message: "You have been logged out successfully. Please login to continue." });
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setToast(null);
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/sign-in", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json() as { message?: string };

      if (!response.ok) {
        setToast({ type: "error", message: data.message ?? "Failed to sign in. Please try again." });
        return;
      }

      router.push("/");
    } catch {
      setToast({ type: "error", message: "Failed to sign in. Please check your connection and try again." });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="sign-in-page">
      <section className="sign-in-hero" aria-label="Invitees introduction">
        <img
          src="https://images.unsplash.com/photo-1519225421980-715cb0215aed?q=80&w=2070&auto=format&fit=crop"
          alt="Wedding couple"
          className="sign-in-hero-image"
        />
        <div className="sign-in-hero-overlay" />
        <div className="sign-in-hero-copy">
          <div className="sign-in-quote-card">
            <Icon name="quote" className="sign-in-quote-icon" />
            <h2>Create unforgettable digital experiences for your special day.</h2>
            <p>Manage your guest list, track RSVPs, and design beautiful invitations all in one place.</p>
          </div>
        </div>
      </section>

      <section className="sign-in-panel">
        <div className="sign-in-decoration" aria-hidden="true" />
        <div className="sign-in-content">
          <header className="sign-in-header">
            <div className="sign-in-logo" aria-hidden="true"><Icon name="mail-open" /></div>
            <h1>Welcome back</h1>
            <p>Please enter your details to sign in to your account.</p>
          </header>

          <form className="sign-in-form" onSubmit={handleSubmit}>
            <div className="sign-in-field">
              <label htmlFor="inputEmail">Email address</label>
              <div className="sign-in-input-wrap">
                <Icon name="mail" className="sign-in-input-icon" />
                <input id="inputEmail" name="email" type="email" placeholder="name@example.com" autoComplete="email" required />
              </div>
            </div>

            <div className="sign-in-field">
              <div className="sign-in-label-row">
                <label htmlFor="inputPassword">Password</label>
                <Link href="/forgot-password">Forgot password?</Link>
              </div>
              <div className="sign-in-input-wrap">
                <Icon name="lock" className="sign-in-input-icon" />
                <input id="inputPassword" name="password" type={showPassword ? "text" : "password"} placeholder="••••••••" autoComplete="current-password" required />
                <button
                  type="button"
                  className="sign-in-password-toggle"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  <Icon name={showPassword ? "eye-off" : "eye"} />
                </button>
              </div>
            </div>

            <label className="sign-in-remember">
              <input type="checkbox" name="remember" />
              <span>Remember me for 30 days</span>
            </label>

            <button type="submit" className="sign-in-submit" disabled={isSubmitting} aria-busy={isSubmitting}>
              <span>{isSubmitting ? "Signing in..." : "Sign In"}</span>
              <Icon name="arrow-right" />
            </button>

            <div className="sign-in-divider" aria-hidden="true"><span /> <strong>OR</strong> <span /></div>

            <button type="button" className="sign-in-google" onClick={() => setToast({ type: "error", message: "Failed to sign in with Google. This option is not available yet." })}>
              <span className="sign-in-google-mark" aria-hidden="true">G</span>
              Sign in with Google
            </button>
          </form>

          <p className="sign-in-footer">Don&apos;t have an account? <Link href="/sign-up">Sign up for free</Link></p>
        </div>
      </section>
      <AuthToast toast={toast} onClose={() => setToast(null)} />
    </main>
  );
}
