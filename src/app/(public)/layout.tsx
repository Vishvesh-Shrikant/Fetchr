import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";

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
          maxWidth: 1400,
          margin: "0 auto",
          padding: "0 4rem",
          height: 80,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Link href="/" style={{ display: "flex", alignItems: "center", textDecoration: "none" }}>
          <Image
            src="/images/Fetchr-Orange.png"
            alt="Fetchr Logo"
            width={100}
            height={30}
            style={{ width: "auto", height: "auto", objectFit: "contain" }}
            priority
          />
        </Link>
        <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
          <Link href="/auth/login" className="btn btn-secondary" style={{ borderRadius: "2rem", padding: "0.5rem 1.5rem", border: "2px solid var(--color-text)", backgroundColor: "transparent", color: "var(--color-text)" }}>
            Login
          </Link>
          <Link href="/auth/register" className="btn btn-primary" style={{ borderRadius: "2rem", padding: "0.5rem 1.5rem" }}>
            Get Started Free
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
        padding: "2rem 4rem",
      }}
    >
      <div
        style={{
          maxWidth: 1400,
          margin: "0 auto",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <Image
            src="/images/Fetchr-Orange.png"
            alt="Fetchr Logo"
            width={80}
            height={24}
            style={{ width: "auto", height: "auto", objectFit: "contain" }}
          />
        </div>
        <div style={{ display: "flex", gap: "1.5rem" }}>
          {["Privacy Policy", "Terms of Service", "Contact"].map((item) => (
            <Link
              key={item}
              href="#"
              style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", textDecoration: "none", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}
            >
              {item}
            </Link>
          ))}
        </div>
        <p style={{ fontSize: "0.8125rem", color: "var(--color-text-subtle)", fontWeight: 500 }}>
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
