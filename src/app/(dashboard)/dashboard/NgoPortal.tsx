"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  PawPrint,
  Plus,
  Search,
  LayoutGrid,
  Table2,
  HeartHandshake,
  QrCode,
  Syringe,
  Home,
  FileSpreadsheet,
  X,
  Mail,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Stethoscope,
  ClipboardList,
  BadgeCheck,
  ShieldCheck,
  LogOut,
  Users,
} from "lucide-react";
import { adoptionHandoffAction } from "@/app/actions/organisation";
import { logoutAction } from "@/app/actions/auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

/* ───────────────────────── Types (serialised from the server page) ───────────────────────── */

export type Stage = "INTAKE" | "TREATMENT" | "READY" | "ADOPTED";
export type VaxFlag = "ok" | "soon" | "overdue" | "none";

export interface RosterPet {
  id: string;
  name: string;
  animalType: string;
  gender: string;
  status: string;
  stage: Stage;
  photoS3Key: string | null;
  publicId: string;
  createdAtLabel: string;
  vax: VaxFlag;
  tagShortId: string | null;
}

export interface HandoffEntry {
  id: string;
  petName: string;
  toEmail: string;
  dateLabel: string;
  qrShortId: string | null;
}

export interface OrgKpis {
  activeRescues: number;
  tagsLinked: number;
  petsWithoutTag: number;
  vaccinesDue: number;
  adoptions: number;
}

interface Props {
  orgName: string;
  kpis: OrgKpis;
  pets: RosterPet[];
  totalPets: number;
  handoffs: HandoffEntry[];
}

/* ───────────────────────── Style maps ───────────────────────── */

