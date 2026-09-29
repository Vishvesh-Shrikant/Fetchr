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
    <footer className="border-t bg-gray-50 p-8">
      <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row items-center md:justify-between gap-6">
        <div className="flex items-center">
          <Image
            src="/images/Fetchr-Orange.png"
            alt="Fetchr Logo"
            width={80}
            height={24}
            className="w-auto h-6 object-contain"
          />
        </div>
        
        <div className="flex flex-col md:flex-row items-center gap-6 text-sm text-gray-500">
          <Link href="/privacy" className="hover:text-gray-900 transition-colors font-medium">Privacy Policy</Link>
          <Link href="/terms" className="hover:text-gray-900 transition-colors font-medium">Terms of Service</Link>
          <Link href="/contact" className="hover:text-gray-900 transition-colors font-medium">Contact</Link>
        </div>
        
        <p className="text-sm text-gray-400 font-medium">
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
