import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "SEHAT SATHI - Smart Family Health & Emergency Companion by Team Titans",
  description: "AI-powered prescription scanner, multi-member family dashboard, offline emergency triage, and dynamic medicine reminders by Team Titans.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-slate-950 text-slate-100 antialiased font-sans selection:bg-teal-500 selection:text-slate-950 min-h-screen">
        {children}
      </body>
    </html>
  );
}
