"use client";

import { useTransition, useState } from "react";
import Link from "next/link";
import { forgotPasswordAction } from "@/app/actions/auth";
import { Mail, ArrowRight, AlertTriangle, CheckCircle2 } from "lucide-react";

export default function ForgotPasswordPage() {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await forgotPasswordAction(null, formData);
      if (result?.error) {
        setError(result.error);
      } else if (result?.success) {
        setSuccess(true);
      }
    });
  };

  return (
    <div style={{ padding: "2rem", width: "100%", maxWidth: "400px", margin: "0 auto" }}>
      <div style={{ textAlign: "center", marginBottom: "2rem" }}>
        <h1 style={{ fontSize: "2rem", fontWeight: 800, marginBottom: "0.5rem", color: "var(--color-text)" }}>
          Forgot Password
        </h1>
        <p style={{ color: "var(--color-text-muted)" }}>
          Enter your email address and we&apos;ll send you a link to reset your password.
        </p>
      </div>

      {error && (
        <div style={{ backgroundColor: "var(--color-danger-bg)", color: "var(--color-danger)", padding: "1rem", border: "1px solid var(--color-danger)", display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1.5rem" }}>
          <AlertTriangle size={20} />
          <span style={{ fontSize: "0.875rem", fontWeight: 600 }}>{error}</span>
        </div>
      )}

      {success ? (
        <div style={{ backgroundColor: "var(--color-success-bg)", color: "var(--color-success)", padding: "1.5rem", border: "1px solid var(--color-success)", textAlign: "center", marginBottom: "1.5rem" }}>
          <CheckCircle2 size={32} style={{ margin: "0 auto 1rem" }} />
          <h3 style={{ fontSize: "1.125rem", fontWeight: 700, marginBottom: "0.5rem" }}>Check your email</h3>
          <p style={{ fontSize: "0.875rem" }}>
            If an account exists for that email, we&apos;ve sent instructions to reset your password.
          </p>
          <div style={{ marginTop: "1.5rem" }}>
            <Link href="/auth/login" className="btn btn-primary" style={{ width: "100%", justifyContent: "center" }}>
              Return to Login
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          <div>
            <label className="form-label">Email Address</label>
            <div style={{ position: "relative" }}>
              <div style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "var(--color-text-subtle)", display: "flex" }}>
                <Mail size={18} />
              </div>
              <input
                type="email"
                name="email"
                required
                className="form-input"
                style={{ paddingLeft: "2.75rem" }}
                placeholder="you@example.com"
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={isPending}
            style={{ width: "100%", justifyContent: "center" }}
          >
            {isPending ? "Sending..." : "Send Reset Link"}
            {!isPending && <ArrowRight size={18} />}
          </button>
        </form>
      )}

      {!success && (
        <div style={{ marginTop: "2rem", textAlign: "center", fontSize: "0.875rem", color: "var(--color-text-muted)" }}>
          Remember your password?{" "}
          <Link href="/auth/login" style={{ color: "var(--color-primary)", fontWeight: 600, textDecoration: "none" }}>
            Log in
          </Link>
        </div>
      )}
    </div>
  );
}
