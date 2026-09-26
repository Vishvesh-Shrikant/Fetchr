import type { Metadata } from "next";
import Link from "next/link";
import { PawPrint } from "lucide-react";

export const metadata: Metadata = {
  title: "Fetchr — Pet QR Tag Management for Pet Parents & NGOs",
  description:
    "Fetchr is the complete pet management platform. Register QR tags, track medical records, and get instant alerts for lost pets.",
};

function Navbar() {
  return (
    <nav
      style={{
        borderBottom: "1px solid var(--color-border)",
        backgroundColor: "var(--color-surface)",
        position: "sticky",
        top: 0,
        zIndex: 30,
      }}
    >
      <div
        style={{
          maxWidth: 1200,
          margin: "0 auto",
          padding: "0 1.5rem",
          height: 64,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: "0.5rem", textDecoration: "none" }}>
          <PawPrint size={28} color="var(--color-primary)" />
          <span style={{ fontSize: "1.25rem", fontWeight: 800, color: "var(--color-text)", letterSpacing: "-0.03em" }}>
            fetchr
          </span>
        </Link>
        <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
          <Link href="/auth/login" className="btn btn-secondary btn-sm">
            Log In
          </Link>
          <Link href="/auth/register" className="btn btn-primary btn-sm">
            Get Started
          </Link>
        </div>
      </div>
    </nav>
  );
}

function Footer() {
  return (
    <footer
      style={{
        borderTop: "1px solid var(--color-border)",
        backgroundColor: "var(--color-surface)",
        padding: "2rem 1.5rem",
      }}
    >
      <div
        style={{
          maxWidth: 1200,
          margin: "0 auto",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <PawPrint size={20} color="var(--color-primary)" />
          <span style={{ fontWeight: 700, color: "var(--color-text)" }}>fetchr</span>
        </div>
        <div style={{ display: "flex", gap: "1.5rem" }}>
          {["Privacy Policy", "Terms of Service", "Contact"].map((item) => (
            <Link
              key={item}
              href="#"
              style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", textDecoration: "none" }}
            >
              {item}
            </Link>
          ))}
        </div>
        <p style={{ fontSize: "0.8125rem", color: "var(--color-text-subtle)" }}>
          © {new Date().getFullYear()} Fetchr. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Navbar />
      <main style={{ flex: 1 }}>{children}</main>
      <Footer />
    </div>
  );
}
