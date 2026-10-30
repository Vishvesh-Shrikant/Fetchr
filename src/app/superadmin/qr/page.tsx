import { db } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/auth";
import { QRManager } from "./QRManager";
import { Factory } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "QR Management | Admin",
};

export default async function AdminQRPage() {
  await requireSuperAdmin();

  // Fetch recent 100 QR tags for the table view
  const [recentTags, organisations] = await Promise.all([
    db.qrCode.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        pet: {
          include: { owner: true }
        }
      }
    }),
    db.organisation.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  // Also get some top-level stats
  const [total, unassigned, active] = await Promise.all([
    db.qrCode.count(),
    db.qrCode.count({ where: { status: "UNASSIGNED" } }),
    db.qrCode.count({ where: { status: "ACTIVE" } }),
  ]);

  return (
    <div className="min-h-screen bg-white font-sans text-zinc-900">
      <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="mb-6">
          <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-semibold text-zinc-600">
            <Factory size={12} className="text-brand-500" /> Superadmin · Internal
          </span>
          <h1 className="font-heading text-2xl font-extrabold tracking-tight text-zinc-900 sm:text-3xl">
            QR Tag Factory
          </h1>
          <p className="text-sm text-zinc-500">Generate, track, and reveal physical QR tags.</p>
        </div>

        <QRManager
          recentTags={recentTags}
          organisations={organisations}
          stats={{
            total,
            unassigned,
            active,
          }}
        />
      </div>
    </div>
  );
}
