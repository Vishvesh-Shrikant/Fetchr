import { requireSession } from "@/lib/auth";
import { db } from "@/lib/prisma";
import type { Metadata } from "next";
import { UserCircle } from "lucide-react";
import { ProfileSettingsForm } from "./ProfileSettingsForm";
import { PasswordSettingsForm } from "./PasswordSettingsForm";

export const metadata: Metadata = {
  title: "Account Settings | Fetchr",
};

export default async function SettingsPage() {
  const session = await requireSession();
  const user = await db.user.findUnique({
    where: { id: session.userId },
  });

  if (!user) return null;

  return (
    <>
      <div className="page-header">
        <div>
          <h1 style={{ display: "flex", alignItems: "center", gap: "0.75rem", fontSize: "1.5rem", fontWeight: 800 }}>
            <UserCircle size={24} color="var(--color-primary)" />
            Account Settings
          </h1>
          <p style={{ color: "var(--color-text-muted)", marginTop: "0.25rem", fontSize: "0.875rem" }}>
            Manage your personal profile and account security.
          </p>
        </div>
      </div>

      <div style={{ maxWidth: 800, margin: "0 auto", padding: "0 1.5rem 3rem" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
          {/* Profile Section */}
          <div style={{ backgroundColor: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "0.5rem", padding: "1.5rem" }}>
            <h2 style={{ fontSize: "1.125rem", fontWeight: 700, marginBottom: "1rem" }}>Profile Information</h2>
            <ProfileSettingsForm 
              initialName={user.name} 
              initialPhone={user.phone || ""} 
              email={user.email} 
            />
          </div>

          {/* Password Section */}
          <div style={{ backgroundColor: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "0.5rem", padding: "1.5rem" }}>
            <h2 style={{ fontSize: "1.125rem", fontWeight: 700, marginBottom: "1rem" }}>Change Password</h2>
            <PasswordSettingsForm />
          </div>
        </div>
      </div>
    </>
  );
}