const STAGES: { key: Stage; label: string; icon: typeof PawPrint; dot: string; chip: string }[] = [
  { key: "INTAKE", label: "Intake", icon: ClipboardList, dot: "bg-sky-500", chip: "bg-sky-50 text-sky-700 ring-sky-200" },
  { key: "TREATMENT", label: "Treatment", icon: Stethoscope, dot: "bg-amber-500", chip: "bg-amber-50 text-amber-700 ring-amber-200" },
  { key: "READY", label: "Ready", icon: BadgeCheck, dot: "bg-emerald-500", chip: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  { key: "ADOPTED", label: "Adopted", icon: Home, dot: "bg-brand-500", chip: "bg-brand-50 text-brand-700 ring-brand-200" },
];

const VAX_CHIP: Record<VaxFlag, { label: string; cls: string }> = {
  ok: { label: "Up to date", cls: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  soon: { label: "Due soon", cls: "bg-amber-50 text-amber-700 ring-amber-200" },
  overdue: { label: "Overdue", cls: "bg-rose-50 text-rose-700 ring-rose-200" },
  none: { label: "No record", cls: "bg-zinc-100 text-zinc-600 ring-zinc-200" },
};

const pill = "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1";

/* ───────────────────────── Component ───────────────────────── */

export function NgoPortal({ orgName, kpis, pets, totalPets, handoffs }: Props) {
  const [view, setView] = useState<"kanban" | "table">("kanban");
  const [query, setQuery] = useState("");
  const [handoffPet, setHandoffPet] = useState<RosterPet | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return pets;
    return pets.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.publicId.toLowerCase().includes(q) ||
        (p.tagShortId ?? "").toLowerCase().includes(q),
    );
  }, [pets, query]);

  const kpiCards = [
    {
      label: "Active Rescues",
      value: kpis.activeRescues,
      sub: "Animals in your care",
      icon: HeartHandshake,
      tint: "text-brand-600 bg-brand-50",
    },
    {
      label: "Tags In Stock",
      value: kpis.tagsLinked,
      sub: `${kpis.petsWithoutTag} pet${kpis.petsWithoutTag === 1 ? "" : "s"} still need a tag`,
      icon: QrCode,
      tint: "text-sky-600 bg-sky-50",
    },
    {
      label: "Vaccines Due",
      value: kpis.vaccinesDue,
      sub: "Due within 30 days or overdue",
      icon: Syringe,
      tint: kpis.vaccinesDue > 0 ? "text-amber-600 bg-amber-50" : "text-emerald-600 bg-emerald-50",
    },
    {
      label: "Adoptions",
      value: kpis.adoptions,
      sub: "Successfully rehomed",
      icon: Home,
      tint: "text-emerald-600 bg-emerald-50",
    },
  ];

  return (
    <div className="min-h-screen bg-white font-sans text-zinc-900">
      <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Header */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-semibold text-zinc-600">
              <ShieldCheck size={12} className="text-brand-500" /> Shelter Portal
            </span>
            <h1 className="font-heading text-2xl font-extrabold tracking-tight text-zinc-900 sm:text-3xl">{orgName}</h1>
            <p className="text-sm text-zinc-500">Track every rescue from intake to forever home.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/organisation"
              id="ngo-manage-team"
              className="inline-flex h-11 items-center gap-2 rounded-[3px] border border-zinc-200 bg-white px-5 text-sm font-semibold text-zinc-700 shadow-sm transition-colors hover:bg-zinc-50 hover:text-zinc-900"
            >
              <Users size={16} /> Team &amp; Settings
            </Link>
            <Link
              href="/pets/import"
              id="pets-bulk-import"
              className="inline-flex h-11 items-center gap-2 rounded-[3px] border border-zinc-200 bg-white px-5 text-sm font-semibold text-zinc-700 shadow-sm transition-colors hover:bg-zinc-50 hover:text-zinc-900"
            >
              <FileSpreadsheet size={16} /> Bulk Import
            </Link>
            <Link
              href="/pets/new"
              id="dashboard-add-pet"
              className="inline-flex h-11 items-center gap-2 rounded-[3px] bg-brand-500 px-6 text-sm font-semibold text-white shadow-sm transition-all hover:bg-brand-600"
            >
              <Plus size={16} /> Add Pet
            </Link>
            <form action={logoutAction}>
              <button
                type="submit"
                id="dashboard-logout-btn"
                className="inline-flex h-11 items-center gap-2 rounded-[3px] border border-zinc-200 bg-white px-5 text-sm font-semibold text-zinc-700 shadow-sm transition-colors hover:bg-zinc-50 hover:text-zinc-900"
              >
                <LogOut size={16} /> Log out
              </button>
            </form>
          </div>
        </div>

        {/* KPI cards */}
        <div className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
          {kpiCards.map(({ label, value, sub, icon: Icon, tint }) => (
            <div
              key={label}
              className="group relative overflow-hidden rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm transition-colors sm:p-6"
            >
              <div className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl sm:h-11 sm:w-11 ${tint}`}>
                <Icon size={20} />
              </div>
              <div className="font-heading text-3xl font-extrabold text-zinc-900 sm:text-4xl">{value}</div>
              <div className="mt-1 text-sm font-semibold text-zinc-800">{label}</div>
              <div className="mt-0.5 text-xs text-zinc-500">{sub}</div>
            </div>
          ))}
        </div>

        {/* Roster */}
        <section className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="font-heading text-lg font-bold text-zinc-900">Shelter Roster</h2>
              <p className="text-xs text-zinc-500">
                Showing {filtered.length} of {totalPets} pet{totalPets === 1 ? "" : "s"}
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative">
                <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input
                  id="pets-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search name, ID or tag…"
                  className="h-10 w-full rounded-[3px] border border-zinc-200 bg-white pl-10 pr-4 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-brand-500 focus:outline-none sm:w-64"
                />
              </div>
              <div role="tablist" aria-label="Roster view" className="inline-flex rounded-[3px] border border-zinc-200 bg-zinc-100 p-1">
                {(
                  [
                    { key: "kanban", label: "Board", icon: LayoutGrid },
                    { key: "table", label: "Table", icon: Table2 },
                  ] as const
                ).map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    id={`roster-view-${key}`}
                    role="tab"
                    aria-selected={view === key}
                    type="button"
                    onClick={() => setView(key)}
                    className={`flex flex-1 items-center justify-center gap-1.5 rounded-[3px] px-4 py-1.5 text-sm font-semibold transition-colors ${
                      view === key ? "bg-brand-500 text-white shadow-sm" : "text-zinc-600 hover:text-zinc-900"
                    }`}
                  >
                    <Icon size={14} /> {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {pets.length === 0 && handoffs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-200 bg-zinc-50 px-6 py-16 text-center">
              <PawPrint size={44} className="mx-auto mb-3 text-zinc-400" />
              <p className="mb-5 text-sm text-zinc-500">No animals on your roster yet.</p>
              <Link
                href="/pets/new"
                id="empty-state-add-pet"
                className="inline-flex h-10 items-center gap-2 rounded-[3px] bg-brand-500 px-5 text-sm font-semibold text-white shadow-sm hover:bg-brand-600"
              >
                <Plus size={15} /> Add Your First Pet
              </Link>
            </div>
          ) : view === "kanban" ? (
            <KanbanBoard pets={filtered} handoffs={handoffs} onHandoff={setHandoffPet} />
          ) : (
            <RosterTable pets={filtered} onHandoff={setHandoffPet} />
          )}
        </section>
      </div>

      {handoffPet && <HandoffModal pet={handoffPet} onClose={() => setHandoffPet(null)} />}
    </div>
  );
}

/* ───────────────────────── Kanban ───────────────────────── */

function PetAvatar({ pet, size = "h-10 w-10" }: { pet: Pick<RosterPet, "name" | "photoS3Key">; size?: string }) {
  return (
    <Avatar className={`${size} border border-zinc-200`}>
      {pet.photoS3Key ? (
        <AvatarImage src={pet.photoS3Key} alt={pet.name} className="object-cover" />
      ) : (
        <AvatarFallback className="bg-zinc-100 text-zinc-600">
          <PawPrint size={18} />
        </AvatarFallback>
      )}
    </Avatar>
  );
}

function KanbanBoard({
  pets,
  handoffs,
  onHandoff,
}: {
  pets: RosterPet[];
  handoffs: HandoffEntry[];
  onHandoff: (p: RosterPet) => void;
}) {
  return (
    <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-0">
      {STAGES.map((stage) => {
        const items = pets.filter((p) => p.stage === stage.key);
        const isAdopted = stage.key === "ADOPTED";
        const count = items.length + (isAdopted ? handoffs.length : 0);
        const Icon = stage.icon;
        return (
          <div
            key={stage.key}
            className="flex min-h-[200px] w-[82vw] shrink-0 snap-center flex-col rounded-xl border border-zinc-200 bg-zinc-50 sm:w-[340px] lg:w-auto"
          >
            <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3">
              <div className="flex items-center gap-2 text-sm font-bold text-zinc-900">
                <span className={`h-2 w-2 rounded-full ${stage.dot}`} />
                <Icon size={15} className="text-zinc-500" />
                {stage.label}
              </div>
              <span className="rounded-full bg-zinc-200 px-2 py-0.5 text-xs font-bold text-zinc-700">{count}</span>
            </div>

            <ul className="flex flex-1 flex-col gap-2.5 p-3">
              {items.map((p) => (
                <li
                  key={p.id}
                  className="rounded-xl border border-zinc-200 bg-white p-3 shadow-sm transition-colors hover:border-zinc-300"
                >
                  <div className="flex items-center gap-3">
                    <PetAvatar pet={p} />
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/pets/${p.id}`}
                        className="block truncate text-sm font-semibold text-zinc-900 hover:text-brand-600"
                      >
                        {p.name}
                      </Link>
                      <p className="truncate text-xs capitalize text-zinc-500">
                        {p.animalType.toLowerCase()} · {p.gender.toLowerCase()}
                      </p>
                    </div>
                    {p.status === "LOST" && (
                      <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold uppercase text-rose-700 ring-1 ring-rose-200">
                        Lost
                      </span>
                    )}
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <span className={`${pill} ${VAX_CHIP[p.vax].cls} !px-2 !py-0.5 !text-[10px]`}>
                      <Syringe size={10} /> {VAX_CHIP[p.vax].label}
                    </span>
                    <span
                      className={`${pill} !px-2 !py-0.5 !text-[10px] ${
                        p.tagShortId
                          ? "bg-zinc-100 text-zinc-700 ring-zinc-200"
                          : "bg-zinc-50 text-zinc-400 ring-zinc-200"
                      }`}
                    >
                      <QrCode size={10} /> {p.tagShortId ?? "No tag"}
                    </span>
                  </div>
                  {!isAdopted && (
                    <button
                      type="button"
                      id={`handoff-${p.id}`}
                      onClick={() => onHandoff(p)}
                      className="mt-3 flex h-9 w-full items-center justify-center gap-1.5 rounded-[3px] border border-zinc-200 bg-white text-xs font-semibold text-zinc-700 shadow-sm transition-colors hover:border-brand-500 hover:bg-brand-50 hover:text-brand-700"
                    >
                      <HeartHandshake size={13} /> Adoption handoff
                    </button>
                  )}
                </li>
              ))}

              {isAdopted &&
                handoffs.map((h) => (
                  <li key={h.id} className="rounded-xl border border-brand-200 bg-brand-50/50 p-3">
                    <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
                      <Home size={14} className="text-brand-500" /> {h.petName}
                    </div>
                    <p className="mt-1 truncate text-xs text-zinc-600">→ {h.toEmail}</p>
                    <p className="mt-0.5 text-[11px] text-zinc-400">
                      {h.dateLabel}
                      {h.qrShortId ? ` · Tag ${h.qrShortId}` : ""}
                    </p>
                  </li>
                ))}

              {count === 0 && (
                <li className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-zinc-200 py-8 text-xs text-zinc-400">
                  Nothing here
                </li>
              )}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

