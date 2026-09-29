"use client";

import { useState, useTransition, useMemo } from "react";
import { generateQRTagsAction, lookupQRAction, bulkUpdateQRStatusAction } from "@/app/actions/admin";
import { Download, PlusCircle, Search, QrCode, ClipboardList, PackageSearch, AlertCircle, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface QRTag {
  id: string;
  shortId: string;
  passcode: string;
  status: string;
  petId: string | null;
  s3Key: string;
  createdAt: any;
  pet?: any;
}

interface QRManagerProps {
  recentTags: QRTag[];
  stats: {
    total: number;
    unassigned: number;
    active: number;
  };
}

export function QRManager({ recentTags, stats }: QRManagerProps) {
  const [activeTab, setActiveTab] = useState<"GENERATE" | "TABLE" | "SCAN">("GENERATE");

  return (
    <div>
      {/* Stats row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {Object.entries(stats).map(([key, val]) => (
          <div key={key} className="bg-white border border-gray-200 rounded-xl p-6 text-center shadow-sm">
            <div className="text-4xl font-extrabold text-gray-900 mb-2">{val}</div>
            <div className="text-sm font-bold text-gray-500 uppercase tracking-wider">
              {key}
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-8 p-1 bg-gray-100 rounded-full w-fit">
        <button
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors ${activeTab === "GENERATE" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-900"}`}
          onClick={() => setActiveTab("GENERATE")}
        >
          <PlusCircle size={16} /> Mass Generate
        </button>
        <button
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors ${activeTab === "TABLE" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-900"}`}
          onClick={() => setActiveTab("TABLE")}
        >
          <ClipboardList size={16} /> Recent Tags
        </button>
        <button
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors ${activeTab === "SCAN" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-900"}`}
          onClick={() => setActiveTab("SCAN")}
        >
          <PackageSearch size={16} /> Scan to Reveal
        </button>
      </div>

      {/* Tab Content */}
      <div style={{ backgroundColor: "var(--color-surface)", border: "1px solid var(--color-border)", minHeight: 400, position: "relative", overflow: "hidden" }}>
        <AnimatePresence mode="wait">
          {activeTab === "GENERATE" && (
            <motion.div key="GENERATE" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
              <GenerateTab />
            </motion.div>
          )}
          {activeTab === "TABLE" && (
            <motion.div key="TABLE" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
              <TableTab recentTags={recentTags} />
            </motion.div>
          )}
          {activeTab === "SCAN" && (
            <motion.div key="SCAN" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
              <ScanTab />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ─── Generate Tab ─────────────────────────────────────────────────────────────

function GenerateTab() {
  const [count, setCount] = useState<number>(50);
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<{ success: boolean; error?: string; count?: number } | null>(null);

  const handleGenerate = () => {
    startTransition(async () => {
      const res = await generateQRTagsAction(count);
      setResult(res);
      if (res.success && res.tags) {
        const data = res.tags.map(t => ({
          ID: t.id,
          ShortID: t.shortId,
          Passcode: t.passcode,
          Status: t.status,
          ImageURL: t.s3Key,
          CreatedAt: formatDate(t.createdAt),
        }));
        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "NewQRTags");
        XLSX.writeFile(workbook, `fetchr_new_tags_${count}.xlsx`);
      }
    });
  };

  return (
    <div style={{ padding: "3rem", maxWidth: 600, margin: "0 auto", textAlign: "center" }}>
      <QrCode size={48} color="var(--color-primary)" style={{ margin: "0 auto 1.5rem" }} />
      <h2 style={{ fontSize: "1.5rem", fontWeight: 800, marginBottom: "0.75rem" }}>Generate New QR Tags</h2>
      <p style={{ color: "var(--color-text-muted)", marginBottom: "2rem" }}>
        Generate batches of unassigned QR tags. These will be added to the database and can be exported as a CSV for printing.
      </p>

      <div style={{ display: "flex", gap: "1rem", justifyContent: "center", marginBottom: "2rem" }}>
        <input
          type="number"
          min="1"
          max="1000"
          value={count}
          onChange={(e) => setCount(Number(e.target.value))}
          className="form-input"
          style={{ width: 120, fontSize: "1.25rem", textAlign: "center", fontWeight: 700 }}
        />
        <button
          onClick={handleGenerate}
          disabled={isPending}
          className={buttonVariants({ variant: "default", size: "lg", className: "w-40" })}
        >
          {isPending ? "Generating..." : "Generate Tags"}
        </button>
      </div>

      {result?.success && (
        <div style={{ padding: "1rem", backgroundColor: "var(--color-success-bg)", color: "var(--color-success)", fontWeight: 600 }}>
          Successfully generated {result.count} new tags. Refresh the Table tab to view them.
        </div>
      )}
      {result?.error && (
        <div style={{ padding: "1rem", backgroundColor: "var(--color-danger-bg)", color: "var(--color-danger)", fontWeight: 600 }}>
          {result.error}
        </div>
      )}
    </div>
  );
}

// ─── Table Tab ────────────────────────────────────────────────────────────────

function TableTab({ recentTags }: { recentTags: QRTag[] }) {
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isUpdating, startTransition] = useTransition();
  const router = useRouter();

  const filteredTags = useMemo(() => {
    if (filterStatus === "ALL") return recentTags;
    return recentTags.filter(t => t.status === filterStatus);
  }, [recentTags, filterStatus]);

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredTags.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredTags.map(t => t.id)));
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
    });
  };

  const downloadCSV = () => {
    const data = filteredTags.map(t => ({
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
    <div>
      <div style={{ padding: "1rem 1.5rem", borderBottom: "1px solid var(--color-border)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <h3 style={{ fontWeight: 700 }}>Recent Tags</h3>
          <select 
            value={filterStatus} 
            onChange={(e) => { setFilterStatus(e.target.value); setSelectedIds(new Set()); }}
            className="form-input" 
            style={{ width: "auto", padding: "0.25rem 2rem 0.25rem 0.75rem", fontSize: "0.875rem" }}
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING_PRINT">Pending Print</option>
            <option value="UNASSIGNED">Unassigned</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>
        <div className="flex gap-2">
          {selectedIds.size > 0 && (
            <button 
              onClick={() => handleBulkUpdate("ACTIVE")} 
              disabled={isUpdating}
              className={buttonVariants({ variant: "default", size: "sm" })}
            >
              {isUpdating ? "Updating..." : `Mark ${selectedIds.size} as Active`}
            </button>
          )}
          <button onClick={downloadCSV} className={buttonVariants({ variant: "outline", size: "sm", className: "gap-2" })}>
            <Download size={14} /> Export to Excel
          </button>
        </div>
      </div>
      <table className="data-table">
        <thead>
          <tr>
            <th style={{ width: "40px" }}>
              <input 
                type="checkbox" 
                checked={filteredTags.length > 0 && selectedIds.size === filteredTags.length}
                onChange={toggleSelectAll}
              />
            </th>
            <th>Short ID</th>
            <th>Passcode</th>
            <th>Status</th>
            <th>Image</th>
            <th>Created</th>
          </tr>
        </thead>
        <tbody>
          {filteredTags.map((tag) => (
            <tr 
              key={tag.id} 
              className={selectedIds.has(tag.id) ? "selected-row" : ""}
              onClick={(e) => {
                const target = e.target as HTMLElement;
                if (target.tagName.toLowerCase() === "input" || target.tagName.toLowerCase() === "a") return;
                router.push(`/superadmin/qr/${tag.shortId}`);
              }}
              style={{ cursor: "pointer" }}
            >
              <td>
                <input 
                  type="checkbox" 
                  checked={selectedIds.has(tag.id)}
                  onChange={() => toggleSelect(tag.id)}
                />
              </td>
              <td style={{ fontFamily: "monospace", fontSize: "1rem", fontWeight: 700, letterSpacing: "0.1em" }}>{tag.shortId}</td>
              <td style={{ fontFamily: "monospace", color: "var(--color-text-muted)" }}>{tag.passcode}</td>
              <td>
                <span className={`badge badge-${tag.status.toLowerCase()}`}>{tag.status}</span>
              </td>
              <td style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)" }}>
                {tag.s3Key ? (
                  <a href={`https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/tag/${tag.shortId}`} target="_blank" rel="noreferrer" style={{ textDecoration: "underline", color: "var(--color-primary)" }}>View QR</a>
                ) : (
                  "—"
                )}
              </td>
              <td style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)" }}>{formatDate(tag.createdAt)}</td>
            </tr>
          ))}
          {filteredTags.length === 0 && (
            <tr>
              <td colSpan={5} style={{ textAlign: "center", padding: "2rem", color: "var(--color-text-muted)" }}>No tags found.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

// ─── Scan Tab ─────────────────────────────────────────────────────────────────

function ScanTab() {
  const [shortId, setShortId] = useState("");
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<{ success: boolean; error?: string; qr?: any } | null>(null);

  const handleScan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shortId || shortId.length !== 6) return;
    
    startTransition(async () => {
      const res = await lookupQRAction(shortId.toUpperCase());
      setResult(res);
      setShortId(""); // clear input for next scan
    });
  };

  return (
    <div style={{ display: "flex", minHeight: 400 }}>
      <div style={{ flex: 1, padding: "3rem", borderRight: "1px solid var(--color-border)", display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <h2 style={{ fontSize: "1.5rem", fontWeight: 800, marginBottom: "0.5rem" }}>Scan to Reveal</h2>
        <p style={{ color: "var(--color-text-muted)", marginBottom: "2rem" }}>
          Warehouse workers: Scan or type the 6-character Short ID to view the passcode and status.
        </p>

        <form onSubmit={handleScan} style={{ display: "flex", gap: "1rem" }}>
          <div style={{ position: "relative", flex: 1 }}>
            <Search size={20} color="var(--color-text-subtle)" style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)" }} />
            <input
              type="text"
              value={shortId}
              onChange={(e) => setShortId(e.target.value)}
              placeholder="Scan Short ID..."
              maxLength={6}
              className="form-input"
              autoFocus
              style={{ paddingLeft: "3rem", fontSize: "1.25rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em" }}
            />
          </div>
          <button type="submit" disabled={isPending || shortId.length !== 6} className={buttonVariants({ variant: "default", className: "px-8" })}>
            Lookup
          </button>
        </form>

        {result?.error && (
          <div style={{ marginTop: "1.5rem", display: "flex", alignItems: "center", gap: "0.5rem", padding: "1rem", backgroundColor: "var(--color-danger-bg)", color: "var(--color-danger)", fontWeight: 600 }}>
            <AlertCircle size={18} /> {result.error}
          </div>
        )}
      </div>

      <div style={{ flex: 1, backgroundColor: "var(--color-bg)", display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
        {result?.success && result.qr ? (
          <div style={{ textAlign: "center", animation: "slideIn 0.3s ease" }}>
            <div style={{ fontSize: "0.875rem", textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--color-text-muted)", fontWeight: 700, marginBottom: "0.5rem" }}>
              Passcode for {result.qr.shortId}
            </div>
            <div className="mono" style={{ fontSize: "4rem", fontWeight: 900, color: "var(--color-text)", letterSpacing: "0.1em", lineHeight: 1, marginBottom: "1.5rem" }}>
              {result.qr.passcode}
            </div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", padding: "0.5rem 1rem", backgroundColor: "var(--color-surface)", border: "1px solid var(--color-border)" }}>
              <span style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", fontWeight: 600, textTransform: "uppercase" }}>Status:</span>
              <span className={`badge badge-${result.qr.status.toLowerCase()}`}>{result.qr.status}</span>
            </div>
          </div>
        ) : (
          <div style={{ textAlign: "center", color: "var(--color-text-subtle)", opacity: 0.5 }}>
            <PackageSearch size={64} style={{ margin: "0 auto 1rem" }} />
            <p style={{ fontWeight: 500 }}>Awaiting scan...</p>
          </div>
        )}
      </div>
    </div>
  );
}
