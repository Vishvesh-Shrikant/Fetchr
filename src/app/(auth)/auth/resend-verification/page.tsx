"use client";

import { useActionState } from "react";
import Link from "next/link";
import { resendVerificationAction, type ActionResult } from "@/app/actions/auth";
import { Send, AlertCircle, CheckCircle2 } from "lucide-react";

export default function ResendVerificationPage() {
  const [state, formAction, isPending] = useActionState<ActionResult | null, FormData>(
    resendVerificationAction,
    null
  );

  return (
    <div className="animate-fade-in">
      <h1 style={{ fontSize: "1.875rem", fontWeight: 800, marginBottom: "0.5rem" }}>Resend Verification</h1>
      <p style={{ color: "var(--color-text-muted)", marginBottom: "2rem", fontSize: "0.9375rem" }}>
        Enter your email address to receive a new verification link.
      </p>

      {state?.success && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            padding: "0.875rem 1rem",
            backgroundColor: "var(--color-success-bg)",
            border: "1px solid #bbf7d0",
            marginBottom: "1.5rem",
            fontSize: "0.875rem",
            color: "var(--color-success)",
          }}
        >
          <CheckCircle2 size={16} />
          Verification email sent! Please check your inbox.
        </div>
      )}

      {state?.error && (
        <div
          role="alert"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            padding: "0.875rem 1rem",
            backgroundColor: "var(--color-danger-bg)",
            border: "1px solid #fecaca",
            marginBottom: "1.5rem",
            fontSize: "0.875rem",
            color: "var(--color-danger)",
          }}
        >
          <AlertCircle size={16} />
          {state.error}
        </div>
      )}

      {!state?.success && (
        <form action={formAction} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          <div className="form-group">
            <label htmlFor="resend-email" className="form-label">Email Address</label>
            <input
              id="resend-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="you@example.com"
              className="form-input"
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="btn btn-primary"
            style={{ justifyContent: "center", marginTop: "0.5rem" }}
          >
            <Send size={16} />
            {isPending ? "Sending…" : "Resend Link"}
          </button>
        </form>
      )}

      <p style={{ textAlign: "center", marginTop: "1.5rem", fontSize: "0.875rem", color: "var(--color-text-muted)" }}>
        <Link href="/auth/login" style={{ color: "var(--color-text)", fontWeight: 600, textDecoration: "none" }}>
          ← Back to Login
        </Link>
      </p>
    </div>
  );
}
