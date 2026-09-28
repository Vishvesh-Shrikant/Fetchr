import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/prisma";
import { OrgSettingsForm } from "./OrgSettingsForm";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Organisation Settings",
};

export default async function OrganisationSettingsPage() {
  const session = await getSession();
  
  if (!session) redirect("/auth/login");
  if (session.userType !== "ORGANISATION_USER" || !session.organisationId) {
    redirect("/dashboard");
  }

  const org = await db.organisation.findUnique({ where: { id: session.organisationId } });
  if (!org) redirect("/dashboard");

  return (
    <>
      <div className="page-header">
        <h1 style={{ fontSize: "1.5rem", fontWeight: 800 }}>Organisation Settings</h1>
        <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>
          Manage your NGO&apos;s details and public contact information.
        </p>
      </div>

      <div style={{ padding: "2rem", maxWidth: 640 }}>
        <OrgSettingsForm
          initialData={{
            name: org.name,
            email: org.email || "",
            phone: org.phone || "",
            address: org.address || "",
            city: org.city || "",
            state: org.state || "",
            pincode: org.pincode || "",
          }}
        />
      </div>
    </>
  );
}
