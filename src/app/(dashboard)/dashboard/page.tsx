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
import { buttonVariants } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
      <div className="content-area flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 mb-1">Dashboard</h1>
          <p className="text-sm text-gray-500">
            Overview of all your pets and QR tags.
          </p>
        </div>
        <Link href="/pets/new" className={buttonVariants({ variant: "default" })} id="dashboard-add-pet">
          <Plus size={16} className="mr-2" />
          Add Pet
        </Link>
      </div>

      <div className="content-area" style={{ paddingTop: 0 }}>
        {/* ── Stat Blocks ──────────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {stats.map((s) => (
            <div key={s.label} className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm flex flex-col items-start relative overflow-hidden group">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110"
                style={{ backgroundColor: s.bg, color: s.color }}
              >
                {s.icon}
              </div>
              <div className="stat-number" style={{ fontSize: "2rem", color: "var(--color-text)" }}>
                {s.value}
              </div>
              <div className="text-sm mt-2 font-medium" style={{ color: "var(--color-text-muted)" }}>
                {s.label}
              </div>
            </div>
          ))}
        </div>

        {/* ── Recent Pets ───────────────────────────────────────────────────── */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">Recent Pets</h2>
            <Link
              href="/pets"
              className="text-[#fb5e29] font-semibold text-sm hover:underline flex items-center gap-1"
            >
              View all <ArrowRight size={14} />
            </Link>
          </div>

          <div style={{ border: "1px solid var(--color-border)" }}>
            {data.recentPets.length === 0 ? (
              <div className="py-16 text-center bg-white border border-gray-200 rounded-xl shadow-sm">
                <PawPrint size={48} className="text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 mb-6 font-medium">
                  You haven&apos;t added any pets yet.
                </p>
                <Link href="/pets/new" className={buttonVariants({ variant: "default" })} id="empty-state-add-pet">
                  <Plus size={16} className="mr-2" />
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
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10 border border-gray-100">
                            {pet.photoS3Key ? (
                              <AvatarImage src={pet.photoS3Key} alt={pet.name} className="object-cover" />
                            ) : (
                              <AvatarFallback>🐾</AvatarFallback>
                            )}
                          </Avatar>
                          <span className="font-semibold text-gray-900">{pet.name}</span>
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
