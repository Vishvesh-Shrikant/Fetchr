"use client";

import { useState, useTransition } from "react";
import { submitFinderReportAction } from "@/app/actions/finder";
import { CheckCircle2, Navigation, AlertTriangle } from "lucide-react";

export function ReportFoundForm({ petId, petName }: { petId: string; petName: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    const formData = new FormData(e.currentTarget);
    
    startTransition(async () => {
      const res = await submitFinderReportAction(petId, formData);
      if (res.success) {
        setSuccess(true);
      } else {
        setError(res.error || "Failed to submit report.");
      }
    });
  };

  if (!isOpen && !success) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        style={{
          width: "100%",
          padding: "1.25rem",
          backgroundColor: "var(--color-danger)",
          color: "white",
          border: "none",
          fontWeight: 800,
          fontSize: "1.125rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "0.75rem",
          cursor: "pointer",
          animation: "pulse 2s infinite"
        }}
      >
        <AlertTriangle size={24} />
        I FOUND {petName.toUpperCase()}
      </button>
    );
  }

  if (success) {
    return (
      <div style={{ backgroundColor: "var(--color-success-bg)", padding: "2rem", textAlign: "center", border: "1px solid var(--color-border)" }}>
        <CheckCircle2 size={48} color="var(--color-success)" style={{ margin: "0 auto 1rem" }} />
        <h3 style={{ fontSize: "1.25rem", fontWeight: 800, color: "var(--color-success)" }}>Report Sent!</h3>
        <p style={{ marginTop: "0.5rem", color: "var(--color-text)" }}>
          Thank you for reporting. The owner has been notified of {petName}&apos;s location.
        </p>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: "var(--color-danger-bg)", border: "1px solid var(--color-danger)", padding: "2rem" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.5rem", color: "var(--color-danger)" }}>
        <AlertTriangle size={28} />
        <h3 style={{ fontSize: "1.25rem", fontWeight: 800 }}>Report Found Pet</h3>
      </div>
      
      <p style={{ marginBottom: "1.5rem", color: "var(--color-text-muted)" }}>
        Please provide your contact details and where you found {petName}. The owner will be notified instantly.
      </p>
      
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <div>
          <label className="form-label">Your Name</label>
          <input name="name" type="text" required className="form-input" placeholder="E.g. Jane Doe" />
        </div>
        <div>
          <label className="form-label">Phone Number (Optional but recommended)</label>
          <input name="phone" type="tel" className="form-input" placeholder="E.g. +1 234 567 890" />
        </div>
        <div>
          <label className="form-label">Location Found</label>
          <input name="location" type="text" required className="form-input" placeholder="E.g. Central Park near the fountain" />
        </div>
        <div>
          <label className="form-label">Message (Optional)</label>
          <textarea name="message" className="form-input" rows={3} placeholder={`E.g. ${petName} is safe with me...`} />
        </div>
        
        {error && (
          <div style={{ color: "var(--color-danger)", fontSize: "0.875rem", fontWeight: 600 }}>{error}</div>
        )}
        
        <div style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
          <button type="button" onClick={() => setIsOpen(false)} className="btn btn-secondary" style={{ flex: 1 }}>
            Cancel
          </button>
          <button type="submit" disabled={isPending} className="btn btn-primary" style={{ flex: 2, backgroundColor: "var(--color-danger)", borderColor: "var(--color-danger)", color: "white" }}>
            {isPending ? "Sending..." : "Send Alert"}
          </button>
        </div>
      </form>
    </div>
  );
}
