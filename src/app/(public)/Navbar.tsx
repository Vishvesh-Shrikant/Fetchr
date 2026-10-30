"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

const links = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#features", label: "Features" },
  { href: "/contact", label: "Contact" },
];

export function PublicNavbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Close mobile menu on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <>
      <nav className="sticky top-0 z-50 border-b border-zinc-200 bg-white/90 backdrop-blur-md transition-colors">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex h-full items-center py-3" aria-label="Fetchr home" onClick={closeMenu}>
            <Image
              src="/images/Fetchr-Orange.png"
              alt="Fetchr Logo"
              width={180}
              height={64}
              className="block h-full w-auto object-contain"
              priority
            />
          </Link>

          {/* Desktop nav */}
          <div className="hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="rounded-full px-4 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
              >
                {l.label}
              </Link>
            ))}
          </div>

          <div className="hidden items-center gap-2 md:flex">
            <Link
              href="/auth/login"
              className="rounded-[3px] px-4 py-2 text-sm font-semibold text-zinc-700 transition-colors hover:bg-zinc-100"
            >
              Login
            </Link>
            <Link
              href="/auth/register"
              className="rounded-[3px] bg-brand-500 px-5 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-brand-600"
            >
              Get Started Free
            </Link>
          </div>

          {/* Mobile hamburger */}
          <button
            className="flex h-10 w-10 items-center justify-center rounded-[3px] border border-zinc-200 bg-zinc-50 text-zinc-800 transition-colors hover:bg-zinc-100 active:scale-95 md:hidden"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Mobile dropdown menu bar */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2, ease: "easeInOut" }}
              className="relative z-50 flex flex-col gap-2 border-t border-zinc-200 bg-white px-5 py-5 shadow-2xl md:hidden"
            >
              <div className="flex flex-col gap-1">
                {links.map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    onClick={closeMenu}
                    onTouchEnd={closeMenu}
                    className="rounded-xl px-4 py-3 text-base font-semibold text-zinc-800 transition-colors hover:bg-zinc-50 active:bg-zinc-100"
                  >
                    {l.label}
                  </Link>
                ))}
              </div>
              <div className="mt-2 flex flex-col gap-2 pt-3 border-t border-zinc-100">
                <Link
                  href="/auth/login"
                  onClick={closeMenu}
                  onTouchEnd={closeMenu}
                  className="rounded-[3px] border border-zinc-200 bg-zinc-50 py-3 text-center text-sm font-semibold text-zinc-800 transition-colors hover:bg-zinc-100 active:bg-zinc-200"
                >
                  Login
                </Link>
                <Link
                  href="/auth/register"
                  onClick={closeMenu}
                  onTouchEnd={closeMenu}
                  className="rounded-[3px] bg-brand-500 py-3 text-center text-sm font-semibold text-white shadow-sm transition-all hover:bg-brand-600 active:scale-[0.99]"
                >
                  Get Started Free
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Backdrop overlay that closes mobile menu on touch or click */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeMenu}
            onTouchStart={closeMenu}
            aria-hidden="true"
            className="fixed inset-0 top-16 z-40 bg-black/40 backdrop-blur-xs md:hidden"
          />
        )}
      </AnimatePresence>
    </>
  );
}
