"use client";

import { useEffect, useState, useTransition, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { verifyEmailAction } from "@/app/actions/auth";
import { CheckCircle2, AlertTriangle, Loader2 } from "lucide-react";

function VerifyEmailInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setErrorMessage("Missing verification token.");
      return;
    }

    startTransition(async () => {
      const res = await verifyEmailAction(token);
      if (res?.error) {
        setStatus("error");
        setErrorMessage(res.error);
      } else {
        setStatus("success");
      }
    });
  }, [token]);

  return (
    <div style={{ padding: "2rem", width: "100%", maxWidth: "400px", margin: "0 auto", textAlign: "center" }}>
      <h1 style={{ fontSize: "2rem", fontWeight: 800, marginBottom: "2rem", color: "var(--color-text)" }}>
        Email Verification
      </h1>

      {isPending || status === "idle" ? (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem" }}>
          <Loader2 size={48} className="animate-spin" color="var(--color-primary)" />
          <p style={{ color: "var(--color-text-muted)" }}>Verifying your email address...</p>
        </div>
      ) : status === "success" ? (
        <div style={{ backgroundColor: "var(--color-success-bg)", padding: "2rem", border: "1px solid var(--color-success)" }}>
          <CheckCircle2 size={48} color="var(--color-success)" style={{ margin: "0 auto 1rem" }} />
          <h2 style={{ fontSize: "1.25rem", fontWeight: 700, color: "var(--color-success)", marginBottom: "0.5rem" }}>
            Email Verified!
          </h2>
          <p style={{ color: "var(--color-text)", marginBottom: "1.5rem" }}>
            Your account is now fully verified and ready to use.
          </p>
          <Link href="/auth/login" className="btn btn-primary" style={{ width: "100%", justifyContent: "center" }}>
            Log in to your account
          </Link>
        </div>
      ) : (
        <div style={{ backgroundColor: "var(--color-danger-bg)", padding: "2rem", border: "1px solid var(--color-danger)" }}>
          <AlertTriangle size={48} color="var(--color-danger)" style={{ margin: "0 auto 1rem" }} />
          <h2 style={{ fontSize: "1.25rem", fontWeight: 700, color: "var(--color-danger)", marginBottom: "0.5rem" }}>
            Verification Failed
          </h2>
          <p style={{ color: "var(--color-text)", marginBottom: "1.5rem" }}>
            {errorMessage || "An unknown error occurred during verification."}
          </p>
          <Link href="/auth/login" className="btn btn-primary" style={{ width: "100%", justifyContent: "center" }}>
            Return to Login
          </Link>
        </div>
      )}
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div style={{ textAlign: "center", padding: "2rem" }}>Loading...</div>}>
      <VerifyEmailInner />
    </Suspense>
  );
}
