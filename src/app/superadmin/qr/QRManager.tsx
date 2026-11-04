"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import {
  generateQRTagsAction,
  lookupQRAction,
  bulkUpdateQRStatusAction,
  deleteUnassignedQRTagsAction,
  updateUnassignedQRPasscodeAction,
  type GeneratedTagItem,
} from "@/app/actions/admin";
import * as XLSX from "xlsx";
import QRCode from "qrcode";
import {
  Download,
  Search,
  QrCode,
  ClipboardList,
  PackageSearch,
  AlertCircle,
  Factory,
  Layers,
  Building2,
  Loader2,
  CheckCircle2,
  Sparkles,
  Hash,
  Trash2,
  Pencil,
  Check,
  X,
  Lock,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { formatDate } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface QRTag {
  id: string;
  shortId: string;
  passcode: string;
  status: string;
  petId: string | null;
  s3Key: string;
  createdAt: Date | string;
  pet?: unknown;
}

interface QRManagerProps {
  recentTags: QRTag[];
  stats: {
    total: number;
    unassigned: number;
    active: number;
  };
  organisations: { id: string; name: string }[];
}

type Tab = "GENERATE" | "TABLE" | "SCAN";

const STAT_META: Record<string, { label: string; tint: string }> = {
  total: { label: "Total tags", tint: "text-white" },
  unassigned: { label: "Unassigned", tint: "text-amber-400" },
  active: { label: "Active", tint: "text-emerald-400" },
};

const STATUS_CHIP: Record<string, string> = {
  ACTIVE: "bg-emerald-500/10 text-emerald-400 ring-emerald-500/30",
  PENDING_PRINT: "bg-amber-500/10 text-amber-400 ring-amber-500/30",
  UNASSIGNED: "bg-sky-500/10 text-sky-400 ring-sky-500/30",
  INACTIVE: "bg-zinc-800/60 text-zinc-400 ring-zinc-700",
  REPLACED: "bg-zinc-800/60 text-zinc-400 ring-zinc-700",
};

const pill = "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1";

export function QRManager({ recentTags, stats, organisations }: QRManagerProps) {
  const [activeTab, setActiveTab] = useState<Tab>("GENERATE");
  const [isDeletingAllTop, startDeleteAllTop] = useTransition();
  const router = useRouter();

  const handleDeleteAllUnassignedTop = () => {
    if (!window.confirm(`Are you sure you want to permanently delete all ${stats.unassigned} unassigned QR tags?`)) {
      return;
    }
    startDeleteAllTop(async () => {
      await deleteUnassignedQRTagsAction();
      router.refresh();
    });
  };

  const tabs: { key: Tab; label: string; icon: typeof Factory }[] = [
    { key: "GENERATE", label: "Tag Factory", icon: Factory },
    { key: "TABLE", label: "Recent Tags", icon: ClipboardList },
    { key: "SCAN", label: "Scan to Reveal", icon: PackageSearch },
  ];

  return (
    <div>
      {/* Stats row */}
      <div className="mb-6 grid grid-cols-3 gap-3 lg:gap-5">
        {Object.entries(stats).map(([key, val]) => {
          const meta = STAT_META[key] ?? { label: key, tint: "text-white" };
          return (
            <div key={key} className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-4 sm:p-6 shadow-sm">
              <div>
                <div className={`font-heading text-3xl font-extrabold sm:text-4xl ${meta.tint}`}>{val}</div>
                <div className="mt-1 text-xs font-semibold uppercase tracking-wider text-zinc-500 sm:text-sm">
                  {meta.label}
                </div>
              </div>
              {key === "unassigned" && val > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  <a
                    href="/api/qr/bulk-download?status=UNASSIGNED"
                    id="mass-download-unassigned-top"
                    className="inline-flex items-center gap-1.5 rounded-[3px] bg-brand-500 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-brand-600"
                  >
                    <Download size={13} /> Download All Unassigned (.zip)
                  </a>
                  <button
                    type="button"
                    id="delete-all-unassigned-top"
                    onClick={handleDeleteAllUnassignedTop}
                    disabled={isDeletingAllTop}
                    className="inline-flex items-center gap-1.5 rounded-[3px] bg-red-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-red-700 disabled:opacity-60"
                  >
                    <Trash2 size={13} /> {isDeletingAllTop ? "Deleting..." : "Delete All Unassigned"}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        className="mb-6 flex w-full gap-1 overflow-x-auto rounded-[3px] border border-zinc-200 bg-zinc-100 p-1 sm:w-fit"
      >
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            id={`qr-tab-${key.toLowerCase()}`}
            role="tab"
            aria-selected={activeTab === key}
            type="button"
            onClick={() => setActiveTab(key)}
            className={`flex shrink-0 items-center gap-2 rounded-[3px] px-4 py-2 text-sm font-semibold transition-colors ${
              activeTab === key ? "bg-brand-500 text-white shadow-sm" : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            <Icon size={16} /> {label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === "GENERATE" && <FactoryTab organisations={organisations} />}
          {activeTab === "TABLE" && <TableTab recentTags={recentTags} />}
          {activeTab === "SCAN" && <ScanTab />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ───────────────────────── Tag Factory ───────────────────────── */

const MATERIALS = [
  {
    key: "ALUMINIUM",
    label: "Anodised Aluminium",
    note: "Lightweight, laser-etched",
    body: "from-zinc-200 via-zinc-300 to-zinc-500",
    ink: "text-zinc-900",
    swatch: "from-zinc-200 to-zinc-500",
  },
  {
    key: "ACRYLIC",
    label: "Matte Acrylic",
    note: "Brand orange, UV-printed",
    body: "bg-brand-500",
    ink: "text-white",
    swatch: "bg-brand-500",
  },
  {
    key: "STAINLESS",
    label: "Brushed Stainless",
    note: "Premium, scratch resistant",
    body: "bg-slate-300",
    ink: "text-slate-900",
    swatch: "bg-slate-300",
  },
  {
    key: "PVC",
    label: "Soft PVC",
    note: "Flexible, budget friendly",
    body: "bg-sky-500",
    ink: "text-white",
    swatch: "bg-sky-500",
  },
  {
    key: "SILICONE",
    label: "Silicone",
    note: "Rubberised, collar safe",
    body: "bg-zinc-800",
    ink: "text-white",
    swatch: "bg-zinc-800",
  },
] as const;

type Material = (typeof MATERIALS)[number];

const PRESETS = [50, 100, 250, 500, 1000];
const MAX_PREVIEW = 12;
const SAMPLE_IDS = ["K7M2QX", "P9R4TB", "A3F8ZD", "W5N6HC", "T2V9LJ", "R8B4YE", "M6G1XS", "D4C7PU", "H9J3KW", "Z1Q5NA", "F7T2VB", "L3E8RM"];

function TagPreview({
  material,
  label,
  qr,
  isSvgUrl,
}: {
  material: Material;
  label: string;
  qr: string | null;
  isSvgUrl?: boolean;
}) {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[200px]">
      {/* Die-cut line */}
      <div className="pointer-events-none absolute -inset-2 rounded-full border border-dashed border-brand-400/50" />
      {/* Tag body */}
      <div
        className={`absolute inset-0 rounded-full ${material.body} shadow-lg ring-1 ring-black/10`}
      >
        {/* Inner bevel */}
        <div className="absolute inset-[4%] rounded-full ring-1 ring-black/10" />
        {/* Key-ring hole */}
        <div className="absolute left-1/2 top-[5%] h-[9%] w-[9%] -translate-x-1/2 rounded-full bg-zinc-200 shadow-inner ring-1 ring-zinc-300" />
        {/* QR plate */}
        <div className="absolute left-[24%] top-[19%] aspect-square w-[52%] overflow-hidden rounded-[12%] bg-white p-[3%] shadow-md">
          {qr ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={qr}
              alt={`QR ${label}`}
              className={isSvgUrl ? "h-auto w-full object-top" : "h-full w-full"}
              draggable={false}
            />
          ) : (
            <div className="h-full w-full animate-pulse rounded bg-zinc-200" />
          )}
        </div>
        {/* Labels */}
        <div className={`absolute inset-x-0 top-[74%] text-center ${material.ink}`}>
          <div className="font-mono text-[11px] font-black tracking-[0.2em] sm:text-xs">{label}</div>
          <div className="mt-0.5 text-[8px] font-bold uppercase tracking-[0.25em] opacity-70">fetchr · scan me</div>
        </div>
      </div>
    </div>
  );
}

function FactoryTab({ organisations }: { organisations: { id: string; name: string }[] }) {
  const [count, setCount] = useState<number>(100);
  const [tenantId, setTenantId] = useState<string>("");
  const [materialKey, setMaterialKey] = useState<Material["key"]>("ACRYLIC");
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<{ success: boolean; error?: string; count?: number } | null>(null);
  const [batch, setBatch] = useState<GeneratedTagItem[] | null>(null);
  const [sampleQrs, setSampleQrs] = useState<(string | null)[]>(() => Array(MAX_PREVIEW).fill(null));

  const material = MATERIALS.find((m) => m.key === materialKey)!;
  const tenantName = organisations.find((o) => o.id === tenantId)?.name ?? "Unassigned stock";
  const clampedCount = Math.min(1000, Math.max(1, Number.isFinite(count) ? count : 1));

  // Sample QR codes for the preview grid (generated locally, never stored).
  useEffect(() => {
    let cancelled = false;
    Promise.all(
      SAMPLE_IDS.map((id) =>
        QRCode.toDataURL(`${window.location.origin}/tag/${id}`, { margin: 0, width: 240 }).catch(() => null),
      ),
    ).then((urls) => {
      if (!cancelled) setSampleQrs(urls);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const exportBatch = (tags: GeneratedTagItem[], qty: number) => {
    const data = tags.map((t) => ({
      ID: t.id,
      ShortID: t.shortId,
      Passcode: t.passcode,
      Status: t.status,
      ImageURL: t.s3Key,
      Tenant: tenantName,
      Material: material.label,
      CreatedAt: formatDate(t.createdAt),
    }));
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "NewQRTags");
    XLSX.writeFile(workbook, `fetchr_new_tags_${qty}.xlsx`);
  };

  const handleGenerate = () => {
    if (clampedCount >= 250 && !window.confirm(`Generate ${clampedCount} tags? Large batches can take a few minutes.`)) {
      return;
    }
    setBatch(null);
    startTransition(async () => {
      const res = await generateQRTagsAction(clampedCount, {
        organisationId: tenantId || null,
        material: material.key,
      });
      setResult(res);
      if (res.success && res.tags) {
        setBatch(res.tags);
        exportBatch(res.tags, clampedCount);
      }
    });
  };

  const previewTags = useMemo(() => {
    if (batch) return batch.slice(0, MAX_PREVIEW).map((t) => ({ label: t.shortId as string, qr: t.s3Key as string, svg: true }));
    return Array.from({ length: Math.min(clampedCount, MAX_PREVIEW) }, (_, i) => ({
      label: SAMPLE_IDS[i],
      qr: sampleQrs[i],
      svg: false,
    }));
  }, [batch, clampedCount, sampleQrs]);

  const shownCount = previewTags.length;
  const totalShown = batch ? batch.length : clampedCount;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
      {/* ── Config panel ── */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6 lg:col-span-4 shadow-sm">
        <h2 className="mb-1 flex items-center gap-2 font-heading text-lg font-bold text-zinc-900">
          <Sparkles size={18} className="text-brand-500" /> Batch configuration
        </h2>
        <p className="mb-6 text-sm text-zinc-500">Set up a manufacturer-ready run of circular die-cut tags.</p>

        {/* Quantity */}
        <div className="mb-6">
          <div className="mb-2 flex items-center justify-between">
            <label htmlFor="batch-quantity" className="flex items-center gap-2 text-sm font-semibold text-zinc-700">
              <Hash size={14} className="text-zinc-400" /> Batch quantity
            </label>
            <input
              aria-label="Batch quantity value"
              type="number"
              min={1}
              max={1000}
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              onBlur={() => setCount(clampedCount)}
              className="h-9 w-24 rounded-lg border border-zinc-300 bg-white px-3 text-right font-mono text-sm font-bold text-zinc-900 focus:border-brand-500 focus:outline-none"
            />
          </div>
          <input
            id="batch-quantity"
            type="range"
            min={1}
            max={1000}
            step={1}
            value={clampedCount}
            onChange={(e) => setCount(Number(e.target.value))}
            className="h-2 w-full cursor-pointer appearance-none rounded-full bg-zinc-200 accent-brand-500"
          />
          <div className="mt-3 flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setCount(p)}
                className={`rounded-[3px] px-3 py-1 text-xs font-bold ring-1 transition-colors ${
                  clampedCount === p
                    ? "bg-brand-50 text-brand-700 ring-brand-300"
                    : "bg-zinc-50 text-zinc-600 ring-zinc-200 hover:text-zinc-900 hover:bg-zinc-100"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Tenant */}
        <div className="mb-6">
          <label htmlFor="batch-tenant" className="mb-2 flex items-center gap-2 text-sm font-semibold text-zinc-700">
            <Building2 size={14} className="text-zinc-400" /> Target NGO / Tenant
          </label>
          <select
            id="batch-tenant"
            value={tenantId}
            onChange={(e) => setTenantId(e.target.value)}
            className="h-12 w-full rounded-xl border border-zinc-300 bg-white px-4 text-sm text-zinc-900 focus:border-brand-500 focus:outline-none"
          >
            <option value="">Unassigned stock (general)</option>
            {organisations.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          </select>
        </div>

        {/* Material */}
        <fieldset className="mb-6">
          <legend className="mb-2 flex items-center gap-2 text-sm font-semibold text-zinc-700">
            <Layers size={14} className="text-zinc-400" /> Material
          </legend>
          <div className="space-y-2">
            {MATERIALS.map((m) => {
              const selected = m.key === materialKey;
              return (
                <label
                  key={m.key}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition-colors ${
                    selected ? "border-brand-500 bg-brand-50/60" : "border-zinc-200 bg-zinc-50 hover:border-zinc-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="material"
                    value={m.key}
                    checked={selected}
                    onChange={() => setMaterialKey(m.key)}
                    className="sr-only"
                  />
                  <span className={`h-9 w-9 shrink-0 rounded-full ${m.swatch} ring-1 ring-black/10`} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-zinc-900">{m.label}</span>
                    <span className="block text-xs text-zinc-500">{m.note}</span>
                  </span>
                  {selected && <CheckCircle2 size={18} className="shrink-0 text-brand-500" />}
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* Summary + CTA */}
        <div className="mb-4 rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-sm">
          <dl className="space-y-1.5">
            <div className="flex justify-between gap-3"><dt className="text-zinc-500">Quantity</dt><dd className="font-semibold text-zinc-900">{clampedCount}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-zinc-500">Tenant</dt><dd className="truncate font-semibold text-zinc-900">{tenantName}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-zinc-500">Material</dt><dd className="font-semibold text-zinc-900">{material.label}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-zinc-500">Output</dt><dd className="font-semibold text-zinc-900">.xlsx + SVG art</dd></div>
          </dl>
        </div>

        <button
          type="button"
          id="generate-tags-btn"
          onClick={handleGenerate}
          disabled={isPending}
          className="flex h-14 w-full items-center justify-center gap-2 rounded-[3px] bg-brand-500 text-base font-bold text-white shadow-sm transition-all hover:bg-brand-600 disabled:opacity-70"
        >
          {isPending ? <Loader2 size={20} className="animate-spin" /> : <Factory size={20} />}
          {isPending ? `Generating ${clampedCount} tags…` : `Generate ${clampedCount} tags`}
        </button>
        <p className="mt-2 text-center text-xs text-zinc-500">
          Tenant and material are recorded in the export and activity log; tags are created as Unassigned.
        </p>

        {result?.success && (
          <p className="mt-4 flex items-start gap-2 rounded-xl bg-emerald-50 px-3 py-2.5 text-sm font-semibold text-emerald-700 border border-emerald-200">
            <CheckCircle2 size={16} className="mt-0.5 shrink-0" /> Generated {result.count} tags and downloaded the Excel manifest.
          </p>
        )}
        {result?.error && (
          <p className="mt-4 flex items-start gap-2 rounded-xl bg-rose-50 px-3 py-2.5 text-sm font-semibold text-rose-700 border border-rose-200" role="alert">
            <AlertCircle size={16} className="mt-0.5 shrink-0" /> {result.error}
          </p>
        )}
      </section>

      {/* ── Preview grid ── */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6 lg:col-span-8 shadow-sm">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-zinc-900">
              <QrCode size={18} className="text-brand-500" /> Die-cut preview
            </h2>
            <p className="text-xs text-zinc-500">
              {batch
                ? `Showing ${shownCount} of ${totalShown} generated tags`
                : `Sample layout · showing ${shownCount} of ${totalShown} (placeholder codes)`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className={`${pill} ${batch ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-zinc-100 text-zinc-600 ring-zinc-200"}`}>
              {batch ? "Batch ready" : "Preview"}
            </span>
            {batch && (
              <button
                type="button"
                onClick={() => exportBatch(batch, batch.length)}
                className="inline-flex h-9 items-center gap-1.5 rounded-[3px] border border-zinc-300 bg-white px-4 text-xs font-semibold text-zinc-700 shadow-sm hover:bg-zinc-50"
              >
                <Download size={13} /> Re-download manifest
              </button>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-5 sm:p-8">
          <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 xl:grid-cols-4">
            {previewTags.map((t, i) => (
              <TagPreview key={`${t.label}-${i}`} material={material} label={t.label} qr={t.qr} isSvgUrl={t.svg} />
            ))}
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-zinc-500">
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full border border-dashed border-brand-500" /> Die-cut line
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-zinc-300 ring-1 ring-zinc-400" /> Key-ring hole
          </span>
          <span>Each tag links to <span className="font-mono">/tag/&lt;ShortID&gt;</span></span>
        </div>
      </section>
    </div>
  );
}

/* ───────────────────────── Table Tab ───────────────────────── */

function TableTab({ recentTags }: { recentTags: QRTag[] }) {
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [editingPasscodeId, setEditingPasscodeId] = useState<string | null>(null);
  const [draftPasscode, setDraftPasscode] = useState<string>("");
  const [passcodeError, setPasscodeError] = useState<string | null>(null);
  const [isUpdating, startTransition] = useTransition();
  const router = useRouter();

  const handleSavePasscode = (tagId: string) => {
    setPasscodeError(null);
    startTransition(async () => {
      const res = await updateUnassignedQRPasscodeAction(tagId, draftPasscode);
      if (!res.success) {
        setPasscodeError(res.error || "Failed to update password.");
      } else {
        setEditingPasscodeId(null);
        router.refresh();
      }
    });
  };

  const filteredTags = useMemo(() => {
    if (filterStatus === "ALL") return recentTags;
    return recentTags.filter((t) => t.status === filterStatus);
  }, [recentTags, filterStatus]);

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredTags.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredTags.map((t) => t.id)));
    }
  };

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const handleBulkUpdate = (status: "ACTIVE" | "PENDING_PRINT") => {
    if (selectedIds.size === 0) return;
    startTransition(async () => {
      await bulkUpdateQRStatusAction(Array.from(selectedIds), status);
      setSelectedIds(new Set()); // clear selection after update
      router.refresh();
    });
  };

  const selectedUnassignedIds = useMemo(() => {
    return filteredTags
      .filter((t) => selectedIds.has(t.id) && t.status === "UNASSIGNED" && !t.petId)
      .map((t) => t.id);
  }, [filteredTags, selectedIds]);

  const handleDeleteSelectedUnassigned = () => {
    if (selectedUnassignedIds.length === 0) return;
    if (
      !window.confirm(
        `Delete ${selectedUnassignedIds.length} selected unassigned QR tag(s)? This cannot be undone.`
      )
    ) {
      return;
    }
    startTransition(async () => {
      await deleteUnassignedQRTagsAction(selectedUnassignedIds);
      setSelectedIds(new Set());
      router.refresh();
    });
  };

  const handleDeleteSingleUnassigned = (tag: QRTag) => {
    if (tag.status !== "UNASSIGNED" || tag.petId) return;
    if (!window.confirm(`Delete unassigned QR tag ${tag.shortId}? This cannot be undone.`)) {
      return;
    }
    startTransition(async () => {
      await deleteUnassignedQRTagsAction([tag.id]);
      const next = new Set(selectedIds);
      next.delete(tag.id);
      setSelectedIds(next);
      router.refresh();
    });
  };

  const handleDeleteAllUnassigned = () => {
    if (!window.confirm("Are you sure you want to permanently delete ALL unassigned QR tags?")) {
      return;
    }
    startTransition(async () => {
      await deleteUnassignedQRTagsAction();
      setSelectedIds(new Set());
      router.refresh();
    });
  };

  const downloadCSV = () => {
    const data = filteredTags.map((t) => ({
      ID: t.id,
      ShortID: t.shortId,
      Passcode: t.passcode,
      Status: t.status,
      ImageURL: t.s3Key,
      CreatedAt: formatDate(t.createdAt),
    }));
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "QRTags");
    XLSX.writeFile(workbook, "fetchr_qr_tags.xlsx");
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 p-4 sm:px-6">
        <div className="flex items-center gap-3">
          <h3 className="font-heading font-bold text-zinc-900">Recent Tags</h3>
          <select
            value={filterStatus}
            onChange={(e) => {
              setFilterStatus(e.target.value);
              setSelectedIds(new Set());
            }}
            className="h-9 rounded-[3px] border border-zinc-300 bg-white px-4 text-sm text-zinc-900 focus:border-brand-500 focus:outline-none"
            aria-label="Filter by status"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING_PRINT">Pending Print</option>
            <option value="UNASSIGNED">Unassigned</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>
        <div className="flex flex-wrap gap-2">
          {selectedIds.size > 0 && (
            <>
              <button
                onClick={() => handleBulkUpdate("ACTIVE")}
                disabled={isUpdating}
                className="inline-flex h-9 items-center rounded-[3px] bg-brand-500 px-4 text-xs font-semibold text-white shadow-sm hover:bg-brand-600 disabled:opacity-70"
              >
                {isUpdating ? "Updating..." : `Mark ${selectedIds.size} as Active`}
              </button>
              <a
                href={`/api/qr/bulk-download?ids=${encodeURIComponent(Array.from(selectedIds).join(","))}`}
                className="inline-flex h-9 items-center gap-1.5 rounded-[3px] border border-brand-500 bg-brand-50 px-4 text-xs font-semibold text-brand-700 shadow-sm hover:bg-brand-100"
              >
                <Download size={14} /> Download Selected QRs ({selectedIds.size}) (.zip)
              </a>
              {selectedUnassignedIds.length > 0 && (
                <button
                  type="button"
                  id="delete-selected-unassigned-btn"
                  onClick={handleDeleteSelectedUnassigned}
                  disabled={isUpdating}
                  className="inline-flex h-9 items-center gap-1.5 rounded-[3px] bg-red-600 px-4 text-xs font-semibold text-white shadow-sm hover:bg-red-700 disabled:opacity-70"
                >
                  <Trash2 size={14} /> Delete Selected Unassigned ({selectedUnassignedIds.length})
                </button>
              )}
            </>
          )}
          <a
            href="/api/qr/bulk-download?status=UNASSIGNED"
            id="mass-download-unassigned-btn"
            className="inline-flex h-9 items-center gap-1.5 rounded-[3px] bg-brand-500 px-4 text-xs font-semibold text-white shadow-sm hover:bg-brand-600"
          >
            <Download size={14} /> Mass Download Unassigned QRs (.zip)
          </a>
          <button
            type="button"
            id="delete-all-unassigned-table-btn"
            onClick={handleDeleteAllUnassigned}
            disabled={isUpdating}
            className="inline-flex h-9 items-center gap-1.5 rounded-[3px] bg-red-600 px-4 text-xs font-semibold text-white shadow-sm hover:bg-red-700 disabled:opacity-70"
          >
            <Trash2 size={14} /> Delete All Unassigned
          </button>
          <button
            onClick={downloadCSV}
            className="inline-flex h-9 items-center gap-1.5 rounded-[3px] border border-zinc-300 bg-white px-4 text-xs font-semibold text-zinc-700 shadow-sm hover:bg-zinc-50"
          >
            <Download size={14} /> Export to Excel
          </button>
        </div>
      </div>

      {passcodeError && (
        <div className="flex items-center gap-2 border-b border-rose-200 bg-rose-50 px-6 py-2.5 text-xs font-semibold text-rose-700">
          <AlertCircle size={14} /> {passcodeError}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-zinc-50 text-xs uppercase tracking-wider text-zinc-500 border-b border-zinc-200">
            <tr>
              <th className="w-10 px-4 py-3">
                <input
                  type="checkbox"
                  aria-label="Select all"
                  className="accent-brand-500"
                  checked={filteredTags.length > 0 && selectedIds.size === filteredTags.length}
                  onChange={toggleSelectAll}
                />
              </th>
              <th className="px-4 py-3 font-semibold">Short ID</th>
              <th className="px-4 py-3 font-semibold">Passcode</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Image</th>
              <th className="px-4 py-3 font-semibold">Created</th>
              <th className="px-4 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {filteredTags.map((tag) => (
              <tr
                key={tag.id}
                className={`cursor-pointer transition-colors hover:bg-zinc-50 ${selectedIds.has(tag.id) ? "bg-brand-50/50" : ""}`}
                onClick={(e) => {
                  const target = e.target as HTMLElement;
                  if (
                    target.tagName.toLowerCase() === "input" ||
                    target.tagName.toLowerCase() === "a" ||
                    target.tagName.toLowerCase() === "button" ||
                    target.closest("button")
                  )
                    return;
                  router.push(`/superadmin/qr/${tag.shortId}`);
                }}
              >
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    aria-label={`Select ${tag.shortId}`}
                    className="accent-brand-500"
                    checked={selectedIds.has(tag.id)}
                    onChange={() => toggleSelect(tag.id)}
                  />
                </td>
                <td className="px-4 py-3 font-mono text-base font-bold tracking-widest text-zinc-900">{tag.shortId}</td>
                <td className="px-4 py-3 font-mono text-zinc-700">
                  {editingPasscodeId === tag.id ? (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={draftPasscode}
                        onChange={(e) => setDraftPasscode(e.target.value)}
                        maxLength={64}
                        aria-label={`New password for ${tag.shortId}`}
                        className="h-8 w-36 rounded-[3px] border border-zinc-300 bg-white px-2 font-mono text-xs text-zinc-900 focus:border-brand-500 focus:outline-none"
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={() => handleSavePasscode(tag.id)}
                        disabled={isUpdating}
                        className="inline-flex h-8 items-center gap-1 rounded-[3px] bg-brand-500 px-2.5 text-xs font-semibold text-white hover:bg-brand-600 disabled:opacity-60"
                      >
                        <Check size={12} /> Save
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPasscodeId(null);
                          setPasscodeError(null);
                        }}
                        disabled={isUpdating}
                        className="inline-flex h-8 items-center rounded-[3px] border border-zinc-300 bg-white px-2 text-xs text-zinc-600 hover:bg-zinc-50"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span>{tag.passcode}</span>
                      {tag.petId === null && tag.status !== "ACTIVE" ? (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPasscodeId(tag.id);
                            setDraftPasscode(tag.passcode);
                            setPasscodeError(null);
                          }}
                          title="Change QR password (only allowed before assignment)"
                          className="inline-flex items-center gap-1 rounded-[3px] border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-sans text-[11px] font-semibold text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                        >
                          <Pencil size={11} /> Edit
                        </button>
                      ) : (
                        <span
                          className="inline-flex items-center gap-1 rounded bg-zinc-100 px-1.5 py-0.5 font-sans text-[10px] font-semibold text-zinc-500"
                          title="Password cannot be changed once the QR tag is assigned."
                        >
                          <Lock size={10} /> Locked
                        </span>
                      )}
                    </div>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span className={`${pill} ${STATUS_CHIP[tag.status] ?? STATUS_CHIP.INACTIVE}`}>{tag.status}</span>
                </td>
                <td className="px-4 py-3 text-xs">
                  <div className="flex items-center gap-3">
                    <a
                      href={`/api/qr/download?shortId=${tag.shortId}&name=${tag.shortId}`}
                      download={`QR_${tag.shortId}.png`}
                      className="font-semibold text-brand-600 underline underline-offset-2"
                    >
                      Download PNG
                    </a>
                    <a
                      href={`/api/qr/download?shortId=${tag.shortId}&name=${tag.shortId}&format=svg`}
                      download={`QR_${tag.shortId}.svg`}
                      className="font-semibold text-zinc-600 underline underline-offset-2 hover:text-zinc-900"
                    >
                      SVG
                    </a>
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-zinc-500">{formatDate(tag.createdAt)}</td>
                <td className="px-4 py-3 text-right text-xs">
                  {tag.status === "UNASSIGNED" && !tag.petId ? (
                    <button
                      type="button"
                      onClick={() => handleDeleteSingleUnassigned(tag)}
                      disabled={isUpdating}
                      className="inline-flex items-center gap-1 rounded-[3px] bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                    >
                      <Trash2 size={12} /> Delete
                    </button>
                  ) : (
                    <span className="text-zinc-400">—</span>
                  )}
                </td>
              </tr>
            ))}
            {filteredTags.length === 0 && (
              <tr>
                <td colSpan={7} className="py-10 text-center text-zinc-500">
                  No tags found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ───────────────────────── Scan Tab ───────────────────────── */

function ScanTab() {
  const [shortId, setShortId] = useState("");
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<{
    success: boolean;
    error?: string;
    qr?: { id: string; shortId: string; passcode: string; status: string; petId: string | null };
  } | null>(null);
  const [editingScanPasscode, setEditingScanPasscode] = useState(false);
  const [scanDraftPasscode, setScanDraftPasscode] = useState("");
  const [scanPasscodeError, setScanPasscodeError] = useState<string | null>(null);
  const router = useRouter();

  const handleScan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shortId || shortId.length !== 6) return;

    setEditingScanPasscode(false);
    setScanPasscodeError(null);
    startTransition(async () => {
      const res = await lookupQRAction(shortId.toUpperCase());
      setResult(res);
      setShortId(""); // clear input for next scan
    });
  };

  const handleSaveScanPasscode = () => {
    if (!result?.qr) return;
    setScanPasscodeError(null);
    startTransition(async () => {
      const res = await updateUnassignedQRPasscodeAction(result.qr!.id, scanDraftPasscode);
      if (!res.success) {
        setScanPasscodeError(res.error || "Failed to update password.");
      } else {
        setResult({
          ...result,
          qr: { ...result.qr!, passcode: res.passcode || scanDraftPasscode.trim() },
        });
        setEditingScanPasscode(false);
        router.refresh();
      }
    });
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-5">
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8 shadow-sm">
        <h2 className="mb-1 font-heading text-xl font-extrabold text-zinc-900">Scan to Reveal</h2>
        <p className="mb-6 text-sm text-zinc-500">
          Warehouse workers: scan or type the 6-character Short ID to view the passcode and status.
        </p>

        <form onSubmit={handleScan} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={shortId}
              onChange={(e) => setShortId(e.target.value)}
              placeholder="Scan Short ID..."
              maxLength={6}
              autoFocus
              className="h-14 w-full rounded-[3px] border border-zinc-300 bg-white pl-12 pr-4 text-xl font-bold uppercase tracking-widest text-zinc-900 placeholder:text-zinc-400 focus:border-brand-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={isPending || shortId.length !== 6}
            className="h-14 rounded-[3px] bg-brand-500 px-8 text-sm font-bold text-white shadow-sm hover:bg-brand-600 disabled:opacity-60"
          >
            Lookup
          </button>
        </form>

        {result?.error && (
          <p className="mt-5 flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 border border-rose-200" role="alert">
            <AlertCircle size={18} /> {result.error}
          </p>
        )}
      </section>

      <section className="flex min-h-[300px] items-center justify-center rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
        {result?.success && result.qr ? (
          <div className="text-center">
            <div className="mb-2 text-xs font-bold uppercase tracking-widest text-zinc-500">
              Passcode for {result.qr.shortId}
            </div>
            <div className="mb-4 break-all font-mono text-5xl font-black tracking-widest text-zinc-900 sm:text-6xl">
              {result.qr.passcode}
            </div>
            <div className="mb-4 flex items-center justify-center gap-2">
              <span className={`${pill} ${STATUS_CHIP[result.qr.status] ?? STATUS_CHIP.INACTIVE}`}>
                Status: {result.qr.status}
              </span>
              {result.qr.petId === null && result.qr.status !== "ACTIVE" ? (
                !editingScanPasscode && (
                  <button
                    type="button"
                    onClick={() => {
                      setScanDraftPasscode(result.qr!.passcode);
                      setScanPasscodeError(null);
                      setEditingScanPasscode(true);
                    }}
                    className="inline-flex items-center gap-1 rounded-[3px] border border-zinc-300 bg-white px-3 py-1 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                  >
                    <Pencil size={12} /> Change Password
                  </button>
                )
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-semibold text-zinc-500">
                  <Lock size={12} /> Password Locked (Assigned)
                </span>
              )}
            </div>
            {editingScanPasscode && (
              <div className="mt-3 flex flex-col items-center gap-2">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={scanDraftPasscode}
                    onChange={(e) => setScanDraftPasscode(e.target.value)}
                    maxLength={64}
                    className="h-9 w-44 rounded-[3px] border border-zinc-300 px-3 font-mono text-sm text-zinc-900 focus:border-brand-500 focus:outline-none"
                    placeholder="New password"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={handleSaveScanPasscode}
                    disabled={isPending}
                    className="inline-flex h-9 items-center gap-1 rounded-[3px] bg-brand-500 px-3 text-xs font-semibold text-white hover:bg-brand-600 disabled:opacity-60"
                  >
                    <Check size={14} /> Save
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingScanPasscode(false);
                      setScanPasscodeError(null);
                    }}
                    className="inline-flex h-9 items-center rounded-[3px] border border-zinc-300 bg-white px-2.5 text-xs text-zinc-600 hover:bg-zinc-50"
                  >
                    <X size={14} />
                  </button>
                </div>
                {scanPasscodeError && (
                  <p className="text-xs font-semibold text-rose-600">{scanPasscodeError}</p>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="text-center text-zinc-400">
            <PackageSearch size={64} className="mx-auto mb-4 text-zinc-300" />
            <p className="font-medium">Awaiting scan...</p>
          </div>
        )}
      </section>
    </div>
  );
}
