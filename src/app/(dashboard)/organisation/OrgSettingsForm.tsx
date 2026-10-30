"use client";

import { useActionState, useEffect } from "react";
import { updateOrganisationAction } from "@/app/actions/organisation";
import { Save, CheckCircle2 } from "lucide-react";

interface OrgSettingsFormProps {
  initialData: {
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
  };
}

const initialState = { success: false, error: "" };

export function OrgSettingsForm({ initialData }: OrgSettingsFormProps) {
  const [state, formAction, isPending] = useActionState(updateOrganisationAction, initialState);

  useEffect(() => {
    if (state?.success) {
      // In a real app we might show a toast, for now just a small auto-hiding success banner could be enough
    }
  }, [state]);

  return (
    <form action={formAction} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      
      {state?.success && (
        <div style={{ padding: "1rem", backgroundColor: "var(--color-success-bg)", color: "var(--color-success)", display: "flex", alignItems: "center", gap: "0.5rem", fontWeight: 500, border: "1px solid #bbf7d0" }}>
          <CheckCircle2 size={18} /> Settings updated successfully.
        </div>
      )}

      {state?.error && (
        <div style={{ padding: "1rem", backgroundColor: "var(--color-danger-bg)", color: "var(--color-danger)", fontWeight: 500, fontSize: "0.875rem" }}>
          {state.error}
        </div>
      )}

      <div className="form-group">
        <label htmlFor="name" className="form-label">Organisation Name *</label>
        <input type="text" id="name" name="name" className="form-input" required defaultValue={initialData.name} />
      </div>

      <div className="form-group">
        <label htmlFor="email" className="form-label">Public Support Email</label>
        <input type="email" id="email" name="email" className="form-input" placeholder="support@example.org" defaultValue={initialData.email} />
        <p style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", marginTop: "0.25rem" }}>
          This email may be shown to pet parents trying to contact your NGO.
        </p>
      </div>

      <div className="form-group">
        <label htmlFor="phone" className="form-label">Public Support Phone</label>
        <input type="tel" id="phone" name="phone" className="form-input" placeholder="+91 9876543210" defaultValue={initialData.phone} />
      </div>

      <h3 style={{ fontSize: "1.125rem", fontWeight: 700, marginTop: "1rem", marginBottom: "0.5rem" }}>Address Details</h3>
      
      <div className="form-group">
        <label htmlFor="address" className="form-label">Street Address</label>
        <input type="text" id="address" name="address" className="form-input" placeholder="123 Main St" defaultValue={initialData.address} />
      </div>
      
      <div className="form-grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
        <div className="form-group">
          <label htmlFor="city" className="form-label">City</label>
          <input type="text" id="city" name="city" className="form-input" placeholder="Bangalore" defaultValue={initialData.city} />
        </div>
        <div className="form-group">
          <label htmlFor="state" className="form-label">State</label>
          <input type="text" id="state" name="state" className="form-input" placeholder="Karnataka" defaultValue={initialData.state} />
        </div>
      </div>
      
      <div className="form-group" style={{ maxWidth: "200px" }}>
        <label htmlFor="pincode" className="form-label">Pincode</label>
        <input type="text" id="pincode" name="pincode" className="form-input" placeholder="560001" defaultValue={initialData.pincode} />
      </div>

      <div style={{ borderTop: "1px solid var(--color-border)", paddingTop: "1.5rem", marginTop: "1rem", display: "flex", justifyContent: "flex-end" }}>
        <button type="submit" className="btn btn-primary" disabled={isPending}>
          {isPending ? "Saving..." : <><Save size={16} /> Save Changes</>}
        </button>
      </div>
    </form>
  );
}
