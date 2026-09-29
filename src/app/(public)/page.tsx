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

import * as motion from "framer-motion/client";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";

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
    <div className="bg-white min-h-[calc(100vh-80px)] overflow-hidden">
      <div className="max-w-[1400px] mx-auto flex flex-wrap items-center gap-8 py-16 px-8">
        
        {/* Left Column */}
        <div className="flex-1 min-w-[300px] lg:min-w-[500px] pr-0 lg:pr-8">
          
          <div className="inline-flex items-center gap-2 rounded-full bg-orange-100 px-3 py-1 text-sm font-medium text-orange-600 mb-8">
            <Heart size={16} />
            For Pet Parents & NGOs
          </div>

          <h1 className="text-5xl font-extrabold tracking-tight lg:text-6xl leading-none text-gray-900 mb-6">
            Smart Tags.<br />
            Every Pet.<br />
            <span className="text-[#fb5e29]">Total Safety.</span>
          </h1>

          <p className="max-w-[600px] text-gray-500 text-lg mb-8">
            Whether you're a loving pet parent or a dedicated animal welfare organisation, Fetchr keeps pets safe, connected, and healthy with unique digital QR profiles.
          </p>

          <div className="flex flex-wrap gap-4 mt-6 mb-10">
            {[
              { icon: <ShieldCheck size={18} className="text-[#fb5e29]" />, label: "Digital Profiles" },
              { icon: <Activity size={18} className="text-[#fb5e29]" />, label: "Health & Vax" },
              { icon: <Bell size={18} className="text-[#fb5e29]" />, label: "Lost & Found" },
              { icon: <BarChart2 size={18} className="text-[#fb5e29]" />, label: "Records" },
              { icon: <Users size={18} className="text-[#fb5e29]" />, label: "Community" },
            ].map((feature, i) => (
              <div key={i} className="rounded-full border border-gray-200 px-4 py-2 text-sm bg-gray-50 flex items-center gap-2 font-medium text-gray-700">
                {feature.icon}
                {feature.label}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-5 mb-10">
            <Link href="/auth/register" className={buttonVariants({ variant: "default", size: "lg", className: "px-8 py-6 text-lg rounded-full" })}>
              Get Started Free
            </Link>
            <button className={buttonVariants({ variant: "outline", size: "lg", className: "px-8 py-6 text-lg rounded-full flex items-center gap-2 border-gray-900 text-gray-900 hover:bg-gray-100" })}>
              <Play size={20} className="fill-gray-900" />
              Watch Demo
            </button>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex -space-x-3">
              <Avatar className="border-2 border-white shadow-sm w-9 h-9">
                <AvatarImage src="https://i.pravatar.cc/100?img=1" />
                <AvatarFallback>U1</AvatarFallback>
              </Avatar>
              <Avatar className="border-2 border-white shadow-sm w-9 h-9">
                <AvatarImage src="https://i.pravatar.cc/100?img=2" />
                <AvatarFallback>U2</AvatarFallback>
              </Avatar>
              <Avatar className="border-2 border-white shadow-sm w-9 h-9">
                <AvatarImage src="https://i.pravatar.cc/100?img=3" />
                <AvatarFallback>U3</AvatarFallback>
              </Avatar>
              <Avatar className="border-2 border-white shadow-sm w-9 h-9">
                <AvatarImage src="https://i.pravatar.cc/100?img=4" />
                <AvatarFallback>U4</AvatarFallback>
              </Avatar>
            </div>
            <div className="text-sm text-gray-500">
              Trusted by <strong className="text-gray-900 font-semibold">10,000+</strong> pet parents and <strong className="text-gray-900 font-semibold">500+</strong> organisations
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="flex-1 min-w-[300px] lg:min-w-[500px] relative flex justify-end mt-12 lg:mt-0">
          <div className="relative w-full max-w-[650px] aspect-[4/5] rounded-3xl overflow-hidden z-10 shadow-2xl">
            <Image
              src="/images/hero-dog.jpg"
              alt="Golden retriever with QR tag"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover rounded-3xl shadow-2xl"
              priority
              quality={90}
            />
          </div>
          
          {/* Floating SCAN ME Card */}
          <motion.div 
            animate={{ y: [0, -10, 0] }} 
            transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            className="absolute bottom-[-20px] left-[-20px] md:left-[-40px] bg-white p-4 rounded-xl shadow-xl z-20 flex items-center gap-4 border border-gray-100"
          >
            <div className="shrink-0">
              <img 
                src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=FetchrSecureQR" 
                alt="Dummy QR Code" 
                className="w-[72px] h-[72px] block rounded-lg border border-gray-100" 
              />
            </div>
            <div className="flex flex-col gap-1 pr-2">
              <div className="inline-block bg-[#fb5e29] text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full w-fit mb-1">
                SCAN ME
              </div>
              <div className="text-sm text-gray-600 leading-tight max-w-[140px] font-medium">
                If found, scan this code to help me get home.
              </div>
            </div>
          </motion.div>
        </div>

      </div>
    </div>
  );
}
