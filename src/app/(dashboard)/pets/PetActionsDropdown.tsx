"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { MoreVertical, Eye, Pencil, QrCode, Trash2, AlertTriangle } from "lucide-react";

interface Props {
  petId: string;
  petName: string;
  petStatus: string;
  publicId: string;
}

export function PetActionsDropdown({ petId, petName, petStatus, publicId }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div className="dropdown" ref={ref}>
      <button
        id={`pet-actions-${petId}`}
        type="button"
        onClick={() => setOpen(!open)}
        className="btn btn-ghost btn-icon btn-sm"
        aria-label="Actions"
        aria-expanded={open}
      >
        <MoreVertical size={16} />
      </button>
      {open && (
        <div className="dropdown-menu" role="menu">
          <Link href={`/p/${publicId}`} className="dropdown-item" role="menuitem" target="_blank">
            <Eye size={14} /> View Public Profile
          </Link>
          <Link href={`/pets/${petId}`} className="dropdown-item" role="menuitem">
            <Eye size={14} /> Pet Details
          </Link>
          <Link href={`/pets/${petId}/edit`} className="dropdown-item" role="menuitem">
            <Pencil size={14} /> Edit
          </Link>
          <Link href={`/pets/${petId}/qr`} className="dropdown-item" role="menuitem">
            <QrCode size={14} /> Download QR
          </Link>
          <hr style={{ margin: "0.25rem 0", border: "none", borderTop: "1px solid var(--color-border)" }} />
          {petStatus !== "INACTIVE" ? (
            <Link href={`/pets/${petId}`} className="dropdown-item danger" role="menuitem">
              <AlertTriangle size={14} /> Deactivate
            </Link>
          ) : (
            <Link href={`/pets/${petId}`} className="dropdown-item danger" role="menuitem">
              <Trash2 size={14} /> Delete Permanently
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
