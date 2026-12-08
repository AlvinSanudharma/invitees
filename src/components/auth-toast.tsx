"use client";

import { useEffect } from "react";

export type AuthToastState = {
  type: "success" | "error";
  message: string;
};

type AuthToastProps = {
  toast: AuthToastState | null;
  onClose: () => void;
};

export function AuthToast({ toast, onClose }: AuthToastProps) {
  useEffect(() => {
    if (!toast) return;

    const timeout = window.setTimeout(onClose, 4500);
    return () => window.clearTimeout(timeout);
  }, [toast, onClose]);

  if (!toast) return null;

  return (
    <div className={`auth-toast auth-toast-${toast.type}`} role={toast.type === "error" ? "alert" : "status"}>
      <span className="auth-toast-icon" aria-hidden="true">{toast.type === "success" ? "✓" : "!"}</span>
      <span>{toast.message}</span>
      <button type="button" className="auth-toast-close" onClick={onClose} aria-label="Close notification">×</button>
    </div>
  );
}
