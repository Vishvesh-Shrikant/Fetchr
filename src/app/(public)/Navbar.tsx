"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export function PublicNavbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-md bg-white/70 border-b border-gray-200">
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
            width={180}
            height={64}
            style={{ width: "auto", height: "100%", maxHeight: "64px", objectFit: "contain", display: "block" }}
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
              className={buttonVariants({ variant: "ghost" })}
            >
              Login
            </Link>
            <Link
              href="/auth/register"
              className={buttonVariants({ variant: "default" })}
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
            className={buttonVariants({ variant: "ghost", className: "w-full justify-center" })}
            onClick={() => setMobileMenuOpen(false)}
          >
            Login
          </Link>
          <Link
            href="/auth/register"
            className={buttonVariants({ variant: "default", className: "w-full justify-center" })}
            onClick={() => setMobileMenuOpen(false)}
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
