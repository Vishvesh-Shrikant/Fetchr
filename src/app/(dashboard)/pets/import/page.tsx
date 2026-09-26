import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { BulkImportForm } from "./BulkImportForm";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Bulk Import Pets",
};

export default async function BulkImportPage() {
  const session = await getSession();
  
  if (!session) redirect("/auth/login");
  if (session.userType !== "ORGANISATION_USER" || !session.organisationId) {
    redirect("/pets");
  }

  return (
    <>
      <div className="page-header">
        <h1 style={{ fontSize: "1.5rem", fontWeight: 800, marginBottom: "0.25rem" }}>
          Bulk Import Pets
        </h1>
        <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>
          Upload an Excel file (.xlsx) containing pet data to add multiple pets at once.
        </p>
      </div>

      <div style={{ padding: "2rem", maxWidth: 720 }}>
        <BulkImportForm />
      </div>
    </>
  );
}
