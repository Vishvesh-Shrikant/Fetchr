import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/prisma";
import { QRWizard } from "./QRWizard";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Link QR Tag",
};

export default async function LinkQRPage({ searchParams }: { searchParams: Promise<{ tag?: string }> }) {
  const { tag } = await searchParams;
  const session = await getSession();
  if (!session) {
    const callbackUrl = tag ? `/link-qr?tag=${encodeURIComponent(tag)}` : "/link-qr";
    redirect(`/auth/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }

  const isOrg = session.userType === "ORGANISATION_USER" && session.organisationId;

  // Fetch user's active pets to offer as link options
  const pets = await db.pet.findMany({
    where: isOrg ? { organisationId: session.organisationId } : { ownerId: session.userId },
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
