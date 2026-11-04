"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { loginAction, type ActionResult } from "@/app/actions/auth";
import { Eye, EyeOff, LogIn, AlertCircle, CheckCircle2 } from "lucide-react";
import { Suspense } from "react";
import { buttonVariants } from "@/components/ui/button";

function LoginFormInner() {
  const [state, formAction, isPending] = useActionState<ActionResult | null, FormData>(
    loginAction,
    null
  );
  const [showPassword, setShowPassword] = useState(false);
  const searchParams = useSearchParams();
  const justRegistered = searchParams.get("registered") === "true";
  const callbackUrl = searchParams.get("callbackUrl");

  return (
    <div className="animate-fade-in">
      <h1 style={{ fontSize: "1.875rem", fontWeight: 800, marginBottom: "0.5rem" }}>Welcome back</h1>
      <p style={{ color: "var(--color-text-muted)", marginBottom: "2rem", fontSize: "0.9375rem" }}>
        Sign in to manage your pets and QR tags.
      </p>

      {justRegistered && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            padding: "0.875rem 1rem",
            backgroundColor: "var(--color-success-bg)",
            border: "1px solid #bbf7d0",
            borderRadius: "4px",
            marginBottom: "1.5rem",
            fontSize: "0.875rem",
            color: "var(--color-success)",
          }}
        >
          <CheckCircle2 size={16} />
          Account created! Please log in.
        </div>
      )}

      {searchParams.get("reset") === "true" && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            padding: "0.875rem 1rem",
            backgroundColor: "var(--color-success-bg)",
            border: "1px solid #bbf7d0",
            borderRadius: "4px",
            marginBottom: "1.5rem",
            fontSize: "0.875rem",
            color: "var(--color-success)",
          }}
        >
          <CheckCircle2 size={16} />
          Password reset successful! Please log in.
        </div>
      )}

      {state?.error && (
        <div
          role="alert"
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "0.5rem",
            padding: "0.875rem 1rem",
            backgroundColor: "var(--color-danger-bg)",
            border: "1px solid #fecaca",
            borderRadius: "4px",
            marginBottom: "1.5rem",
            fontSize: "0.875rem",
            color: "var(--color-danger)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <AlertCircle size={16} />
            {state.error}
          </div>
          {state.error === "Please verify your email address before logging in." && (
            <Link 
              href="/auth/resend-verification" 
              style={{ 
                color: "var(--color-danger)", 
                fontWeight: 600, 
                textDecoration: "underline",
                marginLeft: "2.25rem" 
              }}
            >
              Resend verification email
            </Link>
          )}
        </div>
      )}

      <form action={formAction} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
        {callbackUrl && <input type="hidden" name="callbackUrl" value={callbackUrl} />}
        <div className="form-group">
          <label htmlFor="login-email" className="form-label">Email Address</label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@example.com"
            className="form-input"
          />
        </div>

        <div className="form-group">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <label htmlFor="login-password" className="form-label" style={{ marginBottom: 0 }}>Password</label>
            <Link href="/auth/forgot-password" style={{ fontSize: "0.875rem", color: "var(--color-primary)", fontWeight: 600, textDecoration: "none" }}>
              Forgot password?
            </Link>
          </div>
          <div style={{ position: "relative", marginTop: "0.5rem" }}>
            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              placeholder="••••••••"
              className="form-input"
              style={{ paddingRight: "2.75rem" }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              style={{
                position: "absolute",
                right: "0.75rem",
                top: "50%",
                transform: "translateY(-50%)",
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "var(--color-text-muted)",
                padding: 0,
                display: "flex",
              }}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <button
          id="login-submit"
          type="submit"
          disabled={isPending}
          className={buttonVariants({ variant: "default", size: "lg", className: "w-full mt-2" })}
        >
          <LogIn size={18} className="mr-2" />
          {isPending ? "Signing in…" : "Sign In"}
        </button>
      </form>

      <p className="text-center mt-6 text-sm text-gray-500">
        Don&apos;t have an account?{" "}
        <Link
          href={callbackUrl ? `/auth/register?callbackUrl=${encodeURIComponent(callbackUrl)}` : "/auth/register"}
          className="text-[#fb5e29] font-semibold hover:underline"
        >
          Create one free
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginFormInner />
    </Suspense>
  );
}
