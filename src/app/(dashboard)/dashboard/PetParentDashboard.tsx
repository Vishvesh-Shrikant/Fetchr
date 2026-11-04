"use client";

import { useEffect, useOptimistic, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Siren,
  PawPrint,
  Plus,
  QrCode,
  ShieldCheck,
  Syringe,
  Bug,
  Radio,
  Download,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Clock,
  MapPin,
  Loader2,
  LogOut,
} from "lucide-react";
import { toggleLostStatusAction } from "@/app/actions/pets";
import { logoutAction } from "@/app/actions/auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

/* ───────────────────────── Types (serialised from the server page) ───────────────────────── */

export interface VaccineItem {
  key: "rabies" | "dhpp" | "deworming";
  label: string;
  /** Days until next due date. Negative = overdue. null = no dated record. */
  daysLeft: number | null;
}

export interface DashboardPet {
  id: string;
  name: string;
  animalType: string;
  status: string;
  photoS3Key: string | null;
  publicId: string;
  approxAge: string | null;
  createdAtLabel: string;
  vaccines: VaccineItem[];
  qr: { shortId: string; status: string } | null;
  lastScanLabel: string | null;
}

interface Props {
  userName: string;
  pets: DashboardPet[];
  stats: { total: number; active: number; lost: number; inactive: number };
  appUrl: string;
}

/* ───────────────────────── Helpers ───────────────────────── */

type Tone = "safe" | "soon" | "overdue" | "none";

const TONE_CLASSES: Record<Tone, string> = {
  safe: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  soon: "bg-amber-50 text-amber-700 ring-amber-200",
  overdue: "bg-rose-50 text-rose-700 ring-rose-200",
  none: "bg-zinc-100 text-zinc-600 ring-zinc-200",
};

function vaccineTone(daysLeft: number | null): Tone {
  if (daysLeft === null) return "none";
  if (daysLeft < 0) return "overdue";
  if (daysLeft <= 30) return "soon";
  return "safe";
}

function vaccineLabel(daysLeft: number | null): string {
  if (daysLeft === null) return "No record";
  if (daysLeft < 0) return `${Math.abs(daysLeft)}d overdue`;
  if (daysLeft === 0) return "Due today";
  return `${daysLeft}d left`;
}

const QR_STATUS_TONE: Record<string, string> = {
  ACTIVE: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  PENDING_PRINT: "bg-amber-50 text-amber-700 ring-amber-200",
  INACTIVE: "bg-zinc-100 text-zinc-600 ring-zinc-200",
  REPLACED: "bg-zinc-100 text-zinc-600 ring-zinc-200",
  UNASSIGNED: "bg-zinc-100 text-zinc-600 ring-zinc-200",
};

const PET_STATUS_TONE: Record<string, string> = {
  ACTIVE: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  LOST: "bg-rose-50 text-rose-700 ring-rose-200",
  INACTIVE: "bg-amber-50 text-amber-700 ring-amber-200",
  ADOPTED: "bg-sky-50 text-sky-700 ring-sky-200",
  DECEASED: "bg-zinc-100 text-zinc-600 ring-zinc-200",
  TRANSFERRED: "bg-violet-50 text-violet-700 ring-violet-200",
};

const VACCINE_ICON = { rabies: Syringe, dhpp: ShieldCheck, deworming: Bug } as const;

const pill = "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1";

/* ───────────────────────── Component ───────────────────────── */

