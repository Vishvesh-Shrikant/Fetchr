"use client";

import { useActionState, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { registerPetParentAction, registerOrgAction, type ActionResult } from "@/app/actions/auth";
import { UserRound, Building2, AlertCircle, Eye, EyeOff, UserPlus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

type Tab = "pet_parent" | "organisation";

function RegisterInner() {
  const [activeTab, setActiveTab] = useState<Tab>("pet_parent");
  const [showPassword, setShowPassword] = useState(false);
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl");

  const [petParentState, petParentAction, petParentPending] = useActionState<ActionResult | null, FormData>(
    registerPetParentAction,
    null
  );
  const [orgState, orgAction, orgPending] = useActionState<ActionResult | null, FormData>(
    registerOrgAction,
    null
  );

  const state = activeTab === "pet_parent" ? petParentState : orgState;

  return (
    <div className="animate-fade-in">
      <h1 style={{ fontSize: "1.75rem", fontWeight: 800, marginBottom: "0.5rem" }}>Create your account</h1>
      <p style={{ color: "var(--color-text-muted)", marginBottom: "1.75rem", fontSize: "0.9375rem" }}>
        Join Fetchr free — no credit card required.
      </p>

      {/* Tab Toggle */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          border: "1px solid var(--color-border-strong)",
          borderRadius: "4px",
          overflow: "hidden",
          marginBottom: "1.75rem",
        }}
      >
        <button
          id="tab-pet-parent"
          type="button"
          onClick={() => setActiveTab("pet_parent")}
          style={{
            padding: "0.75rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "0.5rem",
            fontSize: "0.875rem",
            fontWeight: 600,
            border: "none",
            borderRight: "1px solid var(--color-border-strong)",
            cursor: "pointer",
            transition: "all 0.15s",
            backgroundColor: activeTab === "pet_parent" ? "var(--color-primary)" : "transparent",
            color: activeTab === "pet_parent" ? "#ffffff" : "var(--color-text-muted)",
          }}
        >
          <UserRound size={15} /> Pet Parent
        </button>
        <button
          id="tab-organisation"
          type="button"
          onClick={() => setActiveTab("organisation")}
          style={{
            padding: "0.75rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "0.5rem",
            fontSize: "0.875rem",
            fontWeight: 600,
            border: "none",
            cursor: "pointer",
            transition: "all 0.15s",
            backgroundColor: activeTab === "organisation" ? "var(--color-primary)" : "transparent",
            color: activeTab === "organisation" ? "#ffffff" : "var(--color-text-muted)",
          }}
        >
          <Building2 size={15} /> Organisation / NGO
        </button>
      </div>

      {/* Error Banner */}
      {state?.error && (
        <div
          role="alert"
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: "0.75rem",
            padding: "0.875rem 1rem",
            backgroundColor: "var(--color-danger-bg)",
            border: "1px solid #fecaca",
            borderRadius: "4px",
            marginBottom: "1.5rem",
            fontSize: "0.875rem",
            color: "var(--color-danger)",
          }}
        >
          <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{state.error}</span>
        </div>
      )}

      {/* ── Pet Parent Form ──────────────────────────────────────────────── */}
      {activeTab === "pet_parent" && (
        <form action={petParentAction} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {callbackUrl && <input type="hidden" name="callbackUrl" value={callbackUrl} />}
          <div className="form-group">
            <label htmlFor="pp-name" className="form-label">Full Name</label>
            <input id="pp-name" name="name" type="text" required placeholder="Jane Doe" className="form-input" />
            {petParentState?.fieldErrors?.name && <p className="form-error">{petParentState.fieldErrors.name[0]}</p>}
          </div>
          <div className="form-group">
            <label htmlFor="pp-email" className="form-label">Email Address</label>
            <input id="pp-email" name="email" type="email" required placeholder="jane@example.com" className="form-input" />
            {petParentState?.fieldErrors?.email && <p className="form-error">{petParentState.fieldErrors.email[0]}</p>}
          </div>
          <div className="form-group">
            <label htmlFor="pp-phone" className="form-label">Phone</label>
            <input id="pp-phone" name="phone" type="tel" required placeholder="+91 98765 43210" className="form-input" />
            {petParentState?.fieldErrors?.phone && <p className="form-error">{petParentState.fieldErrors.phone[0]}</p>}
          </div>
          <div className="form-group">
            <label htmlFor="pp-password" className="form-label">Password</label>
            <div style={{ position: "relative" }}>
              <input
                id="pp-password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                placeholder="Min. 8 characters"
                className="form-input"
                style={{ paddingRight: "2.75rem" }}
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)}
                style={{ position: "absolute", right: "0.75rem", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--color-text-muted)", padding: 0, display: "flex" }}>
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="pp-confirm" className="form-label">Confirm Password</label>
            <input id="pp-confirm" name="confirmPassword" type="password" required placeholder="Repeat password" className="form-input" />
            {petParentState?.fieldErrors?.confirmPassword && <p className="form-error">{petParentState.fieldErrors.confirmPassword[0]}</p>}
          </div>
          <button id="register-pet-parent-submit" type="submit" disabled={petParentPending} className={buttonVariants({ variant: "default", size: "lg", className: "w-full mt-2" })}>
            <UserPlus size={18} className="mr-2" />
            {petParentPending ? "Creating account…" : "Create Pet Parent Account"}
          </button>
        </form>
      )}

      {/* ── Organisation Form ────────────────────────────────────────────── */}
      {activeTab === "organisation" && (
        <form action={orgAction} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {callbackUrl && <input type="hidden" name="callbackUrl" value={callbackUrl} />}
          <p style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)", padding: "0.75rem", backgroundColor: "var(--color-bg)", border: "1px solid var(--color-border)", borderRadius: "4px" }}>
            Your organisation will be reviewed and verified by our team before full access is granted.
          </p>

          <div style={{ borderBottom: "1px solid var(--color-border)", paddingBottom: "1rem" }}>
            <p style={{ fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em", color: "var(--color-text-subtle)", marginBottom: "0.875rem" }}>
              Your Account Details
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div className="form-group">
                <label htmlFor="org-name" className="form-label">Contact Person Name</label>
                <input id="org-name" name="name" type="text" required placeholder="Dr. Anjali Sharma" className="form-input" />
              </div>
              <div className="form-group">
                <label htmlFor="org-email" className="form-label">Your Email</label>
                <input id="org-email" name="email" type="email" required placeholder="you@ngo.org" className="form-input" />
                {orgState?.fieldErrors?.email && <p className="form-error">{orgState.fieldErrors.email[0]}</p>}
              </div>
              <div className="form-group">
                <label htmlFor="org-phone" className="form-label">Phone</label>
                <input id="org-phone" name="phone" type="tel" required placeholder="+91 98765 43210" className="form-input" />
                {orgState?.fieldErrors?.phone && <p className="form-error">{orgState.fieldErrors.phone[0]}</p>}
              </div>
              <div className="form-group">
                <label htmlFor="org-password" className="form-label">Password</label>
                <div style={{ position: "relative" }}>
                  <input id="org-password" name="password" type={showPassword ? "text" : "password"} required minLength={8} placeholder="Min. 8 characters" className="form-input" style={{ paddingRight: "2.75rem" }} />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    style={{ position: "absolute", right: "0.75rem", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--color-text-muted)", padding: 0, display: "flex" }}>
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="org-confirm" className="form-label">Confirm Password</label>
                <input id="org-confirm" name="confirmPassword" type="password" required className="form-input" />
              </div>
            </div>
          </div>

          <div>
            <p style={{ fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em", color: "var(--color-text-subtle)", marginBottom: "0.875rem" }}>
              Organisation Details
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div className="form-group">
                <label htmlFor="orgName" className="form-label">Organisation Name</label>
                <input id="orgName" name="orgName" type="text" required placeholder="City Animal Rescue Trust" className="form-input" />
              </div>
              <div className="form-group">
                <label htmlFor="orgEmail" className="form-label">Organisation Email</label>
                <input id="orgEmail" name="orgEmail" type="email" required placeholder="contact@ngo.org" className="form-input" />
              </div>
              <div className="form-grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div className="form-group">
                  <label htmlFor="orgCity" className="form-label">City</label>
                  <input id="orgCity" name="orgCity" type="text" placeholder="Mumbai" className="form-input" />
                </div>
                <div className="form-group">
                  <label htmlFor="orgPincode" className="form-label">Pincode</label>
                  <input id="orgPincode" name="orgPincode" type="text" placeholder="400001" className="form-input" />
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="orgState" className="form-label">State</label>
                <input id="orgState" name="orgState" type="text" placeholder="Maharashtra" className="form-input" />
              </div>
            </div>
          </div>

          <button id="register-org-submit" type="submit" disabled={orgPending} className={buttonVariants({ variant: "default", size: "lg", className: "w-full mt-2" })}>
            <Building2 size={18} className="mr-2" />
            {orgPending ? "Creating account…" : "Register Organisation"}
          </button>
        </form>
      )}

      <p className="text-center mt-6 text-sm text-gray-500">
        Already have an account?{" "}
        <Link
          href={callbackUrl ? `/auth/login?callbackUrl=${encodeURIComponent(callbackUrl)}` : "/auth/login"}
          className="text-[#fb5e29] font-semibold hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterInner />
    </Suspense>
  );
}
