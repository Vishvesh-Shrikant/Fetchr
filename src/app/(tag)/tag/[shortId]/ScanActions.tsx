"use client";

import { useEffect, useState } from "react";
import { Phone, MessageCircle, BellRing, MapPin, Loader2 } from "lucide-react";
import { ReportFoundForm } from "./ReportFoundForm";

interface Props {
  petId: string;
  petName: string;
  isLost: boolean;
  /** Only provided when the contact number is allowed to be revealed (pet is LOST). */
  phone: string | null;
}

export function ScanActions({ petId, petName, isLost, phone }: Props) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [autoLocate, setAutoLocate] = useState(false);
  const [waState, setWaState] = useState<"idle" | "locating">("idle");
  const [waNote, setWaNote] = useState("");

  const canContact = isLost && !!phone;
  const rawDigits = phone?.replace(/[^0-9]/g, "") ?? "";
  const digits =
    rawDigits.length === 10
      ? `91${rawDigits}`
      : rawDigits.length === 11 && rawDigits.startsWith("0")
      ? `91${rawDigits.slice(1)}`
      : rawDigits;

  // Lock body scroll while the sheet is open.
  useEffect(() => {
    document.body.style.overflow = sheetOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [sheetOpen]);

  const openSheet = (locate: boolean) => {
    setAutoLocate(locate);
    setSheetOpen(true);
  };

  const sendWhatsAppLocation = () => {
    const go = (text: string) => {
      window.location.href = `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
    };
    if (!("geolocation" in navigator)) {
      go(`Hi, I found ${petName} (Fetchr tag).`);
      return;
    }
    setWaState("locating");
    setWaNote("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setWaState("idle");
        go(
          `Hi, I found ${petName}! Here is my current location: https://www.google.com/maps?q=${latitude},${longitude}`,
        );
      },
      () => {
        setWaState("idle");
        setWaNote("Location blocked - opening WhatsApp without it.");
        go(`Hi, I found ${petName} (Fetchr tag). I couldn't share GPS - please reply and I'll describe where I am.`);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const big =
    "flex h-14 w-full items-center justify-center gap-2.5 rounded-[3px] text-base font-extrabold transition-transform active:scale-[0.98]";

  return (
    <>
      <div
        className="fixed inset-x-0 bottom-0 z-40 border-t border-zinc-200 bg-white/85 backdrop-blur-md"
        style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      >
        <div className="mx-auto flex max-w-lg flex-col gap-2.5 px-4 pt-3">
          {waNote && <p className="text-center text-xs font-semibold text-amber-700">{waNote}</p>}
          {canContact ? (
            <>
              <a
                href={`tel:${phone}`}
                id="scan-call-owner"
                className={`${big} bg-rose-600 text-white shadow-lg shadow-rose-600/30`}
              >
                <Phone size={22} className="animate-pulse" /> Call Owner Immediately
              </a>
              <button
                type="button"
                id="scan-whatsapp-gps"
                onClick={sendWhatsAppLocation}
                disabled={waState === "locating"}
                className={`${big} bg-[#25D366] text-white disabled:opacity-80`}
              >
                {waState === "locating" ? (
                  <Loader2 size={22} className="animate-spin" />
                ) : (
                  <MessageCircle size={22} />
                )}
                {waState === "locating" ? "Getting your location…" : "Send My GPS Location via WhatsApp"}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                id="scan-notify-owner"
                onClick={() => openSheet(false)}
                className={`${big} bg-rose-600 text-white shadow-lg shadow-rose-600/30 hover:bg-rose-700`}
              >
                <BellRing size={22} /> Alert the Owner
              </button>
              <button
                type="button"
                id="scan-share-gps"
                onClick={() => openSheet(true)}
                className={`${big} border border-zinc-300 bg-white text-zinc-900`}
              >
                <MapPin size={22} className="text-brand-500" /> Send My GPS Location
              </button>
            </>
          )}
        </div>
      </div>

      {sheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setSheetOpen(false)}
        >
          <div
            className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
            style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mt-2 h-1.5 w-12 rounded-full bg-zinc-300 sm:hidden" />
            <ReportFoundForm
              petId={petId}
              petName={petName}
              autoLocate={autoLocate}
              onClose={() => setSheetOpen(false)}
            />
          </div>
        </div>
      )}
    </>
  );
}
