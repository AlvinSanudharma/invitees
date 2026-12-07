import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Invitees",
  description: "Platform undangan digital pernikahan Indonesia",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
