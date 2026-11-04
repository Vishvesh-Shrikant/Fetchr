import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Login & Register",
  description: "Sign in or create a Fetchr account to manage your pets and QR tags.",
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="auth-layout-root" style={{ minHeight: "100vh", display: "flex", backgroundColor: "var(--color-surface)" }}>
      {/* ── Left: Form panel (2/3 on large screens, 100% on mobile) ──────── */}
      <div
        className="auth-form-panel"
        style={{
          width: "66.666667%",
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "3rem 2rem",
          backgroundColor: "var(--color-surface)",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: "560px",
            backgroundColor: "#ffffff",
            border: "1px solid var(--color-border)",
            borderRadius: "0.5rem",
            padding: "2.5rem",
            boxShadow: "var(--shadow-card)",
          }}
          className="auth-form-card"
        >
          {children}
        </div>
      </div>

      {/* ── Right: Fixed Brand panel (1/3 on large screens) ─────────────── */}
      <div
        style={{
          position: "fixed",
          top: 0,
          right: 0,
          bottom: 0,
          width: "33.333333%",
          height: "100vh",
          backgroundColor: "var(--color-primary)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "2.5rem",
          overflow: "hidden",
          zIndex: 10,
        }}
        className="auth-visual-panel"
      >
        <div style={{ position: "relative", textAlign: "center", maxWidth: 360, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <div style={{ marginBottom: "2rem", display: "flex", justifyContent: "center" }}>
            <Image
              src="/images/Fetchr-White.png"
              alt="Fetchr Logo White"
              width={160}
              height={48}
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
          .auth-form-panel { width: 100% !important; padding: 1.5rem 1rem !important; }
          .auth-form-card { padding: 1.5rem !important; }
        }
      `}</style>
    </div>
  );
}
