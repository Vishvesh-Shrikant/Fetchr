"use client";

import { useActionState } from "react";
import { updateProfileAction } from "@/app/actions/user";
import { Save, CheckCircle2, AlertCircle } from "lucide-react";
import { type ActionResult } from "@/app/actions/auth";

export function ProfileSettingsForm({
  initialName,
  initialPhone,
  email,
}: {
  initialName: string;
  initialPhone: string;
  email: string;
}) {
  const [state, formAction, isPending] = useActionState<ActionResult | null, FormData>(
    updateProfileAction,
    null
  );

  return (
    <form action={formAction} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      {state?.success && (
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--color-success)", backgroundColor: "var(--color-success-bg)", padding: "0.75rem", borderRadius: "0.375rem", fontSize: "0.875rem" }}>
          <CheckCircle2 size={16} /> Profile updated successfully!
        </div>
      )}
      {state?.error && (
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--color-danger)", backgroundColor: "var(--color-danger-bg)", padding: "0.75rem", borderRadius: "0.375rem", fontSize: "0.875rem" }}>
          <AlertCircle size={16} /> {state.error}
        </div>
      )}

      <div className="form-group">
        <label className="form-label">Email Address</label>
        <input type="text" className="form-input" value={email} disabled style={{ backgroundColor: "var(--color-bg)", cursor: "not-allowed" }} />
        <span style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", marginTop: "0.25rem" }}>Your email cannot be changed.</span>
      </div>

      <div className="form-group">
        <label htmlFor="name" className="form-label">Full Name</label>
        <input id="name" name="name" type="text" defaultValue={initialName} required className="form-input" />
      </div>

      <div className="form-group">
        <label htmlFor="phone" className="form-label">Phone Number (Optional)</label>
        <input id="phone" name="phone" type="tel" defaultValue={initialPhone} className="form-input" />
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "0.5rem" }}>
        <button type="submit" disabled={isPending} className="btn btn-primary">
          <Save size={16} />
          {isPending ? "Saving..." : "Save Profile"}
        </button>
      </div>
    </form>
  );
}
