import { db } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { Users, Building2, PawPrint, QrCode } from "lucide-react";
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
      <div className="page-header" style={{ backgroundColor: "var(--sidebar-bg)", color: "#f8fafc", borderBottom: "none" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <div style={{ padding: "0.5rem", backgroundColor: "rgba(251, 94, 41, 0.2)", borderRadius: "0.5rem" }}>
            <Users size={28} color="#fb5e29" />
          </div>
          <div>
            <h1 style={{ fontSize: "1.75rem", fontWeight: 900 }}>Super Admin Dashboard</h1>
            <p style={{ fontSize: "0.9375rem", color: "#9ca3af" }}>
              System-wide metrics and QR code allocations.
            </p>
          </div>
        </div>
      </div>

      <div style={{ padding: "2rem", maxWidth: 1200, margin: "0 auto" }}>
        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "1.5rem", marginBottom: "3rem" }}>
          <div className="stat-block" style={{ borderLeftColor: "#3b82f6", backgroundColor: "var(--color-surface)", borderRadius: "0.5rem", boxShadow: "var(--shadow-card)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1rem", color: "#3b82f6" }}>
              <Users size={32} />
              <span style={{ fontSize: "1.125rem", fontWeight: 700, color: "var(--color-text)" }}>Pet Parents</span>
            </div>
            <div style={{ fontSize: "3rem", fontWeight: 900, lineHeight: 1 }}>{parentsCount}</div>
          </div>
          
          <div className="stat-block" style={{ borderLeftColor: "#8b5cf6", backgroundColor: "var(--color-surface)", borderRadius: "0.5rem", boxShadow: "var(--shadow-card)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1rem", color: "#8b5cf6" }}>
              <Building2 size={32} />
              <span style={{ fontSize: "1.125rem", fontWeight: 700, color: "var(--color-text)" }}>Organisations</span>
            </div>
            <div style={{ fontSize: "3rem", fontWeight: 900, lineHeight: 1 }}>{orgsCount}</div>
          </div>

          <div className="stat-block" style={{ borderLeftColor: "#10b981", backgroundColor: "var(--color-surface)", borderRadius: "0.5rem", boxShadow: "var(--shadow-card)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1rem", color: "#10b981" }}>
              <PawPrint size={32} />
              <span style={{ fontSize: "1.125rem", fontWeight: 700, color: "var(--color-text)" }}>Registered Pets</span>
            </div>
            <div style={{ fontSize: "3rem", fontWeight: 900, lineHeight: 1 }}>{petsCount}</div>
          </div>
        </div>

        {/* QR Codes Table */}
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
            <QrCode size={24} color="var(--color-primary)" />
            <h2 style={{ fontSize: "1.5rem", fontWeight: 800 }}>All QR Codes</h2>
          </div>
          
          <div style={{ backgroundColor: "var(--color-surface)", borderRadius: "0.5rem", boxShadow: "var(--shadow-card)", overflow: "hidden" }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Short ID</th>
                  <th>Status</th>
                  <th>Assigned Pet</th>
                  <th>Parent / Organisation</th>
                  <th>Created At</th>
                </tr>
              </thead>
              <tbody>
                {qrs.map((qr) => (
                  <tr key={qr.id}>
                    <td style={{ fontWeight: 600, fontFamily: "var(--font-sans)" }}>{qr.shortId}</td>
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
                  </tr>
                ))}
                {qrs.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ textAlign: "center", padding: "3rem", color: "var(--color-text-muted)" }}>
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
