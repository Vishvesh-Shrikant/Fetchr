import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { OrgSettingsForm } from "./OrgSettingsForm";
import { OrgMembersManager } from "./OrgMembersManager";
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

  const [org, currentUser, members] = await Promise.all([
    db.organisation.findUnique({ where: { id: session.organisationId } }),
    db.user.findUnique({ where: { id: session.userId }, select: { id: true, role: true } }),
    db.user.findMany({
      where: { organisationId: session.organisationId },
      orderBy: { createdAt: "asc" },
      select: { id: true, name: true, email: true, phone: true, role: true, createdAt: true },
    }),
  ]);
  if (!org) redirect("/dashboard");

  // Ensure the creator (earliest user of the organisation) always holds ORG_ADMIN
  if (members.length > 0 && !members.some((m) => m.role === "ORG_ADMIN")) {
    const creator = members[0];
    await db.user.update({
      where: { id: creator.id },
      data: { role: "ORG_ADMIN" },
    });
    creator.role = "ORG_ADMIN";
    if (currentUser && currentUser.id === creator.id) {
      currentUser.role = "ORG_ADMIN";
    }
  }

  const isOrgAdmin = currentUser?.role === "ORG_ADMIN";

  return (
    <>
      <div className="page-header">
        <h1 style={{ fontSize: "1.5rem", fontWeight: 800 }}>Organisation Settings &amp; Team</h1>
        <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>
          Manage your NGO&apos;s details, public contact information, and team members.
        </p>
      </div>

      <div style={{ padding: "2rem", maxWidth: 860, display: "flex", flexDirection: "column", gap: "2.5rem" }}>
        <OrgMembersManager
          members={members.map((m) => ({
            id: m.id,
            name: m.name,
            email: m.email,
            phone: m.phone,
            role: m.role,
            createdAtLabel: formatDate(m.createdAt),
          }))}
          currentUserId={session.userId}
          isOrgAdmin={isOrgAdmin}
        />

        <div
          style={{
            backgroundColor: "var(--color-surface)",
            border: "1px solid var(--color-border)",
            borderRadius: "0.75rem",
            padding: "1.5rem",
          }}
        >
          <h2 style={{ fontSize: "1.125rem", fontWeight: 700, marginBottom: "1.25rem" }}>Organisation Profile</h2>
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
      </div>
    </>
  );
}
