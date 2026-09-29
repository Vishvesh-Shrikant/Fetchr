import { db } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/auth";
import { QRManager } from "./QRManager";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "QR Management | Admin",
};

export default async function AdminQRPage() {
  await requireSuperAdmin();

  // Fetch recent 100 QR tags for the table view
  const recentTags = await db.qrCode.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      pet: {
        include: { owner: true }
      }
    }
  });

  // Also get some top-level stats
  const [total, unassigned, active] = await Promise.all([
    db.qrCode.count(),
    db.qrCode.count({ where: { status: "UNASSIGNED" } }),
    db.qrCode.count({ where: { status: "ACTIVE" } }),
  ]);

  return (
    <>
      <div className="page-header" style={{ backgroundColor: "#1e293b", color: "#f8fafc", borderBottom: "none" }}>
        <div>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 900 }}>QR Tag Management</h1>
          <p style={{ fontSize: "0.9375rem", color: "#94a3b8" }}>
            Generate, track, and reveal physical QR tags.
          </p>
        </div>
      </div>

      <div style={{ padding: "2rem" }}>
        <QRManager
          recentTags={recentTags}
          stats={{
            total,
            unassigned,
            active,
          }}
        />
      </div>
    </>
  );
}
