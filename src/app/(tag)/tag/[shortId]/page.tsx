import { db } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  Syringe,
  HeartPulse,
  UserCircle,
  PawPrint,
  MapPin,
  FlaskConical,
  FileText,
  Calendar,
  Smile,
  Pill,
  ShieldCheck,
  Scissors,
  Building2,
  Siren,
  EyeOff,
  type LucideIcon,
} from "lucide-react";
import { formatDate } from "@/lib/utils";
import { ScanActions } from "./ScanActions";

type ChipTone = "good" | "warn" | "danger" | "info";

interface Chip {
  label: string;
  tone: ChipTone;
  icon: LucideIcon;
}

const CHIP_TONE: Record<ChipTone, string> = {
  good: "bg-emerald-100 text-emerald-800 ring-emerald-300",
  warn: "bg-amber-100 text-amber-900 ring-amber-300",
  danger: "bg-rose-100 text-rose-800 ring-rose-300",
  info: "bg-sky-100 text-sky-800 ring-sky-300",
};

/**
 * Builds the "critical medical" chips. The schema has no structured temperament / ongoing-medication
 * fields, so behaviour + medication chips are inferred from the free-text notes, treatments and allergies.
 */
function buildChips(med: {
  rabiesVaccinated: boolean;
  sterilised: boolean;
  allergies: string | null;
  treatments: string | null;
  notes: string | null;
} | null): Chip[] {
  const chips: Chip[] = [];
  if (!med) return chips;

  const text = [med.notes, med.treatments, med.allergies].filter(Boolean).join(" ").toLowerCase();

  if (/\b(needs?|requires?|on|daily|ongoing)\b[^.]{0,20}\b(meds?|medication|medicine|insulin|tablets?)\b|\bmeds?\b|\bmedication\b|\binsulin\b/.test(text)) {
    chips.push({ label: "Needs Meds", tone: "danger", icon: Pill });
  }
  if (med.allergies && med.allergies.trim()) {
    chips.push({ label: "Has Allergies", tone: "danger", icon: FlaskConical });
  }
  if (/\b(bites?|aggressive|snaps?)\b/.test(text)) {
    chips.push({ label: "Handle With Care", tone: "warn", icon: AlertTriangle });
  } else if (/\b(shy|nervous|scared|timid)\b/.test(text)) {
    chips.push({ label: "Shy", tone: "info", icon: Smile });
  } else if (/\b(friendly|gentle|calm|sweet|loving)\b/.test(text)) {
    chips.push({ label: "Friendly", tone: "good", icon: Smile });
  }
  if (med.rabiesVaccinated) chips.push({ label: "Rabies Vaccinated", tone: "good", icon: ShieldCheck });
  if (med.sterilised) chips.push({ label: "Sterilised", tone: "info", icon: Scissors });
  return chips;
}

