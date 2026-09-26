import { Loader2 } from "lucide-react";

export default function GlobalLoading() {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "50vh", flexDirection: "column", gap: "1rem", color: "var(--color-text-subtle)" }}>
      <Loader2 size={32} className="spin" color="var(--color-primary)" />
      <span style={{ fontWeight: 600, fontSize: "0.875rem", letterSpacing: "0.05em", textTransform: "uppercase" }}>Loading...</span>
      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .spin { animation: spin 1s linear infinite; }
      `}</style>
    </div>
  );
}
