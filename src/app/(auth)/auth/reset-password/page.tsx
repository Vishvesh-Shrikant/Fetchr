"use client";

import { useTransition, useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { resetPasswordAction } from "@/app/actions/auth";
import { Lock, ArrowRight, AlertTriangle } from "lucide-react";

function ResetPasswordInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (!token) {
    return (
      <div style={{ padding: "2rem", width: "100%", maxWidth: "400px", margin: "0 auto", textAlign: "center" }}>
        <AlertTriangle size={48} color="var(--color-danger)" style={{ margin: "0 auto 1rem" }} />
        <h1 style={{ fontSize: "1.5rem", fontWeight: 800, marginBottom: "0.5rem" }}>Invalid Link</h1>
        <p style={{ color: "var(--color-text-muted)", marginBottom: "1.5rem" }}>
          This password reset link is invalid or missing the required token.
        </p>
        <Link href="/auth/forgot-password" className="btn btn-primary">
          Request New Link
        </Link>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const formData = new FormData(e.currentTarget);
    formData.append("token", token);
    
    startTransition(async () => {
      const result = await resetPasswordAction(null, formData);
      if (result?.error) {
        setError(result.error);
      }
    });
  };

  return (
    <div style={{ padding: "2rem", width: "100%", maxWidth: "400px", margin: "0 auto" }}>
      <div style={{ textAlign: "center", marginBottom: "2rem" }}>
        <h1 style={{ fontSize: "2rem", fontWeight: 800, marginBottom: "0.5rem", color: "var(--color-text)" }}>
          Set New Password
        </h1>
        <p style={{ color: "var(--color-text-muted)" }}>
          Please enter your new password below.
        </p>
      </div>

      {error && (
        <div style={{ backgroundColor: "var(--color-danger-bg)", color: "var(--color-danger)", padding: "1rem", border: "1px solid var(--color-danger)", display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1.5rem" }}>
          <AlertTriangle size={20} />
          <span style={{ fontSize: "0.875rem", fontWeight: 600 }}>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
        <div>
          <label className="form-label">New Password</label>
          <div style={{ position: "relative" }}>
            <div style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "var(--color-text-subtle)", display: "flex" }}>
              <Lock size={18} />
            </div>
            <input
              type="password"
              name="password"
              required
              minLength={8}
              className="form-input"
              style={{ paddingLeft: "2.75rem" }}
              placeholder="••••••••"
            />
          </div>
        </div>

        <div>
          <label className="form-label">Confirm New Password</label>
          <div style={{ position: "relative" }}>
            <div style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "var(--color-text-subtle)", display: "flex" }}>
              <Lock size={18} />
            </div>
            <input
              type="password"
              name="confirmPassword"
              required
              minLength={8}
              className="form-input"
              style={{ paddingLeft: "2.75rem" }}
              placeholder="••••••••"
            />
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={isPending}
          style={{ width: "100%", justifyContent: "center", marginTop: "0.5rem" }}
        >
          {isPending ? "Saving..." : "Update Password"}
          {!isPending && <ArrowRight size={18} />}
        </button>
      </form>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div style={{ textAlign: "center", padding: "2rem" }}>Loading...</div>}>
      <ResetPasswordInner />
    </Suspense>
  );
}
