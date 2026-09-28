"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { Menu, X } from "lucide-react";

export function PublicNavbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
          padding: "0 2rem",
          height: 64,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Link href="/" style={{ display: "flex", alignItems: "center", textDecoration: "none", height: "100%" }}>
          <Image
            src="/images/Fetchr-Orange.png"
            alt="Fetchr Logo"
            width={120}
            height={40}
            style={{ width: "auto", height: 36, objectFit: "contain", display: "block" }}
            priority
          />
        </Link>

        {/* Desktop nav */}
        <div className="public-nav-links" style={{ display: "flex", gap: "1.5rem", alignItems: "center" }}>
          <Link
            href="/"
            style={{ fontWeight: 600, color: "var(--color-text)", textDecoration: "none", fontSize: "0.875rem" }}
          >
            Home
          </Link>
          <div style={{ display: "flex", gap: "0.75rem", alignItems: "center", marginLeft: "1rem" }}>
            <Link
              href="/auth/login"
              className="btn btn-secondary"
              style={{ borderRadius: "2rem", padding: "0.4rem 1.25rem", border: "2px solid var(--color-text)", backgroundColor: "transparent", color: "var(--color-text)", fontSize: "0.875rem" }}
            >
            Login
          </Link>
          <Link
            href="/auth/register"
            className="btn btn-primary"
            style={{ borderRadius: "2rem", padding: "0.4rem 1.25rem", fontSize: "0.875rem" }}
          >
            Get Started Free
          </Link>
          </div>
        </div>

        {/* Mobile hamburger */}
        <button
          className="public-nav-hamburger"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          style={{ display: "none", background: "none", border: "none", cursor: "pointer", padding: "0.5rem", color: "var(--color-text)" }}
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile dropdown menu */}
      {mobileMenuOpen && (
        <div
          style={{
            backgroundColor: "var(--color-surface)",
            borderTop: "1px solid var(--color-border)",
            padding: "1rem 2rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.75rem",
          }}
        >
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            style={{ padding: "0.5rem 0", fontWeight: 600, color: "var(--color-text)", textDecoration: "none", fontSize: "1rem" }}
          >
            Home
          </Link>
          <Link
            href="/auth/login"
            className="btn btn-secondary"
            onClick={() => setMobileMenuOpen(false)}
            style={{ borderRadius: "2rem", justifyContent: "center", border: "2px solid var(--color-text)", backgroundColor: "transparent", color: "var(--color-text)" }}
          >
            Login
          </Link>
          <Link
            href="/auth/register"
            className="btn btn-primary"
            onClick={() => setMobileMenuOpen(false)}
            style={{ borderRadius: "2rem", justifyContent: "center" }}
          >
            Get Started Free
          </Link>
        </div>
      )}

      <style>{`
        @media (max-width: 640px) {
          .public-nav-links { display: none !important; }
          .public-nav-hamburger { display: flex !important; }
        }
      `}</style>
    </nav>
  );
}
