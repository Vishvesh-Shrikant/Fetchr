"use client";

import { useState, useRef, useEffect, useTransition } from "react";
import Link from "next/link";
import { MoreVertical, Eye, Pencil, QrCode, Trash2, AlertTriangle, MapPin, MapPinOff, PowerOff, Loader2 } from "lucide-react";
import { toggleLostStatusAction, deactivatePetAction, deletePetAction } from "@/app/actions/pets";
import { useRouter } from "next/navigation";

interface Props {
  petId: string;
  petName: string;
  petStatus: string;
  publicId: string;
  shortId?: string;
}

export function PetActionsDropdown({ petId, petName, petStatus, publicId, shortId }: Props) {
  const [open, setOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setConfirmDelete(false);
        setError(null);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleToggleLost = () => {
    startTransition(async () => {
      const res = await toggleLostStatusAction(petId);
      if (!res.success) setError(res.error || "Failed");
      else { setOpen(false); router.refresh(); }
    });
  };

  const handleDeactivate = () => {
    startTransition(async () => {
      const res = await deactivatePetAction(petId);
      if (!res.success) setError(res.error || "Failed");
      else { setOpen(false); router.refresh(); }
    });
  };

  const handleDelete = () => {
    startTransition(async () => {
      const res = await deletePetAction(petId);
      if (!res.success) setError(res.error || "Failed");
      else { setOpen(false); }
    });
  };

  const isLost = petStatus === "LOST";
  const isInactive = petStatus === "INACTIVE";
  const canToggleLost = petStatus === "ACTIVE" || petStatus === "LOST";

  return (
    <div className="dropdown" ref={ref}>
      <button
        id={`pet-actions-${petId}`}
        type="button"
        onClick={() => { setOpen(!open); setConfirmDelete(false); setError(null); }}
        className="btn btn-ghost btn-icon btn-sm"
        aria-label="Actions"
        aria-expanded={open}
        disabled={isPending}
      >
        {isPending ? <Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} /> : <MoreVertical size={16} />}
      </button>
      {open && (
        <div className="dropdown-menu" role="menu">
          {shortId && (
            <Link href={`/tag/${shortId}`} className="dropdown-item" role="menuitem" target="_blank">
              <Eye size={14} /> View Public Profile
            </Link>
          )}
          <Link href={`/pets/${petId}`} className="dropdown-item" role="menuitem">
            <Eye size={14} /> Pet Details
          </Link>
          <Link href={`/pets/${petId}/edit`} className="dropdown-item" role="menuitem">
            <Pencil size={14} /> Edit
          </Link>
          {shortId && (
            <a
              href={`/api/qr/download?shortId=${shortId}&name=${encodeURIComponent(petName)}`}
              download={`QR_${petName}.png`}
              className="dropdown-item"
              role="menuitem"
              onClick={() => setOpen(false)}
            >
              <QrCode size={14} /> Download QR
            </a>
          )}
          <hr style={{ margin: "0.25rem 0", border: "none", borderTop: "1px solid var(--color-border)" }} />

          {/* Lost / Found toggle */}
          {canToggleLost && (
            <button
              type="button"
              className={`dropdown-item${isLost ? "" : " danger"}`}
              role="menuitem"
              onClick={handleToggleLost}
              disabled={isPending}
              style={{ color: isLost ? "var(--color-success)" : undefined }}
            >
              {isLost ? <MapPin size={14} /> : <MapPinOff size={14} />}
              {isLost ? "Mark as Found (Active)" : "Mark as Lost"}
            </button>
          )}

          {/* Deactivate */}
          {!isInactive && (
            <button
              type="button"
              className="dropdown-item"
              role="menuitem"
              onClick={handleDeactivate}
              disabled={isPending}
              style={{ color: "var(--color-warning)" }}
            >
              <PowerOff size={14} /> Deactivate
            </button>
          )}

          {/* Delete (only if inactive) */}
          {isInactive && !confirmDelete && (
            <button
              type="button"
              className="dropdown-item danger"
              role="menuitem"
              onClick={() => setConfirmDelete(true)}
            >
              <Trash2 size={14} /> Delete Permanently
            </button>
          )}
          {isInactive && confirmDelete && (
            <div style={{ padding: "0.5rem 1rem" }}>
              <p style={{ fontSize: "0.8rem", color: "var(--color-danger)", marginBottom: "0.5rem", fontWeight: 600 }}>
                Delete &ldquo;{petName}&rdquo;? This cannot be undone.
              </p>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={handleDelete}
                  disabled={isPending}
                  style={{ flex: 1, fontSize: "0.75rem" }}
                >
                  {isPending ? "Deleting…" : "Yes, Delete"}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setConfirmDelete(false)}
                  style={{ flex: 1, fontSize: "0.75rem" }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {error && (
            <p style={{ padding: "0.5rem 1rem", fontSize: "0.75rem", color: "var(--color-danger)" }}>{error}</p>
          )}
        </div>
      )}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
