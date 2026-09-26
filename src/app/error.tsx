"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Optionally log the error to an error reporting service
    console.error(error);
  }, [error]);

  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", backgroundColor: "var(--color-bg)", padding: "2rem" }}>
      <div style={{ backgroundColor: "var(--color-surface)", border: "1px solid var(--color-danger)", padding: "3rem", maxWidth: 480, width: "100%", textAlign: "center" }}>
        <AlertTriangle size={48} color="var(--color-danger)" style={{ margin: "0 auto 1.5rem" }} />
        <h2 style={{ fontSize: "1.5rem", fontWeight: 800, marginBottom: "1rem", color: "var(--color-text)" }}>Something went wrong!</h2>
        <p style={{ color: "var(--color-text-muted)", marginBottom: "2rem", fontSize: "0.9375rem" }}>
          We encountered an unexpected error. Our team has been notified.
        </p>
        <button
          onClick={() => reset()}
          className="btn btn-primary"
          style={{ width: "100%", justifyContent: "center", padding: "1rem" }}
        >
          <RefreshCw size={16} /> Try Again
        </button>
      </div>
    </div>
  );
}
