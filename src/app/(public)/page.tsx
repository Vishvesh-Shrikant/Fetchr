import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  Zap,
  ShieldCheck,
  FileSpreadsheet,
  QrCode,
  Bell,
  Globe,
  PawPrint,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Fetchr — Smart Pet QR Tags for Pet Parents & Animal NGOs",
  description:
    "Register your pet, link a QR tag, and get instant lost-pet alerts. Fetchr is the modern platform for Pet Parents and Animal Rescue Organisations.",
};

const features = [
  {
    icon: <QrCode size={28} />,
    title: "Instant QR Scans",
    desc: "Anyone who scans your pet's tag immediately sees their profile, owner contact, and medical status — no app required.",
  },
  {
    icon: <ShieldCheck size={28} />,
    title: "Medical Tracking",
    desc: "Record rabies vaccinations, sterilisation dates, and more. Always have your pet's health history at your fingertips.",
  },
  {
    icon: <FileSpreadsheet size={28} />,
    title: "NGO Bulk Imports",
    desc: "Animal rescue organisations can onboard hundreds of pets at once via Excel import — with automatic QR generation.",
  },
  {
    icon: <Bell size={28} />,
    title: "Lost Pet Alerts",
    desc: "Mark a pet as LOST and instantly notify the owner when a finder scans the QR tag with their location.",
  },
  {
    icon: <Globe size={28} />,
    title: "Public Pet Profiles",
    desc: "Each pet gets a beautiful, shareable public profile page accessible to anyone via a short link or QR code.",
  },
  {
    icon: <Zap size={28} />,
    title: "Powerful Admin Tools",
    desc: "Super admins can manage all users, bulk-generate QR codes, and monitor the entire platform from one dashboard.",
  },
];

const stats = [
  { value: "10,000+", label: "Pets Registered" },
  { value: "500+", label: "NGOs Onboarded" },
  { value: "98%", label: "QR Scan Success Rate" },
  { value: "< 2 min", label: "Avg. Lost Pet Alert Time" },
];

