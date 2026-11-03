"use client";

import { useState, useTransition } from "react";
import { Trash2, XCircle, MapPin, MapPinOff } from "lucide-react";
import { deletePetAction, toggleLostStatusAction } from "@/app/actions/pets";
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
    setError(null);
    startTransition(async () => {
      const res = await toggleLostStatusAction(petId);
      if (!res.success) setError(res.error || "Failed");
      else router.refresh();
    });
  };

  const handleDelete = () => {
    setError(null);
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
      {(petStatus === "ACTIVE" || petStatus === "LOST") && (
        <button
          id="toggle-lost-btn"
          type="button"
          onClick={handleToggleLost}
          disabled={isPending}
          className={petStatus === "LOST" ? "btn btn-sm" : "btn btn-danger btn-sm"}
          style={
            petStatus === "LOST"
              ? { backgroundColor: "var(--color-success)", color: "#fff", borderColor: "var(--color-success)" }
              : undefined
          }
        >
          {petStatus === "LOST" ? <MapPin size={14} /> : <MapPinOff size={14} />}
          {isPending ? "Updating…" : petStatus === "LOST" ? "Mark as Found" : "Mark as Lost"}
        </button>
      )}

      <button
        id="delete-pet-btn"
        type="button"
        onClick={() => setShowDeleteModal(true)}
        disabled={isPending}
        className="btn btn-secondary btn-sm"
        style={{ color: "var(--color-danger)", borderColor: "var(--color-danger)" }}
      >
        <Trash2 size={14} /> Remove
      </button>

      {error && (
        <div style={{ display: "flex", alignItems: "center", gap: "0.375rem", padding: "0.375rem 0.75rem", backgroundColor: "var(--color-danger-bg)", color: "var(--color-danger)", fontSize: "0.8125rem", borderRadius: 4 }}>
          <XCircle size={14} /> {error}
        </div>
      )}

      {/* ── Delete Confirmation Modal ────────────────────────────────────── */}
      {showDeleteModal && (
        <div className="modal-overlay" role="dialog" aria-modal aria-labelledby="delete-modal-title">
          <div className="modal">
            <div className="modal-header">
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                <div style={{ width: 40, height: 40, backgroundColor: "var(--color-danger-bg)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--color-danger)" }}>
                  <Trash2 size={20} />
                </div>
                <h2 id="delete-modal-title" style={{ fontSize: "1.125rem", fontWeight: 700 }}>Remove &ldquo;{petName}&rdquo;?</h2>
              </div>
            </div>
            <div className="modal-body">
              <p style={{ color: "var(--color-danger)", fontWeight: 600, marginBottom: "0.75rem" }}>
                This cannot be undone.
              </p>
              <p style={{ fontSize: "0.9375rem", color: "var(--color-text-muted)", lineHeight: 1.7 }}>
                Permanently removing <strong>{petName}</strong> will:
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
                <Trash2 size={14} /> {isPending ? "Removing…" : "Yes, Remove Permanently"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
