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
        {/* Logo */}
        <Link
          href="/"
          style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", textDecoration: "none", marginBottom: "3rem" }}
        >
          <PawPrint size={24} color="var(--color-primary)" />
          <span style={{ fontSize: "1.25rem", fontWeight: 800, color: "var(--color-text)", letterSpacing: "-0.03em" }}>
            fetchr
          </span>
        </Link>

        {children}
      </div>

      {/* ── Right: Visual panel ─────────────────────────────────────────── */}
      <div
        style={{
          flex: 1,
          background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 60%, #0c1445 100%)",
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
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "radial-gradient(ellipse at 30% 40%, rgba(79,70,229,0.2) 0%, transparent 60%), radial-gradient(ellipse at 70% 70%, rgba(6,182,212,0.1) 0%, transparent 50%)",
          }}
        />
        <div style={{ position: "relative", textAlign: "center", maxWidth: 420 }}>
          <div
            style={{
              fontSize: "4rem",
              marginBottom: "2rem",
              filter: "drop-shadow(0 0 30px rgba(79,70,229,0.4))",
            }}
          >
            🐾
          </div>
          <h2
            style={{
              fontSize: "2rem",
              fontWeight: 800,
              color: "#f1f5f9",
              marginBottom: "1rem",
              letterSpacing: "-0.03em",
            }}
          >
            Every scan tells a story.
          </h2>
          <p style={{ fontSize: "1.0625rem", color: "#94a3b8", lineHeight: 1.8 }}>
            Fetchr connects a simple QR tag to a complete digital identity for your pet — medical history,
            owner contacts, and real-time lost alerts.
          </p>
          <div style={{ marginTop: "3rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
            {[
              "🔒 Secure, private pet profiles",
              "📋 Full medical record tracking",
              "🔔 Instant lost pet notifications",
              "🏢 NGO bulk import & management",
            ].map((item) => (
              <div
                key={item}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.75rem",
                  padding: "0.75rem 1rem",
                  backgroundColor: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  color: "#cbd5e1",
                  fontSize: "0.9375rem",
                  textAlign: "left",
                }}
              >
                {item}
              </div>
            ))}
          </div>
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
