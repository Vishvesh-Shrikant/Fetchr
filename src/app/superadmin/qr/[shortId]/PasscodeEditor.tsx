"use client";

import { useState, useTransition } from "react";
import { updateUnassignedQRPasscodeAction } from "@/app/actions/admin";
import { Pencil, Check, X, Lock, AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";

interface Props {
  qrId: string;
  initialPasscode: string;
  isAssigned: boolean;
}

export function PasscodeEditor({ qrId, initialPasscode, isAssigned }: Props) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [passcode, setPasscode] = useState(initialPasscode);
  const [draft, setDraft] = useState(initialPasscode);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSave = () => {
    setError(null);
    startTransition(async () => {
      const res = await updateUnassignedQRPasscodeAction(qrId, draft);
      if (!res.success) {
        setError(res.error || "Failed to update password.");
      } else {
        setPasscode(res.passcode || draft.trim());
        setEditing(false);
        router.refresh();
      }
    });
  };

  if (isAssigned) {
    return (
      <div className="flex items-center gap-2">
        <span className="font-mono text-gray-900 bg-gray-100 px-2.5 py-1 rounded">{passcode}</span>
        <span
          className="inline-flex items-center gap-1 rounded bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-500"
          title="Password cannot be changed once the QR tag is assigned to a pet."
        >
          <Lock size={12} /> Locked (Assigned)
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-end gap-1.5">
      {!editing ? (
        <div className="flex items-center gap-2">
          <span className="font-mono text-gray-900 bg-gray-100 px-2.5 py-1 rounded">{passcode}</span>
          <button
            type="button"
            id="edit-qr-passcode-btn"
            onClick={() => {
              setDraft(passcode);
              setError(null);
              setEditing(true);
            }}
            className="inline-flex items-center gap-1 rounded-[3px] border border-gray-300 bg-white px-2.5 py-1 text-xs font-semibold text-gray-700 hover:bg-gray-50"
          >
            <Pencil size={12} /> Edit Password
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-1.5">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={64}
            className="h-8 w-40 rounded-[3px] border border-gray-300 px-2 font-mono text-sm text-gray-900 focus:border-[#fb5e29] focus:outline-none"
            placeholder="New password"
            autoFocus
          />
          <button
            type="button"
            onClick={handleSave}
            disabled={isPending}
            className="inline-flex h-8 items-center gap-1 rounded-[3px] bg-[#fb5e29] px-2.5 text-xs font-semibold text-white hover:bg-[#e04f1e] disabled:opacity-60"
          >
            <Check size={13} /> {isPending ? "Saving..." : "Save"}
          </button>
          <button
            type="button"
            onClick={() => {
              setEditing(false);
              setError(null);
            }}
            disabled={isPending}
            className="inline-flex h-8 items-center rounded-[3px] border border-gray-300 bg-white px-2 text-xs font-semibold text-gray-600 hover:bg-gray-50"
          >
            <X size={13} />
          </button>
        </div>
      )}
      {error && (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-red-600">
          <AlertCircle size={12} /> {error}
        </span>
      )}
    </div>
  );
}

