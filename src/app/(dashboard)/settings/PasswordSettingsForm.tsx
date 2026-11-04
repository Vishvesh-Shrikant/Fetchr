"use client";

import { useActionState, useEffect, useRef } from "react";
import { updatePasswordAction } from "@/app/actions/user";
import { Save, CheckCircle2, AlertCircle } from "lucide-react";
import { type ActionResult } from "@/app/actions/auth";

export function PasswordSettingsForm() {
  const [state, formAction, isPending] = useActionState<ActionResult | null, FormData>(
    updatePasswordAction,
    null
  );
  
  const formRef = useRef<HTMLFormElement>(null);

  // Clear form on success
  useEffect(() => {
    if (state?.success) {
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <form ref={formRef} action={formAction} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      {state?.success && (
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--color-success)", backgroundColor: "var(--color-success-bg)", padding: "0.75rem", borderRadius: "0.375rem", fontSize: "0.875rem" }}>
          <CheckCircle2 size={16} /> Password changed successfully!
        </div>
      )}
      {state?.error && (
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--color-danger)", backgroundColor: "var(--color-danger-bg)", padding: "0.75rem", borderRadius: "0.375rem", fontSize: "0.875rem" }}>
          <AlertCircle size={16} /> {state.error}
        </div>
      )}

      <div className="form-group">
        <label htmlFor="currentPassword" className="form-label">Current Password</label>
        <input id="currentPassword" name="currentPassword" type="password" required className="form-input" />
      </div>

      <div className="form-group">
        <label htmlFor="newPassword" className="form-label">New Password</label>
        <input id="newPassword" name="newPassword" type="password" required minLength={8} className="form-input" />
      </div>

      <div className="form-group">
        <label htmlFor="confirmPassword" className="form-label">Confirm New Password</label>
        <input id="confirmPassword" name="confirmPassword" type="password" required minLength={8} className="form-input" />
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "0.5rem" }}>
        <button type="submit" disabled={isPending} className="btn btn-primary">
          <Save size={16} />
          {isPending ? "Updating..." : "Update Password"}
        </button>
      </div>
    </form>
  );
}
