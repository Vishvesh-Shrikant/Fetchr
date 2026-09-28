import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/prisma";
import { QRWizard } from "./QRWizard";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Link QR Tag",
};

export default async function LinkQRPage({ searchParams }: { searchParams: Promise<{ tag?: string }> }) {
  const session = await getSession();
  if (!session) redirect("/auth/login");

  if (session.userType === "ORGANISATION_USER") {
    // NGOs do not link QRs manually, they are generated automatically
    redirect("/dashboard/pets");
  }

  const { tag } = await searchParams;

  // Fetch user's active pets to offer as link options
  const pets = await db.pet.findMany({
    where: { ownerId: session.userId },
    select: { id: true, name: true, photoS3Key: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <>
      <div className="page-header">
        <h1 style={{ fontSize: "1.5rem", fontWeight: 800 }}>Link QR Tag</h1>
        <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>
          Activate a new QR tag and assign it to a pet.
        </p>
      </div>

      <div style={{ padding: "2rem", maxWidth: 640 }}>
        <QRWizard pets={pets} initialTag={tag} />
      </div>
    </>
  );
}