export default async function PublicPetProfile({ params }: { params: Promise<{ shortId: string }> }) {
  const { shortId } = await params;

  const qr = await db.qrCode.findUnique({
    where: { shortId: shortId.toUpperCase() },
    include: {
      pet: {
        include: {
          owner: true,
          organisation: true,
          medicalRecord: true,
        }
      }
    }
  });

  if (!qr) return notFound();

  if (!qr.pet) {
    const session = await getSession();
    const linkUrl = `/link-qr?tag=${qr.shortId}`;
    if (!session) {
      redirect(`/auth/login?callbackUrl=${encodeURIComponent(linkUrl)}`);
    }
    redirect(linkUrl);
  }

  const pet = qr.pet;
  const isLost = pet.status === "LOST";
  const med = pet.medicalRecord;

  const contactName = pet.owner?.name ?? pet.organisation?.name ?? null;
  const rawPhone = pet.owner?.phone ?? pet.organisation?.phone ?? null;
  // Privacy rule from V1: phone number is only revealed while the pet is reported lost.
  const revealedPhone = isLost ? rawPhone : null;

  const chips = buildChips(med);

  const card = "rounded-3xl border bg-white p-5 shadow-sm " + (isLost ? "border-rose-200" : "border-zinc-200");
  const sectionTitle = "mb-4 flex items-center gap-2 font-heading text-sm font-extrabold uppercase tracking-wider text-brand-600";

  const detailRow = (icon: LucideIcon, label: string, value: string | null | undefined, empty = "None recorded") => {
    const Icon = icon;
    return (
      <div className="flex items-start gap-3 border-b border-zinc-100 py-3 last:border-0">
        <Icon size={20} className="mt-0.5 shrink-0 text-zinc-400" />
        <div className="min-w-0 flex-1">
          <div className="text-sm font-bold text-zinc-900">{label}</div>
          <div className={`mt-0.5 break-words text-base ${value ? "text-zinc-700" : "italic text-zinc-400"}`}>
            {value || empty}
          </div>
        </div>
      </div>
    );
  };

  const vaccineRow = (label: string, vaccinated: boolean, date: Date | null | undefined) => (
    <div className="flex items-center gap-3 border-b border-zinc-100 py-3">
      <Syringe size={20} className={vaccinated ? "shrink-0 text-emerald-600" : "shrink-0 text-zinc-300"} />
      <div className="flex-1">
        <div className="text-sm font-bold text-zinc-900">{label}</div>
        <div className="text-sm text-zinc-600">
          {vaccinated ? `Vaccinated${date ? ` on ${formatDate(date)}` : ""}` : "Not vaccinated / Unknown"}
        </div>
      </div>
      <span
        className={`rounded-full px-2.5 py-1 text-xs font-bold ring-1 ${
          vaccinated ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-zinc-50 text-zinc-500 ring-zinc-200"
        }`}
      >
        {vaccinated ? "Yes" : "No"}
      </span>
    </div>
  );

  return (
    <div className={`min-h-screen font-sans text-zinc-900 ${isLost ? "bg-rose-50" : "bg-white"}`}>
      {/* ── LOST BANNER ── */}
      {isLost && (
        <div role="alert" className="sticky top-0 z-30 bg-rose-600 px-4 py-4 text-white shadow-lg shadow-rose-900/20">
          <div className="mx-auto flex max-w-lg items-center gap-3">
            <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/20">
              <span className="absolute inset-0 animate-ping rounded-full bg-white/30" />
              <Siren size={24} className="relative" />
            </span>
            <div>
              <p className="font-heading text-lg font-extrabold uppercase leading-tight tracking-wide">
                This pet is lost
              </p>
              <p className="text-sm font-medium text-rose-100">
                {pet.name}&apos;s family is looking for them. Please call now.
              </p>
            </div>
          </div>
        </div>
      )}

      <header className="border-b border-zinc-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-3">
          <Link href="/" className="flex items-center" aria-label="Fetchr home">
            <Image
              src="/images/Fetchr-Orange.png"
              alt="Fetchr Logo"
              width={130}
              height={36}
              className="h-9 w-auto object-contain"
              priority
            />
          </Link>
          <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-700 ring-1 ring-brand-200">
            Pet Digital ID
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-lg space-y-4 px-4 pb-52 pt-4">
        {/* ── HERO ── */}
        <section className={`overflow-hidden rounded-3xl border bg-white shadow-sm ${isLost ? "border-rose-300" : "border-zinc-200"}`}>
          <div className="relative aspect-[4/3] w-full bg-zinc-100">
            {pet.photoS3Key ? (
              <Image
                src={pet.photoS3Key}
                alt={pet.name}
                fill
                sizes="(max-width: 512px) 100vw, 512px"
                className="object-cover"
                priority
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-brand-100">
                <PawPrint size={72} className="text-brand-500" />
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 bg-black/60 p-5">
              <h1 className="font-heading text-4xl font-extrabold leading-none text-white drop-shadow">{pet.name}</h1>
            </div>
          </div>

          <div className="p-5">
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-zinc-900 px-3 py-1.5 text-sm font-bold capitalize text-white">
                {pet.animalType.toLowerCase()}
              </span>
              <span className="rounded-full bg-zinc-100 px-3 py-1.5 text-sm font-bold capitalize text-zinc-800">
                {pet.gender.toLowerCase()}
              </span>
              {pet.approxAge && (
                <span className="rounded-full bg-zinc-100 px-3 py-1.5 text-sm font-bold text-zinc-800">{pet.approxAge}</span>
              )}
              {isLost && (
                <span className="rounded-full bg-rose-600 px-3 py-1.5 text-sm font-extrabold uppercase text-white">
                  Lost
                </span>
              )}
            </div>
            {pet.usualArea && (
              <p className="mt-4 flex items-center gap-2 text-base font-medium text-zinc-700">
                <MapPin size={18} className="shrink-0 text-brand-500" /> Usually seen near {pet.usualArea}
              </p>
            )}
          </div>
        </section>

        {/* ── CRITICAL MEDICAL CHIPS ── */}
        {chips.length > 0 && (
          <section className={card} aria-label="Critical medical information">
            <h2 className={sectionTitle}>
              <HeartPulse size={18} /> Critical info
            </h2>
            <ul className="flex flex-wrap gap-2.5">
              {chips.map(({ label, tone, icon: Icon }) => (
                <li
                  key={label}
                  className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 py-2 text-base font-extrabold ring-1 ${CHIP_TONE[tone]}`}
                >
                  <Icon size={18} /> {label}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* ── MEDICAL HISTORY ── */}
        <section className={card}>
          <h2 className={sectionTitle}>
            <HeartPulse size={18} /> Medical history
          </h2>
          {med ? (
            <div>
              {vaccineRow("Rabies vaccine", med.rabiesVaccinated, med.rabiesVaccinationDate)}
              {vaccineRow("9-in-1 vaccine", med.nineInOneVaccinated, med.nineInOneDate)}
              {detailRow(
                Scissors,
                "Sterilisation",
                med.sterilised
                  ? `Sterilised${med.sterilisationDate ? ` on ${formatDate(med.sterilisationDate)}` : ""}`
                  : "Not sterilised / Unknown",
              )}
              {detailRow(FlaskConical, "Allergies", med.allergies)}
              {detailRow(Calendar, "Past treatments", med.treatments)}
              {detailRow(FileText, "Medical notes", med.notes)}
            </div>
          ) : (
            <p className="text-base italic text-zinc-500">No medical records have been added for this pet.</p>
          )}
        </section>

        {/* ── CONTACT ── */}
        <section className={card}>
          <h2 className={sectionTitle}>
            {pet.owner ? <UserCircle size={18} /> : <Building2 size={18} />} Contact
          </h2>
          {contactName ? (
            <div>
              {detailRow(pet.owner ? UserCircle : Building2, pet.owner ? "Pet parent" : "Organisation", contactName)}
              {pet.organisation && !pet.owner &&
                detailRow(
                  MapPin,
                  "Address",
                  [pet.organisation.address, pet.organisation.city, pet.organisation.state, pet.organisation.pincode]
                    .filter(Boolean)
                    .join(", ") || null,
                  "Not provided",
                )}
              {!revealedPhone && rawPhone && (
                <div className="mt-3 flex items-start gap-3 rounded-2xl bg-zinc-50 p-4 text-sm text-zinc-600">
                  <EyeOff size={18} className="mt-0.5 shrink-0 text-zinc-400" />
                  Phone number is private. Use <strong className="text-zinc-900">Alert the Owner</strong> and they
                  will be notified instantly.
                </div>
              )}
              {revealedPhone && (
                <div className="mt-3 rounded-2xl bg-rose-50 p-4 text-sm font-semibold text-rose-800">
                  Contact number unlocked because {pet.name} is reported lost.
                </div>
              )}
            </div>
          ) : (
            <p className="text-base italic text-zinc-500">No contact information available for this pet.</p>
          )}
        </section>

        <p className="px-2 text-center text-xs text-zinc-500">
          Tag <span className="font-mono font-semibold">{qr.shortId}</span> · Pet ID{" "}
          <span className="font-mono font-semibold">{pet.publicId}</span> · Powered by Fetchr
        </p>
      </main>

      <ScanActions petId={pet.id} petName={pet.name} isLost={isLost} phone={revealedPhone} />
    </div>
  );
}