export function PetParentDashboard({ userName, pets, stats }: Props) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState(pets[0]?.id ?? "");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  // Privacy masking is UI-only for now (no backing field in the Prisma schema yet).
  const [masked, setMasked] = useState<Record<string, boolean>>({});

  const pet = pets.find((p) => p.id === selectedId) ?? pets[0];
  const [optimisticStatus, setOptimisticStatus] = useOptimistic(pet?.status ?? "ACTIVE");

  // Keep QR collar status "live" while the tab is visible.
  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, 30000);
    return () => clearInterval(id);
  }, [router]);

  if (!pet) {
    return (
      <Shell lost={false}>
        <Header userName={userName} />
        <div className="rounded-2xl border border-dashed border-zinc-200 bg-zinc-50 px-6 py-20 text-center">
          <PawPrint size={48} className="mx-auto mb-4 text-zinc-400" />
          <p className="mb-6 font-medium text-zinc-600">You haven&apos;t added any pets yet.</p>
          <Link
            href="/pets/new"
            id="empty-state-add-pet"
            className="inline-flex h-11 items-center gap-2 rounded-[3px] bg-brand-500 px-6 text-sm font-semibold text-white shadow-sm hover:bg-brand-600"
          >
            <Plus size={16} /> Add Your First Pet
          </Link>
        </div>
      </Shell>
    );
  }

  const isLost = optimisticStatus === "LOST";
  const canToggleLost = pet.status === "ACTIVE" || pet.status === "LOST";
  const isMasked = masked[pet.id] ?? true;

  const handleToggleLost = () => {
    setError(null);
    startTransition(async () => {
      setOptimisticStatus(isLost ? "ACTIVE" : "LOST");
      const res = await toggleLostStatusAction(pet.id);
      if (!res.success) setError(res.error || "Failed");
      else router.refresh();
    });
  };

  return (
    <Shell lost={isLost}>
      <Header userName={userName} />

      {/* Pet switcher */}
      {pets.length > 1 && (
        <div className="-mx-1 mb-5 flex gap-2 overflow-x-auto px-1 pb-1">
          {pets.map((p) => {
            const active = p.id === pet.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedId(p.id)}
                className={`flex shrink-0 items-center gap-2 rounded-[3px] border px-3 py-1.5 text-sm font-semibold transition-colors ${
                  active
                    ? "border-brand-500 bg-brand-50 text-brand-700"
                    : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-900"
                }`}
              >
                {p.status === "LOST" && <span className="h-2 w-2 animate-pulse rounded-full bg-rose-500" />}
                {p.name}
              </button>
            );
          })}
        </div>
      )}

      {/* Emergency banner */}
      {isLost && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-3 rounded-xl border border-rose-300 bg-rose-50 p-4 sm:items-center"
        >
          <span className="relative mt-0.5 flex h-3 w-3 shrink-0 sm:mt-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-500 opacity-75" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-rose-500" />
          </span>
          <div className="flex-1">
            <p className="font-heading text-sm font-bold text-rose-900 sm:text-base">
              Lost Mode is ON for {pet.name}
            </p>
            <p className="text-xs text-rose-700 sm:text-sm">
              Anyone scanning the tag now sees an emergency alert with your contact options.
            </p>
          </div>
          <Siren size={22} className="hidden shrink-0 animate-pulse text-rose-600 sm:block" />
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
        {/* ── Pet + Lost Mode ── */}
        <section
          className={`rounded-2xl border bg-white p-5 transition-colors sm:p-6 lg:col-span-7 shadow-sm ${
            isLost ? "border-rose-300 ring-1 ring-rose-300" : "border-zinc-200"
          }`}
        >
          <div className="flex items-center gap-4">
            <Avatar className={`h-16 w-16 border-2 sm:h-20 sm:w-20 ${isLost ? "border-rose-400" : "border-zinc-200"}`}>
              {pet.photoS3Key ? (
                <AvatarImage src={pet.photoS3Key} alt={pet.name} className="object-cover" />
              ) : (
                <AvatarFallback className="bg-zinc-100 text-zinc-500">
                  <PawPrint size={28} />
                </AvatarFallback>
              )}
            </Avatar>
            <div className="min-w-0 flex-1">
              <h2 className="truncate font-heading text-2xl font-extrabold text-zinc-900">{pet.name}</h2>
              <p className="truncate text-sm capitalize text-zinc-500">
                {pet.animalType.toLowerCase()}
                {pet.approxAge ? ` · ${pet.approxAge}` : ""}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className={`${pill} ${PET_STATUS_TONE[optimisticStatus] ?? PET_STATUS_TONE.INACTIVE}`}>
                  {isLost && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-500" />}
                  {optimisticStatus}
                </span>
                <span className="font-mono text-xs text-zinc-400">ID: {pet.publicId}</span>
              </div>
            </div>
            <Link
              href={`/pets/${pet.id}`}
              className="hidden h-9 items-center gap-1 rounded-[3px] border border-zinc-200 bg-white px-4 text-xs font-semibold text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-900 sm:inline-flex"
            >
              Profile <ArrowRight size={12} />
            </Link>
          </div>

          {/* Lost mode toggle */}
          {canToggleLost && (
            <div
              className={`mt-5 flex items-center gap-4 rounded-xl border p-4 transition-colors ${
                isLost ? "border-rose-200 bg-rose-50/70" : "border-zinc-200 bg-zinc-50"
              }`}
            >
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                  isLost ? "bg-rose-500 text-white" : "bg-zinc-200 text-zinc-600"
                }`}
              >
                <Siren size={20} className={isLost ? "animate-pulse" : ""} />
              </div>
              <div className="min-w-0 flex-1">
                <p className={`font-heading text-sm font-bold sm:text-base ${isLost ? "text-rose-900" : "text-zinc-900"}`}>
                  Lost Mode
                </p>
                <p className="text-xs text-zinc-500 sm:text-sm">
                  {isLost ? "Flip off as soon as your pet is home safe." : "Flip on if your pet goes missing."}
                </p>
              </div>
              <button
                id="toggle-lost-btn"
                type="button"
                role="switch"
                aria-checked={isLost}
                aria-label="Toggle Lost Mode"
                onClick={handleToggleLost}
                disabled={isPending}
                className={`relative h-8 w-14 shrink-0 rounded-full transition-colors disabled:opacity-70 ${
                  isLost ? "bg-rose-500" : "bg-zinc-300"
                }`}
              >
                <span
                  className={`absolute top-1 flex h-6 w-6 items-center justify-center rounded-full bg-white shadow transition-all ${
                    isLost ? "left-7" : "left-1"
                  }`}
                >
                  {isPending && <Loader2 size={12} className="animate-spin text-zinc-500" />}
                </span>
              </button>
            </div>
          )}

          {error && (
            <p className="mt-3 flex items-center gap-2 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700 border border-rose-200">
              <AlertCircle size={14} /> {error}
            </p>
          )}
        </section>

        {/* ── QR collar status + privacy ── */}
        <section
          className={`rounded-2xl border bg-white p-5 transition-colors sm:p-6 lg:col-span-5 shadow-sm ${
            isLost ? "border-rose-300 ring-1 ring-rose-300" : "border-zinc-200"
          }`}
        >
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-heading text-base font-bold text-zinc-900">
              <QrCode size={18} className="text-brand-500" /> QR Collar
            </h3>
            {pet.qr ? (
              <span className={`${pill} ${QR_STATUS_TONE[pet.qr.status] ?? QR_STATUS_TONE.INACTIVE}`}>
                {pet.qr.status === "ACTIVE" && (
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                  </span>
                )}
                {pet.qr.status.replace("_", " ")}
              </span>
            ) : (
              <span className={`${pill} ${TONE_CLASSES.none}`}>Not linked</span>
            )}
          </div>

          {pet.qr ? (
            <>
              <dl className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-zinc-50 text-sm">
                <div className="flex items-center justify-between px-4 py-3">
                  <dt className="text-zinc-500">Short ID</dt>
                  <dd className="font-mono font-semibold text-zinc-900">{pet.qr.shortId}</dd>
                </div>
                <div className="flex items-center justify-between px-4 py-3">
                  <dt className="flex items-center gap-1.5 text-zinc-500">
                    <Radio size={13} /> Last scan
                  </dt>
                  <dd className="font-medium text-zinc-900">{pet.lastScanLabel ?? "Never scanned"}</dd>
                </div>
              </dl>
              <div className="mt-3 flex flex-wrap gap-2">
                <a
                  href={`/tag/${pet.qr.shortId}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-9 items-center gap-1.5 rounded-[3px] border border-zinc-200 bg-white px-4 text-xs font-semibold text-zinc-700 shadow-sm hover:border-zinc-300 hover:bg-zinc-50"
                >
                  <MapPin size={13} /> Preview scan page
                </a>
                <a
                  href={`/api/qr/download?shortId=${pet.qr.shortId}&name=${encodeURIComponent(pet.name)}`}
                  download={`QR_${pet.name}.png`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-[3px] border border-zinc-200 bg-white px-4 text-xs font-semibold text-zinc-700 shadow-sm hover:border-zinc-300 hover:bg-zinc-50"
                >
                  <Download size={13} /> Download QR
                </a>
              </div>
            </>
          ) : (
            <div className="rounded-xl border border-dashed border-zinc-200 p-5 text-center bg-zinc-50">
              <p className="mb-3 text-sm text-zinc-500">No QR tag linked to {pet.name} yet.</p>
              <Link
                href="/link-qr"
                id="pet-detail-link-qr"
                className="inline-flex h-9 items-center gap-1.5 rounded-[3px] bg-brand-500 px-4 text-xs font-semibold text-white shadow-sm hover:bg-brand-600"
              >
                <QrCode size={13} /> Link a QR Tag
              </Link>
            </div>
          )}

          {/* Privacy masking */}
          <div className="mt-4 flex items-center gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-4">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                isMasked ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"
              }`}
            >
              {isMasked ? <EyeOff size={18} /> : <Eye size={18} />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-zinc-900">Privacy masking</p>
              <p className="text-xs text-zinc-500">
                {isMasked ? "Phone & email hidden on scan page." : "Contact details visible on scan page."}
              </p>
            </div>
            <button
              id="privacy-mask-toggle"
              type="button"
              role="switch"
              aria-checked={isMasked}
              aria-label="Toggle privacy masking"
              onClick={() => setMasked((m) => ({ ...m, [pet.id]: !isMasked }))}
              className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                isMasked ? "bg-emerald-500" : "bg-zinc-300"
              }`}
            >
              <span
                className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${
                  isMasked ? "left-[22px]" : "left-0.5"
                }`}
              />
            </button>
          </div>
        </section>

        {/* ── Preventative care ── */}
        <section className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6 lg:col-span-7 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-heading text-base font-bold text-zinc-900">
              <Syringe size={18} className="text-brand-500" /> Preventative Care
            </h3>
            <Link href={`/pets/${pet.id}/edit`} className="text-xs font-semibold text-brand-600 hover:underline">
              Update records
            </Link>
          </div>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {pet.vaccines.map((v) => {
              const tone = vaccineTone(v.daysLeft);
              const Icon = VACCINE_ICON[v.key];
              return (
                <li key={v.key} className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
                  <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-800">
                    <Icon size={16} className="text-zinc-500" /> {v.label}
                  </div>
                  <span className={`${pill} ${TONE_CLASSES[tone]}`}>
                    {tone === "safe" && <CheckCircle2 size={12} />}
                    {tone === "soon" && <Clock size={12} />}
                    {tone === "overdue" && <AlertCircle size={12} className="animate-pulse" />}
                    {tone === "none" && <Clock size={12} />}
                    {vaccineLabel(v.daysLeft)}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        {/* ── Stats ── */}
        <section className="grid grid-cols-2 gap-3 lg:col-span-5">
          {[
            { label: "Total Pets", value: stats.total, cls: "text-zinc-900" },
            { label: "Active", value: stats.active, cls: "text-emerald-600" },
            { label: "Lost", value: stats.lost, cls: stats.lost > 0 ? "text-rose-600" : "text-zinc-700" },
            { label: "Inactive / Other", value: stats.inactive, cls: "text-amber-600" },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
              <div className={`font-heading text-3xl font-extrabold ${s.cls}`}>{s.value}</div>
              <div className="mt-1 text-xs font-medium text-zinc-500">{s.label}</div>
            </div>
          ))}
        </section>
      </div>

      {/* ── All pets ── */}
      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-heading text-lg font-bold text-zinc-900">Recent Pets</h2>
          <Link href="/pets" className="flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline">
            View all <ArrowRight size={14} />
          </Link>
        </div>
        <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
          <ul className="divide-y divide-zinc-100">
            {pets.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/pets/${p.id}`}
                  className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-zinc-50 sm:px-5"
                >
                  <Avatar className="h-10 w-10 border border-zinc-200">
                    {p.photoS3Key ? (
                      <AvatarImage src={p.photoS3Key} alt={p.name} className="object-cover" />
                    ) : (
                      <AvatarFallback className="bg-zinc-100 text-zinc-500">
                        <PawPrint size={18} />
                      </AvatarFallback>
                    )}
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-zinc-900">{p.name}</p>
                    <p className="text-xs capitalize text-zinc-500">
                      {p.animalType.toLowerCase()} · Added {p.createdAtLabel}
                    </p>
                  </div>
                  <span className={`${pill} ${PET_STATUS_TONE[p.status] ?? PET_STATUS_TONE.INACTIVE}`}>
                    {p.status}
                  </span>
                  <ArrowRight size={14} className="hidden text-zinc-400 sm:block" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </Shell>
  );
}

/* ───────────────────────── Layout pieces ───────────────────────── */

function Shell({ children }: { lost?: boolean; children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen bg-white font-sans text-zinc-900">
      <div className="relative mx-auto max-w-[1200px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">{children}</div>
    </div>
  );
}

function Header({ userName }: { userName: string }) {
  const first = userName.split(" ")[0];
  return (
    <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div>
        <h1 className="font-heading text-2xl font-extrabold tracking-tight text-zinc-900 sm:text-3xl">
          Hi {first}
        </h1>
        <p className="text-sm text-zinc-500">Overview of all your pets and QR tags.</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href="/pets/new"
          id="dashboard-add-pet"
          className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-[3px] bg-brand-500 px-6 text-sm font-semibold text-white shadow-sm transition-all hover:bg-brand-600 sm:flex-initial"
        >
          <Plus size={16} /> Add Pet
        </Link>
        <form action={logoutAction}>
          <button
            type="submit"
            id="dashboard-logout-btn"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-[3px] border border-zinc-200 bg-white px-5 text-sm font-semibold text-zinc-700 shadow-sm transition-colors hover:bg-zinc-50 hover:text-zinc-900"
          >
            <LogOut size={16} /> Log out
          </button>
        </form>
      </div>
    </div>
  );
}
