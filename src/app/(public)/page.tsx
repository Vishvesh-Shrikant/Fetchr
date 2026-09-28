import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import {
  Heart,
  ShieldCheck,
  Activity,
  Bell,
  BarChart2,
  Users,
  Play
} from "lucide-react";

export const metadata: Metadata = {
  metadataBase: new URL("https://fetchr.com"),
  title: "Fetchr — Smart Pet QR Tags for Pet Parents & Animal NGOs",
  description: "Protect your pet with Fetchr's digital QR tags. Get instant lost-pet alerts, track medical records, and manage NGO adoptions in one unified platform.",
  keywords: ["pet QR tag", "smart pet id", "pet registry", "animal NGO software", "lost pet alerts", "pet medical records"],
  openGraph: {
    title: "Fetchr — Smart Pet QR Tags",
    description: "Protect your pet with Fetchr's digital QR tags. Instant lost-pet alerts and medical record tracking.",
    url: "https://fetchr.com",
    siteName: "Fetchr",
    images: [
      {
        url: "/images/hero-dog.jpg",
        width: 1200,
        height: 630,
        alt: "Fetchr Smart Pet Tag",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Fetchr — Smart Pet QR Tags",
    description: "Protect your pet with Fetchr's digital QR tags. Instant lost-pet alerts and medical record tracking.",
    images: ["/images/hero-dog.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function LandingPage() {
  const session = await getSession();
  if (session) {
    if (session.role === "SUPER_ADMIN") {
      redirect("/superadmin");
    } else {
      redirect("/dashboard");
    }
  }

  return (
    <div style={{ backgroundColor: "#ffffff", minHeight: "calc(100vh - 80px)", overflow: "hidden" }}>
    <div className="landing-hero-flex" style={{ maxWidth: 1400, margin: "2rem auto", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "2rem", padding: "0 2rem" }}>
        {/* Left Column */}
        <div className="landing-hero-left" style={{ flex: "1 1 500px", paddingRight: "2rem" }}>
          
          <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", backgroundColor: "#fff0eb", color: "var(--color-primary)", padding: "0.5rem 1rem", borderRadius: "2rem", fontSize: "0.875rem", fontWeight: 600, marginBottom: "2rem" }}>
            <Heart size={16} />
            For Pet Parents & NGOs
          </div>

          <h1 className="landing-h1" style={{ fontSize: "clamp(3.5rem, 5vw, 5rem)", fontWeight: 900, lineHeight: 1.1, color: "#111827", marginBottom: "1.5rem", letterSpacing: "-0.03em" }}>
            Smart Tags.<br />
            Every Pet.<br />
            <span style={{ color: "var(--color-primary)" }}>Total Safety.</span>
          </h1>

          <p style={{ fontSize: "1.25rem", color: "#6b7280", lineHeight: 1.6, marginBottom: "3rem", maxWidth: 520, fontWeight: 400 }}>
            Whether you're a loving pet parent or a dedicated animal welfare organisation, Fetchr keeps pets safe, connected, and healthy with unique digital QR profiles.
          </p>

          <div className="landing-features" style={{ display: "flex", gap: "1.5rem", marginBottom: "3.5rem", flexWrap: "wrap", maxWidth: 500, justifyContent: "space-between" }}>
            {[
              { icon: <ShieldCheck size={24} strokeWidth={1.5} />, label: "DIGITAL\nPROFILES" },
              { icon: <Activity size={24} strokeWidth={1.5} />, label: "HEALTH & VAX" },
              { icon: <Bell size={24} strokeWidth={1.5} />, label: "LOST &\nFOUND" },
              { icon: <BarChart2 size={24} strokeWidth={1.5} />, label: "RECORDS" },
              { icon: <Users size={24} strokeWidth={1.5} />, label: "COMMUNITY" },
            ].map((feature, i) => (
              <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.75rem", flex: 1 }}>
                <div style={{ width: 56, height: 56, borderRadius: "50%", border: "1px solid #ffedd5", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--color-primary)" }}>
                  {feature.icon}
                </div>
                <span style={{ fontSize: "0.65rem", fontWeight: 700, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.05em", textAlign: "center", lineHeight: 1.3, whiteSpace: "pre-line" }}>
                  {feature.label}
                </span>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", gap: "1.25rem", alignItems: "center", flexWrap: "wrap", marginBottom: "2.5rem" }}>
            <Link href="/auth/register" className="btn btn-primary" style={{ padding: "1rem 2.5rem", fontSize: "1.125rem", borderRadius: "2.5rem", boxShadow: "0 10px 25px -5px rgba(249, 115, 22, 0.4)", textDecoration: "none" }}>
              Get Started Free
            </Link>
            <button className="btn btn-secondary" style={{ padding: "1rem 2.5rem", fontSize: "1.125rem", borderRadius: "2.5rem", border: "2px solid #111827", color: "#111827", display: "flex", alignItems: "center", gap: "0.75rem", backgroundColor: "transparent", fontWeight: 600 }}>
              <Play size={20} fill="#111827" />
              Watch Demo
            </button>
          </div>

          <div style={{ fontSize: "0.875rem", color: "#9ca3af" }}>
            Trusted by <strong style={{ color: "#4b5563" }}>10,000+</strong> pet parents and <strong style={{ color: "#4b5563" }}>500+</strong> organisations
          </div>
        </div>

        {/* Right Column */}
        <div className="landing-hero-right" style={{ flex: "1 1 500px", position: "relative", display: "flex", justifyContent: "flex-end" }}>
          <div style={{ position: "relative", width: "100%", maxWidth: 650, aspectRatio: "4/5", borderRadius: "3rem", overflow: "hidden", zIndex: 1 }}>
            <Image
              src="/images/hero-dog.jpg"
              alt="Golden retriever with QR tag"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              style={{ objectFit: "cover", objectPosition: "center" }}
              priority
              quality={90}
            />
          </div>
          
          {/* Floating SCAN ME Card */}
          <div className="landing-scan-card" style={{ position: "absolute", bottom: "-1.5rem", left: "-3rem", backgroundColor: "#ffffff", padding: "1.5rem", borderRadius: "1.5rem", boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)", display: "flex", alignItems: "center", gap: "1rem", maxWidth: 300, zIndex: 10 }}>
            <div style={{ flexShrink: 0 }}>
              <img 
                src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=FetchrSecureQR" 
                alt="Dummy QR Code" 
                style={{ width: 72, height: 72, display: "block", borderRadius: "0.5rem" }} 
              />
            </div>
            <div>
              <div style={{ fontWeight: 900, fontSize: "1.125rem", color: "#111827", marginBottom: "0.25rem", letterSpacing: "-0.02em" }}>SCAN ME</div>
              <div style={{ fontSize: "0.75rem", color: "#6b7280", lineHeight: 1.4 }}>If found, please scan this QR code to help me get home.</div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
