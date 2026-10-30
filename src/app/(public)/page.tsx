import type { Metadata } from "next";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import {
  Heart,
  ShieldCheck,
  Activity,
  Bell,
  BarChart2,
  Users,
  Play,
  Star,
  QrCode,
  ShoppingBag,
  HeartHandshake,
  ArrowRight,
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

import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { PetQRPreview } from "./PetQRPreview";

const steps = [
  {
    n: "01",
    icon: ShoppingBag,
    title: "Get your tag",
    body: "Order a durable, waterproof Fetchr tag or receive one from your shelter. Every tag has a unique QR.",
  },
  {
    n: "02",
    icon: QrCode,
    title: "Scan & link",
    body: "Scan the tag, create your pet's profile with medical notes, vaccines and contact details in minutes.",
  },
  {
    n: "03",
    icon: HeartHandshake,
    title: "Get home safe",
    body: "Anyone who finds your pet scans the tag, sees what matters and reaches you instantly - no app needed.",
  },
];

const features = [
  { icon: ShieldCheck, label: "Digital Profiles" },
  { icon: Activity, label: "Health & Vax" },
  { icon: Bell, label: "Lost & Found" },
  { icon: BarChart2, label: "Records" },
  { icon: Users, label: "Community" },
];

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
    <div className="overflow-hidden bg-white font-sans text-zinc-900">
      {/* ───────── Hero Bento ───────── */}
      <section className="mx-auto max-w-[1280px] px-4 pb-16 pt-8 sm:px-6 sm:pt-12 lg:px-8 lg:pt-16">
        <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-12">
          {/* Value prop */}
          <div className="relative overflow-hidden rounded-3xl border border-zinc-200 bg-white p-6 sm:p-10 lg:col-span-7 lg:p-12 shadow-sm">
            <div className="relative">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-sm font-semibold text-brand-700">
                <Heart size={14} /> For Pet Parents &amp; NGOs
              </div>

              <h1 className="font-heading text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl xl:text-7xl">
                Smart Tags.
                <br />
                Every Pet.
                <br />
                <span className="text-brand-500">
                  Total Safety.
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-base text-zinc-600 sm:text-lg">
                Whether you&apos;re a loving pet parent or a dedicated animal welfare organisation, Fetchr keeps pets
                safe, connected, and healthy with unique digital QR profiles.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/auth/register"
                  className="inline-flex h-12 items-center justify-center rounded-[3px] bg-brand-500 px-8 text-base font-semibold text-white shadow-sm transition-all hover:bg-brand-600"
                >
                  Get Started Free
                </Link>
                <a
                  href="#how-it-works"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-[3px] border border-zinc-300 bg-white px-8 text-base font-semibold text-zinc-900 shadow-sm transition-colors hover:bg-zinc-50"
                >
                  <Play size={16} className="fill-zinc-900" /> See how it works
                </a>
              </div>

              <div id="features" className="mt-10 flex flex-wrap gap-2">
                {features.map(({ icon: Icon, label }) => (
                  <span
                    key={label}
                    className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3.5 py-1.5 text-sm font-medium text-zinc-700"
                  >
                    <Icon size={15} className="text-brand-500" />
                    {label}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive QR profile preview */}
          <div className="relative flex items-center justify-center overflow-hidden rounded-3xl border border-zinc-200 bg-brand-50/50 px-4 py-10 sm:px-6 lg:col-span-5 shadow-sm">
            <div className="relative w-full">
              <PetQRPreview />
            </div>
          </div>

          {/* Social proof */}
          <div className="rounded-3xl border border-zinc-200 bg-white p-6 sm:p-8 lg:col-span-12 shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="flex -space-x-3">
                {[1, 2, 3, 4].map((i) => (
                  <Avatar key={i} className="h-10 w-10 border-2 border-white shadow-sm">
                    <AvatarImage src={`https://i.pravatar.cc/100?img=${i}`} />
                    <AvatarFallback>U{i}</AvatarFallback>
                  </Avatar>
                ))}
                <div className="z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-brand-500 text-xs font-bold text-white">
                  10k+
                </div>
              </div>
              <div>
                <div className="flex items-center gap-0.5" aria-label="Rated 4.9 out of 5">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star key={i} size={16} className="fill-amber-400 text-amber-400" />
                  ))}
                  <span className="ml-2 text-sm font-bold">4.9</span>
                </div>
                <p className="mt-1 text-sm text-zinc-500">
                  Trusted by <strong className="font-semibold text-zinc-900">10,000+</strong> pet parents and{" "}
                  <strong className="font-semibold text-zinc-900">500+</strong> organisations
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── How it works ───────── */}
      <section id="how-it-works" className="mx-auto max-w-[1280px] scroll-mt-20 px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <span className="inline-block rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-700">
            How it works
          </span>
          <h2 className="mt-4 font-heading text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
            From tag to <span className="text-brand-500">tail wags</span> in three steps.
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 sm:gap-5">
          {steps.map(({ n, icon: Icon, title, body }, idx) => (
            <div
              key={n}
              className="group relative overflow-hidden rounded-3xl border border-zinc-200 bg-white p-6 transition-all hover:-translate-y-1 hover:border-brand-300 hover:shadow-xl hover:shadow-brand-500/10 sm:p-8"
            >
              <span className="absolute right-5 top-3 font-heading text-7xl font-extrabold text-zinc-100 transition-colors group-hover:text-brand-100">
                {n}
              </span>
              <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-brand-200 transition-colors group-hover:bg-brand-500 group-hover:text-white">
                <Icon size={22} />
              </div>
              <h3 className="relative mt-6 font-heading text-xl font-bold">{title}</h3>
              <p className="relative mt-2 text-sm leading-relaxed text-zinc-600">{body}</p>
              {idx < steps.length - 1 && (
                <ArrowRight size={20} className="absolute -right-0 bottom-6 hidden text-zinc-300 md:block" />
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ───────── CTA ───────── */}
      <section className="mx-auto max-w-[1280px] px-4 pb-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-zinc-200 bg-zinc-50 p-8 text-center sm:p-14">
          <h2 className="relative font-heading text-3xl font-extrabold text-zinc-900 sm:text-4xl">
            Give your pet a way home.
          </h2>
          <p className="relative mx-auto mt-3 max-w-lg text-zinc-600">
            Set up a free profile in under two minutes.
          </p>
          <Link
            href="/auth/register"
            className="relative mt-8 inline-flex h-12 items-center justify-center rounded-[3px] bg-brand-500 px-8 font-semibold text-white shadow-sm transition-colors hover:bg-brand-600"
          >
            Get Started Free
          </Link>
        </div>
      </section>
    </div>
  );
}
