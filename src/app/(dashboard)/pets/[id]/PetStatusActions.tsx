"use client";

import { useState, useTransition } from "react";
import { AlertTriangle, Trash2, PowerOff, XCircle, MapPin, MapPinOff } from "lucide-react";
import { deactivatePetAction, deletePetAction, toggleLostStatusAction } from "@/app/actions/pets";
import { useRouter } from "next/navigation";

interface Props {
  petId: string;
  petName: string;
  petStatus: string;
}

export function PetStatusActions({ petId, petName, petStatus }: Props) {
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleToggleLost = () => {
    startTransition(async () => {
      const res = await toggleLostStatusAction(petId);
      if (!res.success) setError(res.error || "Failed");
      else router.refresh();
    });
  };

  const handleDeactivate = () => {
    startTransition(async () => {
      const res = await deactivatePetAction(petId);
      if (!res.success) setError(res.error || "Failed");
      else router.refresh();
    });
  };

  const handleDelete = () => {
    startTransition(async () => {
      const res = await deletePetAction(petId);
      if (!res.success) {
        setError(res.error || "Failed");
      } else {
        setShowDeleteModal(false);
        router.push("/pets");
      }
    });
  };

  return (
    <>
      <div style={{ borderTop: "1px solid var(--color-border)", paddingTop: "1.5rem" }}>
        <h3 style={{ fontSize: "0.875rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em", color: "var(--color-text-subtle)", marginBottom: "1rem" }}>
          Danger Zone
        </h3>

        {error && (
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.75rem", backgroundColor: "var(--color-danger-bg)", color: "var(--color-danger)", fontSize: "0.875rem", marginBottom: "1rem" }}>
            <XCircle size={14} /> {error}
          </div>
        )}

        {/* Lost / Found Toggle */}
        {(petStatus === "ACTIVE" || petStatus === "LOST") && (
          <div style={{ display: "flex", alignItems: "flex-start", gap: "1rem", padding: "1rem", border: `1px solid ${petStatus === "LOST" ? "var(--color-success)" : "var(--color-danger-bg)"}`, backgroundColor: petStatus === "LOST" ? "var(--color-success-bg)" : "var(--color-danger-bg)", marginBottom: "1rem" }}>
            {petStatus === "LOST" ? (
              <MapPin size={20} color="var(--color-success)" style={{ flexShrink: 0, marginTop: 2 }} />
            ) : (
              <MapPinOff size={20} color="var(--color-danger)" style={{ flexShrink: 0, marginTop: 2 }} />
            )}
            <div style={{ flex: 1 }}>
              <p style={{ fontWeight: 600, fontSize: "0.9375rem", marginBottom: "0.375rem", color: petStatus === "LOST" ? "var(--color-success)" : "var(--color-danger)" }}>
                {petStatus === "LOST" ? "This pet is marked as LOST" : "Mark Pet as Lost"}
              </p>
              <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", marginBottom: "1rem" }}>
                {petStatus === "LOST"
                  ? "If your pet has been found, click below to restore their status to Active."
                  : "Report this pet as lost so others can help locate them. Their profile will be highlighted as LOST."}
              </p>
              <button
                id="toggle-lost-btn"
                type="button"
                onClick={handleToggleLost}
                disabled={isPending}
                className="btn btn-sm"
                style={petStatus === "LOST"
                  ? { backgroundColor: "var(--color-success)", color: "#fff", borderColor: "var(--color-success)" }
                  : { backgroundColor: "var(--color-danger)", color: "#fff", borderColor: "var(--color-danger)" }
                }
              >
                {petStatus === "LOST" ? <MapPin size={14} /> : <MapPinOff size={14} />}
                {isPending ? "Updating…" : petStatus === "LOST" ? "Mark as Found (Active)" : "Mark as Lost"}
              </button>
            </div>
          </div>
        )}

        {petStatus !== "INACTIVE" ? (
          <div style={{ display: "flex", alignItems: "flex-start", gap: "1rem", padding: "1rem", border: "1px solid var(--color-border)" }}>
            <AlertTriangle size={20} color="var(--color-warning)" style={{ flexShrink: 0, marginTop: 2 }} />
            <div style={{ flex: 1 }}>
              <p style={{ fontWeight: 600, fontSize: "0.9375rem", marginBottom: "0.375rem" }}>Deactivate Pet</p>
              <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", marginBottom: "1rem" }}>
                This marks the pet as inactive. QR scans will still work but the pet won&apos;t appear in active lists.
              </p>
              <button
                id="deactivate-pet-btn"
                type="button"
                onClick={handleDeactivate}
                disabled={isPending}
                className="btn btn-secondary btn-sm"
                style={{ color: "var(--color-warning)", borderColor: "var(--color-warning)" }}
              >
                <PowerOff size={14} /> {isPending ? "Deactivating…" : "Deactivate Pet"}
              </button>
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", alignItems: "flex-start", gap: "1rem", padding: "1rem", border: "1px solid #fecaca", backgroundColor: "var(--color-danger-bg)" }}>
            <Trash2 size={20} color="var(--color-danger)" style={{ flexShrink: 0, marginTop: 2 }} />
            <div style={{ flex: 1 }}>
              <p style={{ fontWeight: 700, fontSize: "0.9375rem", color: "var(--color-danger)", marginBottom: "0.375rem" }}>Permanently Delete</p>
              <p style={{ fontSize: "0.875rem", color: "var(--color-danger)", marginBottom: "1rem", opacity: 0.8 }}>
                This action cannot be undone. The pet record, medical history, and QR link will be permanently erased.
              </p>
              <button
                id="delete-pet-btn"
                type="button"
                onClick={() => setShowDeleteModal(true)}
                disabled={isPending}
                className="btn btn-danger btn-sm"
              >
                <Trash2 size={14} /> Permanently Delete
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Delete Confirmation Modal ────────────────────────────────────── */}
      {showDeleteModal && (
        <div className="modal-overlay" role="dialog" aria-modal aria-labelledby="delete-modal-title">
          <div className="modal">
            <div className="modal-header">
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                <div style={{ width: 40, height: 40, backgroundColor: "var(--color-danger-bg)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--color-danger)" }}>
                  <Trash2 size={20} />
                </div>
                <h2 id="delete-modal-title" style={{ fontSize: "1.125rem", fontWeight: 700 }}>Delete &ldquo;{petName}&rdquo;?</h2>
              </div>
            </div>
            <div className="modal-body">
              <p style={{ color: "var(--color-danger)", fontWeight: 600, marginBottom: "0.75rem" }}>
                ⚠️ This cannot be undone.
              </p>
              <p style={{ fontSize: "0.9375rem", color: "var(--color-text-muted)", lineHeight: 1.7 }}>
                Permanently deleting <strong>{petName}</strong> will:
              </p>
              <ul style={{ marginTop: "0.75rem", paddingLeft: "1.5rem", color: "var(--color-text-muted)", fontSize: "0.9375rem", lineHeight: 2 }}>
                <li>Erase all medical history</li>
                <li>Unlink and reset the QR tag to <strong>UNASSIGNED</strong></li>
                <li>Remove the public pet profile permanently</li>
              </ul>
            </div>
            <div className="modal-footer">
              <button type="button" onClick={() => setShowDeleteModal(false)} className="btn btn-secondary btn-sm" id="delete-cancel-btn">
                Cancel
              </button>
              <button
                id="delete-confirm-btn"
                type="button"
                onClick={handleDelete}
                disabled={isPending}
                className="btn btn-danger btn-sm"
              >
                <Trash2 size={14} /> {isPending ? "Deleting…" : "Yes, Delete Permanently"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
