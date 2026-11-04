import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/prisma";
import type { Prisma, PetStatus } from "@prisma/client";
import Link from "next/link";
import { Plus, Search, PawPrint } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { PetActionsDropdown } from "./PetActionsDropdown";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "My Pets" };
export const dynamic = "force-dynamic";

const STATUS_BADGE: Record<string, string> = {
  ACTIVE: "badge-active",
  LOST: "badge-lost",
  INACTIVE: "badge-inactive",
  ADOPTED: "badge-adopted",
  DECEASED: "badge-deceased",
  TRANSFERRED: "badge-transferred",
};

interface PageProps {
  searchParams: Promise<{ status?: string; q?: string; page?: string }>;
}

export default async function PetsListPage({ searchParams }: PageProps) {
  const session = await getSession();
  if (!session) redirect("/auth/login");

  const params = await searchParams;
  const status = params.status || "";
  const q = params.q || "";
  const page = Math.max(1, parseInt(params.page || "1", 10));
  const pageSize = 20;

  const isOrg = session.userType === "ORGANISATION_USER" && session.organisationId;

  // Build query with filters
  const whereClause: Prisma.PetWhereInput = {};
  if (isOrg) {
    whereClause.organisationId = session.organisationId;
  } else {
    whereClause.ownerId = session.userId;
  }

  if (status) {
    whereClause.status = status as PetStatus;
  }
  if (q) {
    whereClause.name = { contains: q, mode: "insensitive" };
  }

  const [petsResult, total] = await Promise.all([
    db.pet.findMany({
      where: whereClause,
      select: {
        id: true, name: true, animalType: true, gender: true,
        status: true, photoS3Key: true, publicId: true, createdAt: true,
        qrCode: { select: { shortId: true } }
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    db.pet.count({ where: whereClause }),
  ]);
  const totalPages = Math.ceil(total / pageSize);

  const statuses = ["ACTIVE", "LOST", "INACTIVE", "ADOPTED", "DECEASED", "TRANSFERRED"];

  return (
    <>
      {/* Page header */}
      <div className="page-header">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 800, marginBottom: "0.25rem" }}>Pets</h1>
            <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>
              {total} pet{total !== 1 ? "s" : ""} total
            </p>
          </div>
          <div style={{ display: "flex", gap: "0.75rem" }}>
            {isOrg && (
              <Link href="/pets/import" className="btn btn-secondary btn-sm" id="pets-bulk-import">
                Bulk Import
              </Link>
            )}
            <Link href="/pets/new" className="btn btn-primary btn-sm" id="pets-add-new">
              <Plus size={15} /> Add Pet
            </Link>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div
        style={{
          padding: "0.75rem 1rem",
          borderBottom: "1px solid var(--color-border)",
          backgroundColor: "var(--color-surface)",
          display: "flex",
          gap: "0.75rem",
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <form style={{ display: "flex", gap: "0.75rem", flex: 1, flexWrap: "wrap", alignItems: "center" }} className="filter-row">
          <div style={{ position: "relative", minWidth: 240, flex: 1 }}>
            <Search size={15} style={{ position: "absolute", left: "0.75rem", top: "50%", transform: "translateY(-50%)", color: "var(--color-text-subtle)" }} />
            <input
              id="pets-search"
              name="q"
              type="text"
              defaultValue={q}
              placeholder="Search pets by name…"
              className="form-input"
              style={{ paddingLeft: "2.25rem" }}
            />
          </div>
          <select name="status" defaultValue={status} className="form-select" id="pets-status-filter" style={{ width: 180 }}>
            <option value="">All Statuses</option>
            {statuses.map((s) => (
              <option key={s} value={s}>{s.charAt(0) + s.slice(1).toLowerCase()}</option>
            ))}
          </select>
          <button type="submit" className="btn btn-primary btn-sm" id="pets-filter-submit">
            Filter
          </button>
        </form>
      </div>

      {/* Table */}
      <div>
        {petsResult.length === 0 ? (
          <div style={{ padding: "5rem", textAlign: "center" }}>
            <PawPrint size={48} color="var(--color-border-strong)" style={{ margin: "0 auto 1rem" }} />
            <p style={{ color: "var(--color-text-muted)", marginBottom: "1.25rem" }}>
              {q || status ? "No pets match your filters." : "No pets found. Add your first pet!"}
            </p>
            <Link href="/pets/new" className="btn btn-primary btn-sm" id="empty-pets-add">
              <Plus size={14} /> Add Pet
            </Link>
          </div>
        ) : (
          <div className="data-table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Pet</th>
                  <th>ID / Type</th>
                  <th>Status</th>
                  <th>Added</th>
                  <th style={{ width: 40 }}></th>
                </tr>
              </thead>
              <tbody>
                {petsResult.map((pet) => (
                  <tr key={pet.id}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                        <div className="avatar">
                          {pet.photoS3Key ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={pet.photoS3Key} alt={pet.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          ) : (
                            <PawPrint size={16} />
                          )}
                        </div>
                        <div>
                          <p style={{ fontWeight: 600, fontSize: "0.9375rem" }}>{pet.name}</p>
                          <p style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", fontFamily: "monospace" }}>
                            {pet.publicId.slice(0, 12)}…
                          </p>
                        </div>
                      </div>
                    </td>
                    <td style={{ color: "var(--color-text-muted)", fontSize: "0.875rem", textTransform: "capitalize" }}>
                      {pet.animalType.toLowerCase()} · {pet.gender.toLowerCase()}
                    </td>
                    <td>
                      <span className={`badge ${STATUS_BADGE[pet.status] || "badge-inactive"}`}>{pet.status}</span>
                    </td>
                    <td style={{ color: "var(--color-text-muted)", fontSize: "0.8125rem" }}>
                      {formatDate(pet.createdAt)}
                    </td>
                    <td>
                      <PetActionsDropdown petId={pet.id} petName={pet.name} petStatus={pet.status} publicId={pet.publicId} shortId={pet.qrCode?.shortId} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div
          style={{
            padding: "1rem 2rem",
            borderTop: "1px solid var(--color-border)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: "0.875rem",
            color: "var(--color-text-muted)",
          }}
        >
          <span>
            Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} of {total}
          </span>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            {page > 1 && (
              <Link href={`?${new URLSearchParams({ q, status, page: String(page - 1) })}`} className="btn btn-secondary btn-sm" id="pets-prev-page">
                ← Previous
              </Link>
            )}
            {page < totalPages && (
              <Link href={`?${new URLSearchParams({ q, status, page: String(page + 1) })}`} className="btn btn-secondary btn-sm" id="pets-next-page">
                Next →
              </Link>
            )}
          </div>
        </div>
      )}
    </>
  );
}
