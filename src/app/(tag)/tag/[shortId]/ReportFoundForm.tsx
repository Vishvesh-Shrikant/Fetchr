"use client";

import { useEffect, useState, useTransition } from "react";
import { submitFinderReportAction } from "@/app/actions/finder";
import { CheckCircle2, LocateFixed, Loader2, Send, X, AlertCircle } from "lucide-react";

interface Props {
  petId: string;
  petName: string;
  /** Called when the user dismisses the sheet. */
  onClose?: () => void;
  /** Immediately request GPS when the sheet opens. */
  autoLocate?: boolean;
}

const field =
  "h-14 w-full rounded-2xl border border-zinc-300 bg-white px-4 text-base text-zinc-900 placeholder:text-zinc-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20";

export function ReportFoundForm({ petId, petName, onClose, autoLocate }: Props) {
  const [isPending, startTransition] = useTransition();
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState("");

  const locate = () => {
    if (!("geolocation" in navigator)) {
      setGeoError("Location isn't available on this device.");
      return;
    }
    setLocating(true);
    setGeoError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocating(false);
      },
      () => {
        setGeoError("Couldn't get your location. Please type where you found the pet.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  useEffect(() => {
    if (!autoLocate) return;
    const timer = window.setTimeout(() => {
      locate();
    }, 0);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const res = await submitFinderReportAction(petId, formData);
      if (res.success) setSuccess(true);
      else setError(res.error || "Failed to submit report.");
    });
  };

  if (success) {
    return (
      <div className="p-8 text-center">
        <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle2 size={44} />
        </div>
        <h3 className="font-heading text-2xl font-extrabold text-zinc-900">Report sent!</h3>
        <p className="mt-2 text-base text-zinc-600">
          Thank you. The owner has been notified about {petName}.
        </p>
        <button
          type="button"
          onClick={onClose}
          className="mt-6 h-14 w-full rounded-2xl bg-brand-500 text-base font-bold text-white hover:bg-brand-600"
        >
          Close
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="p-5 sm:p-6">
      <div className="mb-1 flex items-start justify-between gap-3">
        <div>
          <h3 className="font-heading text-xl font-extrabold text-zinc-900">I found {petName}</h3>
          <p className="mt-1 text-sm text-zinc-600">The owner will be alerted instantly.</p>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-600"
          >
            <X size={20} />
          </button>
        )}
      </div>

      <div className="mt-5 space-y-4">
        <div>
          <label htmlFor="finder-name" className="mb-1.5 block text-sm font-semibold text-zinc-800">
            Your name
          </label>
          <input id="finder-name" name="name" type="text" required autoComplete="name" className={field} placeholder="Jane Doe" />
        </div>
        <div>
          <label htmlFor="finder-phone" className="mb-1.5 block text-sm font-semibold text-zinc-800">
            Phone <span className="font-normal text-zinc-500">(recommended)</span>
          </label>
          <input id="finder-phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" className={field} placeholder="+91 98765 43210" />
        </div>

        <div>
          <label htmlFor="finder-location" className="mb-1.5 block text-sm font-semibold text-zinc-800">
            Where did you find them?
          </label>
          <input
            id="finder-location"
            name="location"
            type="text"
            required={!coords}
            className={field}
            placeholder="e.g. Near the park gate"
          />
          <input type="hidden" name="lat" value={coords?.lat ?? ""} />
          <input type="hidden" name="lng" value={coords?.lng ?? ""} />
          <button
            type="button"
            onClick={locate}
            disabled={locating}
            className={`mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-2xl border text-sm font-bold transition-colors ${
              coords
                ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                : "border-zinc-300 bg-white text-zinc-800 active:bg-zinc-50"
            }`}
          >
            {locating ? (
              <Loader2 size={18} className="animate-spin" />
            ) : coords ? (
              <CheckCircle2 size={18} />
            ) : (
              <LocateFixed size={18} />
            )}
            {locating ? "Getting location…" : coords ? "GPS location attached" : "Use my GPS location"}
          </button>
          {geoError && <p className="mt-1.5 text-xs font-medium text-amber-700">{geoError}</p>}
        </div>

        <div>
          <label htmlFor="finder-message" className="mb-1.5 block text-sm font-semibold text-zinc-800">
            Message <span className="font-normal text-zinc-500">(optional)</span>
          </label>
          <textarea
            id="finder-message"
            name="message"
            rows={3}
            className={`${field} h-auto py-3`}
            placeholder={`${petName} is safe with me…`}
          />
        </div>
      </div>

      {error && (
        <p className="mt-4 flex items-center gap-2 rounded-xl bg-rose-50 px-3 py-2.5 text-sm font-semibold text-rose-700" role="alert">
          <AlertCircle size={16} /> {error}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="mt-6 flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-rose-600 text-base font-extrabold text-white shadow-lg shadow-rose-600/30 active:scale-[0.99] disabled:opacity-70"
      >
        {isPending ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
        {isPending ? "Sending…" : "Send alert to owner"}
      </button>
    </form>
  );
}
