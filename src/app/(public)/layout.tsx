import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { PublicNavbar } from "./Navbar";

export const metadata: Metadata = {
  title: "Fetchr — Pet QR Tag Management for Pet Parents & NGOs",
  description:
    "Fetchr is the complete pet management platform. Register QR tags, track medical records, and get instant alerts for lost pets.",
};

function Footer() {
  return (
    <footer
      style={{
        borderTop: "1px solid var(--color-border)",
        backgroundColor: "var(--color-surface)",
        padding: "2rem",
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
            style={{ width: "auto", height: 24, objectFit: "contain" }}
          />
        </div>
        <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
          <Link href="/privacy" style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)", textDecoration: "none", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>Privacy Policy</Link>
          <Link href="/terms" style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)", textDecoration: "none", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>Terms of Service</Link>
          <Link href="/contact" style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)", textDecoration: "none", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>Contact</Link>
        </div>
        <p style={{ fontSize: "0.8125rem", color: "var(--color-text-subtle)", fontWeight: 500 }}>
          {String.fromCharCode(169)} {new Date().getFullYear()} Fetchr. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <PublicNavbar />
      <main style={{ flex: 1 }}>{children}</main>
      <Footer />
    </div>
  );
}
