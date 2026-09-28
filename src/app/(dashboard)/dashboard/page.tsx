import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/prisma";
import Link from "next/link";
import {
  PawPrint,
  AlertCircle,
  CheckCircle2,
  Clock,
  Plus,
  ArrowRight,
} from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard",
};

async function getDashboardData(userId: string, userType: string, organisationId?: string | null) {
  if (userType === "ORGANISATION_USER" && organisationId) {
    const [total, active, lost, recentPets] = await Promise.all([
      db.pet.count({ where: { organisationId } }),
      db.pet.count({ where: { organisationId, status: "ACTIVE" } }),
      db.pet.count({ where: { organisationId, status: "LOST" } }),
      db.pet.findMany({
        where: { organisationId },
        select: { id: true, name: true, animalType: true, status: true, photoS3Key: true, publicId: true, createdAt: true },
        orderBy: { createdAt: "desc" },
        take: 8,
      }),
    ]);
    return {
      total,
      active,
      lost,
      inactive: Math.max(0, total - active - lost),
      recentPets,
    };
  } else {
    const [total, active, lost, recentPets] = await Promise.all([
      db.pet.count({ where: { ownerId: userId } }),
      db.pet.count({ where: { ownerId: userId, status: "ACTIVE" } }),
      db.pet.count({ where: { ownerId: userId, status: "LOST" } }),
      db.pet.findMany({
        where: { ownerId: userId },
        select: { id: true, name: true, animalType: true, status: true, photoS3Key: true, publicId: true, createdAt: true },
        orderBy: { createdAt: "desc" },
        take: 8,
      }),
    ]);
    return {
      total,
      active,
      lost,
      inactive: Math.max(0, total - active - lost),
      recentPets,
    };
  }
}

const STATUS_BADGE: Record<string, string> = {
  ACTIVE: "badge-active",
  LOST: "badge-lost",
  INACTIVE: "badge-inactive",
  ADOPTED: "badge-adopted",
  DECEASED: "badge-deceased",
  TRANSFERRED: "badge-transferred",
};

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/auth/login");

  const data = await getDashboardData(session.userId, session.userType, session.organisationId);

  const stats = [
    {
      label: "Total Pets",
      value: data.total,
      icon: <PawPrint size={22} />,
      color: "var(--color-primary)",
      bg: "var(--color-primary-light)",
    },
    {
      label: "Active",
      value: data.active,
      icon: <CheckCircle2 size={22} />,
      color: "var(--color-success)",
      bg: "var(--color-success-bg)",
    },
    {
      label: "Lost",
      value: data.lost,
      icon: <AlertCircle size={22} />,
      color: "var(--color-danger)",
      bg: "var(--color-danger-bg)",
    },
    {
      label: "Inactive / Other",
      value: data.inactive,
      icon: <Clock size={22} />,
      color: "var(--color-warning)",
      bg: "var(--color-warning-bg)",
    },
  ];

  return (
    <>
      {/* Page Header */}
      <div className="page-header">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 800, marginBottom: "0.25rem" }}>Dashboard</h1>
            <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>
              Overview of all your pets and QR tags.
            </p>
          </div>
          <Link href="/pets/new" className="btn btn-primary btn-sm" id="dashboard-add-pet">
            <Plus size={15} />
            Add Pet
          </Link>
        </div>
      </div>

      <div style={{ padding: "2rem" }}>
        {/* ── Stat Blocks ──────────────────────────────────────────────────── */}
        <div
          className="stat-grid-mobile"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
            gap: "1.5rem",
            marginBottom: "3rem",
          }}
        >
          {stats.map((s) => (
            <div key={s.label} className="stat-block" style={{ borderLeftColor: s.color }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  backgroundColor: s.bg,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: s.color,
                  marginBottom: "1rem",
                }}
              >
                {s.icon}
              </div>
              <div style={{ fontSize: "2.25rem", fontWeight: 900, color: "var(--color-text)", letterSpacing: "-0.03em", lineHeight: 1 }}>
                {s.value}
              </div>
              <div style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)", marginTop: "0.375rem", fontWeight: 500 }}>
                {s.label}
              </div>
            </div>
          ))}
        </div>

        {/* ── Recent Pets ───────────────────────────────────────────────────── */}
        <div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
            <h2 style={{ fontSize: "1.125rem", fontWeight: 700 }}>Recent Pets</h2>
            <Link
              href="/pets"
              style={{ display: "flex", alignItems: "center", gap: "0.375rem", fontSize: "0.875rem", color: "var(--color-primary)", textDecoration: "none", fontWeight: 600 }}
            >
              View all <ArrowRight size={14} />
            </Link>
          </div>

          <div style={{ border: "1px solid var(--color-border)", backgroundColor: "var(--color-surface)" }}>
            {data.recentPets.length === 0 ? (
              <div style={{ padding: "4rem", textAlign: "center" }}>
                <PawPrint size={40} color="var(--color-border-strong)" style={{ margin: "0 auto 1rem" }} />
                <p style={{ color: "var(--color-text-muted)", marginBottom: "1.25rem" }}>
                  You haven&apos;t added any pets yet.
                </p>
                <Link href="/pets/new" className="btn btn-primary btn-sm" id="empty-state-add-pet">
                  <Plus size={14} />
                  Add Your First Pet
                </Link>
              </div>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Pet</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th>Added</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentPets.map((pet) => (
                    <tr key={pet.id}>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                          <div className="avatar" style={{ width: "2rem", height: "2rem" }}>
                            {pet.photoS3Key ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={pet.photoS3Key} alt={pet.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                            ) : (
                              <span style={{ fontSize: "0.75rem" }}>🐾</span>
                            )}
                          </div>
                          <span style={{ fontWeight: 600 }}>{pet.name}</span>
                        </div>
                      </td>
                      <td style={{ color: "var(--color-text-muted)", textTransform: "capitalize", fontSize: "0.875rem" }}>
                        {pet.animalType.toLowerCase()}
                      </td>
                      <td>
                        <span className={`badge ${STATUS_BADGE[pet.status] || "badge-inactive"}`}>
                          {pet.status}
                        </span>
                      </td>
                      <td style={{ color: "var(--color-text-muted)", fontSize: "0.8125rem" }}>
                        {formatDate(pet.createdAt)}
                      </td>
                      <td>
                        <Link
                          href={`/pets/${pet.id}`}
                          style={{ fontSize: "0.8125rem", color: "var(--color-primary)", textDecoration: "none", fontWeight: 600 }}
                        >
                          View →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