/* ───────────────────────── Table ───────────────────────── */

function RosterTable({ pets, onHandoff }: { pets: RosterPet[]; onHandoff: (p: RosterPet) => void }) {
  if (pets.length === 0) {
    return <p className="py-12 text-center text-sm text-zinc-500">No pets match your search.</p>;
  }
  return (
    <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="bg-zinc-50 text-xs uppercase tracking-wider text-zinc-500 border-b border-zinc-200">
          <tr>
            <th className="px-4 py-3 font-semibold">Pet</th>
            <th className="px-4 py-3 font-semibold">Stage</th>
            <th className="px-4 py-3 font-semibold">Vaccines</th>
            <th className="px-4 py-3 font-semibold">Tag</th>
            <th className="px-4 py-3 font-semibold">Added</th>
            <th className="px-4 py-3 text-right font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100">
          {pets.map((p) => {
            const stage = STAGES.find((s) => s.key === p.stage)!;
            return (
              <tr key={p.id} className="transition-colors hover:bg-zinc-50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <PetAvatar pet={p} />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-zinc-900">{p.name}</p>
                      <p className="text-xs capitalize text-zinc-500">
                        {p.animalType.toLowerCase()} · {p.gender.toLowerCase()}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className={`${pill} ${stage.chip}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${stage.dot}`} /> {stage.label}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`${pill} ${VAX_CHIP[p.vax].cls}`}>{VAX_CHIP[p.vax].label}</span>
                </td>
                <td className="px-4 py-3 font-mono text-xs text-zinc-600">{p.tagShortId ?? "—"}</td>
                <td className="px-4 py-3 text-xs text-zinc-500">{p.createdAtLabel}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-2">
                    {p.stage !== "ADOPTED" && (
                      <button
                        type="button"
                        onClick={() => onHandoff(p)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-[3px] border border-zinc-200 bg-white px-3 text-xs font-semibold text-zinc-700 shadow-sm hover:border-brand-500 hover:bg-brand-50 hover:text-brand-700"
                      >
                        <HeartHandshake size={12} /> Handoff
                      </button>
                    )}
                    <Link
                      href={`/pets/${p.id}`}
                      className="inline-flex h-8 items-center gap-1 rounded-[3px] px-3 text-xs font-semibold text-zinc-500 hover:text-zinc-900"
                    >
                      View <ArrowRight size={12} />
                    </Link>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* ───────────────────────── 1-Click Adoption Handoff ───────────────────────── */

function HandoffModal({ pet, onClose }: { pet: RosterPet; onClose: () => void }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [isPending, startTransition] = useTransition();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await adoptionHandoffAction(pet.id, email);
      if (!res.success) {
        setError(res.error || "Handoff failed.");
        return;
      }
      setDone(true);
      router.refresh();
    });
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="handoff-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-t-3xl border border-zinc-200 bg-white shadow-2xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-zinc-200 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500">
              <HeartHandshake size={22} />
            </div>
            <div>
              <h3 id="handoff-title" className="font-heading text-lg font-bold text-zinc-900">
                Adoption handoff
              </h3>
              <p className="text-xs text-zinc-500">Transfer {pet.name} to a new parent</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-[3px] p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
          >
            <X size={18} />
          </button>
        </div>

        {done ? (
          <div className="p-6 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 size={30} />
            </div>
            <p className="font-heading text-lg font-bold text-zinc-900">{pet.name} is home!</p>
            <p className="mt-1 text-sm text-zinc-500">
              Ownership{pet.tagShortId ? ` and tag ${pet.tagShortId}` : ""} now belong to {email.trim().toLowerCase()}.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 h-11 w-full rounded-[3px] bg-brand-500 text-sm font-semibold text-white shadow-sm hover:bg-brand-600"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="p-5">
            <div className="mb-4 flex items-center gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-3">
              <PetAvatar pet={pet} size="h-12 w-12" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-zinc-900">{pet.name}</p>
                <p className="font-mono text-xs text-zinc-400">{pet.publicId.slice(0, 14)}</p>
              </div>
              <span className={`${pill} ${pet.tagShortId ? "bg-zinc-100 text-zinc-700 ring-zinc-200" : "bg-zinc-50 text-zinc-400 ring-zinc-200"}`}>
                <QrCode size={12} /> {pet.tagShortId ?? "No tag"}
              </span>
            </div>

            <label htmlFor="adopter-email" className="mb-1.5 block text-sm font-semibold text-zinc-800">
              New parent&apos;s email
            </label>
            <div className="relative">
              <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                id="adopter-email"
                type="email"
                required
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="adopter@example.com"
                className="h-12 w-full rounded-[3px] border border-zinc-200 bg-white pl-11 pr-4 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-brand-500 focus:outline-none"
              />
            </div>
            <p className="mt-2 text-xs text-zinc-500">They need an existing Fetchr Pet Parent account.</p>

            <ul className="mt-4 space-y-1.5 rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-xs text-zinc-600">
              <li className="flex items-center gap-2"><CheckCircle2 size={13} className="text-emerald-500" /> Pet ownership moves to the adopter</li>
              <li className="flex items-center gap-2"><CheckCircle2 size={13} className="text-emerald-500" /> QR tag stays linked to {pet.name}</li>
              <li className="flex items-center gap-2"><CheckCircle2 size={13} className="text-emerald-500" /> Medical history transfers with the profile</li>
              <li className="flex items-center gap-2"><AlertCircle size={13} className="text-amber-500" /> You lose edit access after handoff</li>
            </ul>

            {error && (
              <p className="mt-3 flex items-start gap-2 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700 border border-rose-200" role="alert">
                <AlertCircle size={15} className="mt-0.5 shrink-0" /> {error}
              </p>
            )}

            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row">
              <button
                type="button"
                onClick={onClose}
                className="h-12 flex-1 rounded-[3px] border border-zinc-200 bg-white text-sm font-semibold text-zinc-700 hover:bg-zinc-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                id="handoff-confirm"
                disabled={isPending || !email}
                className="flex h-12 flex-[1.4] items-center justify-center gap-2 rounded-[3px] bg-brand-500 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-600 disabled:opacity-60"
              >
                {isPending ? <Loader2 size={16} className="animate-spin" /> : <HeartHandshake size={16} />}
                {isPending ? "Transferring…" : "Confirm handoff"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