export default function LandingPage() {
  return (
    <>
      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <section
        style={{
          background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)",
          padding: "6rem 1.5rem",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Background decoration */}
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "radial-gradient(ellipse at 20% 50%, rgba(79,70,229,0.15) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(6,182,212,0.1) 0%, transparent 50%)",
          }}
        />
        <div style={{ maxWidth: 1100, margin: "0 auto", textAlign: "center", position: "relative" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              backgroundColor: "rgba(79,70,229,0.2)",
              border: "1px solid rgba(79,70,229,0.4)",
              color: "#a5b4fc",
              fontSize: "0.8125rem",
              fontWeight: 600,
              padding: "0.375rem 1rem",
              marginBottom: "2rem",
              letterSpacing: "0.05em",
              textTransform: "uppercase",
            }}
          >
            <PawPrint size={14} />
            Smart Pet Management Platform
          </div>

          <h1
            style={{
              fontSize: "clamp(2.5rem, 6vw, 4.5rem)",
              fontWeight: 900,
              color: "#f1f5f9",
              marginBottom: "1.5rem",
              lineHeight: 1.1,
              letterSpacing: "-0.03em",
            }}
          >
            Every Pet Deserves
            <br />
            <span
              style={{
                background: "linear-gradient(135deg, #818cf8, #06b6d4)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              a Digital Identity
            </span>
          </h1>

          <p
            style={{
              fontSize: "1.25rem",
              color: "#94a3b8",
              maxWidth: 640,
              margin: "0 auto 3rem",
              lineHeight: 1.7,
            }}
          >
            Fetchr links physical QR tags to living pet profiles — complete with medical records,
            owner contacts, and instant lost-pet alerts. Built for Pet Parents and Animal NGOs alike.
          </p>

          <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
            <Link
              href="/auth/register"
              className="btn btn-primary btn-lg"
              id="hero-register-cta"
              style={{ fontSize: "1rem" }}
            >
              <PawPrint size={18} />
              Register Your Pet Free
            </Link>
            <Link
              href="/auth/register"
              id="hero-ngo-cta"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5rem",
                padding: "0.875rem 2rem",
                fontSize: "1rem",
                fontWeight: 600,
                color: "#94a3b8",
                border: "1px solid rgba(255,255,255,0.15)",
                textDecoration: "none",
                transition: "all 0.15s ease",
                backgroundColor: "rgba(255,255,255,0.05)",
              }}
            >
              <FileSpreadsheet size={18} />
              I&apos;m an NGO / Organisation
            </Link>
          </div>
        </div>
      </section>

      {/* ── Stats Bar ────────────────────────────────────────────────────────── */}
      <section
        style={{
          backgroundColor: "var(--color-surface)",
          borderBottom: "1px solid var(--color-border)",
          padding: "2rem 1.5rem",
        }}
      >
        <div
          style={{
            maxWidth: 1100,
            margin: "0 auto",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "2rem",
            textAlign: "center",
          }}
        >
          {stats.map((s) => (
            <div key={s.label}>
              <div
                style={{
                  fontSize: "2rem",
                  fontWeight: 900,
                  color: "var(--color-primary)",
                  letterSpacing: "-0.03em",
                }}
              >
                {s.value}
              </div>
              <div style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", marginTop: "0.25rem" }}>
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features Grid ─────────────────────────────────────────────────── */}
      <section style={{ padding: "5rem 1.5rem", backgroundColor: "var(--color-bg)" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "3.5rem" }}>
            <h2
              style={{
                fontSize: "clamp(1.75rem, 4vw, 2.75rem)",
                fontWeight: 800,
                color: "var(--color-text)",
                marginBottom: "1rem",
              }}
            >
              Everything you need, nothing you don&apos;t
            </h2>
            <p style={{ fontSize: "1.125rem", color: "var(--color-text-muted)", maxWidth: 560, margin: "0 auto" }}>
              A complete ecosystem for managing animal welfare — from the moment a tag is printed to a successful reunion.
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
              gap: "0",
              border: "1px solid var(--color-border)",
            }}
          >
            {features.map((f, i) => (
              <div
                key={f.title}
                style={{
                  padding: "2.5rem 2rem",
                  borderRight: (i + 1) % 3 !== 0 ? "1px solid var(--color-border)" : "none",
                  borderBottom: i < 3 ? "1px solid var(--color-border)" : "none",
                  transition: "background-color 0.15s ease",
                }}
                className="feature-tile"
              >
                <div
                  style={{
                    width: 52,
                    height: 52,
                    backgroundColor: "var(--color-primary-light)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: "1.25rem",
                    color: "var(--color-primary)",
                  }}
                >
                  {f.icon}
                </div>
                <h3 style={{ fontSize: "1.125rem", fontWeight: 700, marginBottom: "0.75rem" }}>{f.title}</h3>
                <p style={{ fontSize: "0.9375rem", color: "var(--color-text-muted)", lineHeight: 1.7 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ────────────────────────────────────────────────────── */}
      <section
        style={{
          backgroundColor: "var(--color-primary)",
          padding: "5rem 1.5rem",
          textAlign: "center",
        }}
      >
        <div style={{ maxWidth: 700, margin: "0 auto" }}>
          <h2
            style={{
              fontSize: "clamp(1.75rem, 4vw, 2.5rem)",
              fontWeight: 800,
              color: "#ffffff",
              marginBottom: "1rem",
            }}
          >
            Ready to give your pet a digital safety net?
          </h2>
          <p style={{ fontSize: "1.125rem", color: "rgba(255,255,255,0.8)", marginBottom: "2.5rem" }}>
            Join thousands of pet parents and NGOs who trust Fetchr every day.
          </p>
          <Link
            href="/auth/register"
            id="cta-bottom-register"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              padding: "1rem 2.5rem",
              backgroundColor: "#ffffff",
              color: "var(--color-primary)",
              fontWeight: 700,
              fontSize: "1rem",
              textDecoration: "none",
              transition: "transform 0.15s ease, box-shadow 0.15s ease",
            }}
          >
            <PawPrint size={20} />
            Create Free Account
          </Link>
        </div>
      </section>
    </>
  );
}
