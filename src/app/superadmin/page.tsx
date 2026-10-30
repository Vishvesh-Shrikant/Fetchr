import { db } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { Users, Building2, PawPrint, QrCode } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Super Admin | Fetchr",
};

export default async function SuperAdminDashboardPage() {
  const [parentsCount, orgsCount, petsCount, qrs] = await Promise.all([
    db.user.count({ where: { userType: "PET_PARENT" } }),
    db.organisation.count(),
    db.pet.count(),
    db.qrCode.findMany({
      include: {
        pet: {
          include: {
            owner: true,
            organisation: true,
          }
        }
      },
      orderBy: { createdAt: "desc" }
    })
  ]);

  return (
    <>
      <div className="bg-white text-zinc-900 border-b border-zinc-200 px-6 py-8 sm:px-12 sm:py-12">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-brand-50 rounded-xl">
            <Users size={32} className="text-brand-500" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight mb-1 text-zinc-900">Super Admin Dashboard</h1>
            <p className="text-zinc-500 font-medium">
              System-wide metrics and QR code allocations.
            </p>
          </div>
        </div>
      </div>

      <div className="p-6 md:p-8 max-w-[1200px] mx-auto">
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col group overflow-hidden">
            <div className="flex items-center gap-3 mb-4 text-blue-500 transition-transform group-hover:scale-110">
              <Users size={32} />
              <span className="text-lg font-bold text-gray-900">Pet Parents</span>
            </div>
            <div className="text-5xl font-extrabold text-gray-900 tracking-tight leading-none">{parentsCount}</div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col group overflow-hidden">
            <div className="flex items-center gap-3 mb-4 text-purple-500 transition-transform group-hover:scale-110">
              <Building2 size={32} />
              <span className="text-lg font-bold text-gray-900">Organisations</span>
            </div>
            <div className="text-5xl font-extrabold text-gray-900 tracking-tight leading-none">{orgsCount}</div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col group overflow-hidden">
            <div className="flex items-center gap-3 mb-4 text-emerald-500 transition-transform group-hover:scale-110">
              <PawPrint size={32} />
              <span className="text-lg font-bold text-gray-900">Registered Pets</span>
            </div>
            <div className="text-5xl font-extrabold text-gray-900 tracking-tight leading-none">{petsCount}</div>
          </div>
        </div>

        {/* QR Codes Table */}
        <div>
          <div className="flex items-center gap-2 mb-6">
            <QrCode size={24} className="text-[#fb5e29]" />
            <h2 className="text-2xl font-bold text-gray-900">All QR Codes</h2>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Short ID</th>
                  <th>Status</th>
                  <th>Assigned Pet</th>
                  <th>Parent / Organisation</th>
                  <th>Created At</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {qrs.map((qr) => (
                  <tr key={qr.id} className="hover:bg-gray-50 transition-colors">
                    <td style={{ fontWeight: 600, fontFamily: "var(--font-sans)" }}>
                      <Link href={`/superadmin/qr/${qr.shortId}`} className="text-[#fb5e29] hover:underline flex items-center gap-1">
                        {qr.shortId}
                      </Link>
                    </td>
                    <td>
                      <span className={`badge badge-${qr.status.toLowerCase()}`}>
                        {qr.status}
                      </span>
                    </td>
                    <td>
                      {qr.pet ? (
                        <div style={{ fontWeight: 600 }}>{qr.pet.name}</div>
                      ) : (
                        <span style={{ color: "var(--color-text-muted)" }}>Unassigned</span>
                      )}
                    </td>
                    <td>
                      {qr.pet?.owner ? (
                        <div>
                          <span className="badge badge-pet-parent" style={{ marginRight: "0.5rem" }}>Parent</span>
                          {qr.pet.owner.name}
                        </div>
                      ) : qr.pet?.organisation ? (
                        <div>
                          <span className="badge badge-org-user" style={{ marginRight: "0.5rem" }}>NGO</span>
                          {qr.pet.organisation.name}
                        </div>
                      ) : (
                        <span style={{ color: "var(--color-text-muted)" }}>-</span>
                      )}
                    </td>
                    <td style={{ color: "var(--color-text-muted)", fontSize: "0.8125rem" }}>
                      {formatDate(qr.createdAt)}
                    </td>
                    <td>
                      <Link href={`/superadmin/qr/${qr.shortId}`} className="text-sm font-semibold text-gray-900 hover:text-[#fb5e29]">
                        View Details &rarr;
                      </Link>
                    </td>
                  </tr>
                ))}
                {qrs.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ textAlign: "center", padding: "3rem", color: "var(--color-text-muted)" }}>
                      No QR codes found in the system.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
