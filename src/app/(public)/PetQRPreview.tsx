"use client";

import { useState } from "react";
import { QrCode, Phone, Syringe, ShieldCheck, Siren, MapPin, Smile, PawPrint } from "lucide-react";
import * as motion from "framer-motion/client";

/**
 * Interactive floating Pet QR Profile preview used in the landing hero.
 * Purely presentational - the "Lost mode" switch only affects this demo.
 */
export function PetQRPreview() {
  const [lost, setLost] = useState(false);

  return (
    <motion.div
      animate={{ y: [0, -10, 0] }}
      transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
      className="relative mx-auto w-full max-w-[340px]"
    >
      <div
        className={`overflow-hidden rounded-3xl border bg-white shadow-xl transition-colors duration-500 ${
          lost ? "border-rose-300" : "border-zinc-200"
        }`}
      >
        {lost && (
          <div className="flex items-center gap-2 bg-rose-600 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white">
            <Siren size={14} className="animate-pulse" /> I&apos;m lost - please help!
          </div>
        )}

        <div className="flex items-center gap-4 p-5">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-brand-500 text-white shadow-inner">
            <PawPrint size={32} />
          </div>
          <div className="min-w-0">
            <p className="font-heading text-xl font-extrabold text-zinc-900">Biscuit</p>
            <p className="truncate text-sm text-zinc-500">Golden Retriever · 3 yrs</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 px-5">
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
            <Smile size={12} /> Friendly
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
            <Syringe size={12} /> Vaccinated
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200">
            <ShieldCheck size={12} /> Microchipped
          </span>
        </div>

        <div className="m-5 flex items-center gap-4 rounded-2xl border border-zinc-200 bg-zinc-50 p-3">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-white ring-1 ring-zinc-200">
            <QrCode size={56} className="text-zinc-900" strokeWidth={1.5} />
          </div>
          <div className="min-w-0">
            <span className="mb-1 inline-block rounded-full bg-brand-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
              Scan me
            </span>
            <p className="text-xs font-medium leading-snug text-zinc-600">
              If found, scan this code to help me get home.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-zinc-200 px-5 py-4">
          <button
            type="button"
            id="landing-lost-toggle"
            role="switch"
            aria-checked={lost}
            onClick={() => setLost((v) => !v)}
            className="group flex items-center gap-2 text-xs font-semibold text-zinc-600"
          >
            <span
              className={`relative h-6 w-11 rounded-full transition-colors ${
                lost ? "bg-rose-500" : "bg-zinc-300"
              }`}
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                  lost ? "left-[22px]" : "left-0.5"
                }`}
              />
            </span>
            Try Lost Mode
          </button>
          <span
            className={`inline-flex items-center gap-1 rounded-[3px] px-3 py-1.5 text-xs font-bold text-white ${
              lost ? "bg-rose-600" : "bg-brand-500"
            }`}
          >
            {lost ? <MapPin size={12} /> : <Phone size={12} />}
            {lost ? "Share location" : "Call owner"}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
