import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PawPrint } from "lucide-react";

export const metadata: Metadata = {
  title: "Login & Register",
  description: "Sign in or create a Fetchr account to manage your pets and QR tags.",
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ minHeight: "100vh", display: "flex" }}>
      {/* ── Left: Form panel ───────────────────────────────────────────── */}
      <div
        style={{
          flex: "0 0 auto",
          width: "min(480px, 100%)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "3rem 2.5rem",
          backgroundColor: "var(--color-surface)",
          borderRight: "1px solid var(--color-border)",
          overflowY: "auto",
        }}
      >

        {children}
      </div>

      {/* ── Right: Visual panel ─────────────────────────────────────────── */}
      <div
        style={{
          flex: 1,
          backgroundColor: "var(--color-primary)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "3rem",
          position: "relative",
          overflow: "hidden",
        }}
        className="auth-visual-panel"
      >
        <div style={{ position: "relative", textAlign: "center", maxWidth: 420 }}>
          <div style={{ marginBottom: "2rem", display: "flex", justifyContent: "center" }}>
            <Image
              src="/images/Fetchr-White.png"
              alt="Fetchr Logo White"
              width={120}
              height={36}
              style={{ width: "auto", height: "auto", objectFit: "contain", filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.1))" }}
              priority
            />
          </div>
          <h2
            style={{
              fontSize: "1.5rem",
              fontWeight: 800,
              color: "#ffffff",
              marginBottom: "1rem",
              letterSpacing: "-0.03em",
            }}
          >
            Every scan tells a story.
          </h2>
          <p style={{ fontSize: "0.9375rem", color: "rgba(255, 255, 255, 0.9)", lineHeight: 1.8 }}>
            Fetchr connects a simple QR tag to a complete digital identity for your pet — medical history,
            owner contacts, and real-time lost alerts.
          </p>

        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .auth-visual-panel { display: none !important; }
        }
      `}</style>
    </div>
  );
}
