import { db } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { Users, Building2, ShieldAlert } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Super Admin | Fetchr",
};

export default async function AdminDashboardPage() {
  // Fetch users and orgs using Prisma 8 queries
  const [usersCount, orgsCount, recentUsers, recentOrgs] = await Promise.all([
    db.user.count(),
    db.organisation.count(),
    db.user.findMany({ orderBy: { createdAt: "desc" }, take: 10, include: { _count: { select: { pets: true } } } }),
    db.organisation.findMany({ orderBy: { createdAt: "desc" }, take: 10, include: { _count: { select: { pets: true } } } }),
  ]);

  return (
    <>
      <div className="page-header" style={{ backgroundColor: "#ffffff", color: "var(--color-text)", borderBottom: "1px solid var(--color-border)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <div style={{ padding: "0.5rem", backgroundColor: "rgba(239, 68, 68, 0.1)", borderRadius: 6 }}>
            <ShieldAlert size={28} color="#ef4444" />
          </div>
          <div>
            <h1 style={{ fontSize: "1.75rem", fontWeight: 900 }}>Super Admin Overview</h1>
            <p style={{ fontSize: "0.9375rem", color: "var(--color-text-muted)" }}>
              System-wide metrics and recent activity.
            </p>
          </div>
        </div>
      </div>

      <div style={{ padding: "2rem" }}>
        {/* Stats */}
        <div className="form-grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem", marginBottom: "3rem" }}>
          <div className="stat-block" style={{ borderLeftColor: "#3b82f6" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1rem", color: "#3b82f6" }}>
              <Users size={32} />
              <span style={{ fontSize: "1.125rem", fontWeight: 700, color: "var(--color-text)" }}>Total Users</span>
            </div>
            <div style={{ fontSize: "3rem", fontWeight: 900, lineHeight: 1 }}>{usersCount}</div>
          </div>
          
          <div className="stat-block" style={{ borderLeftColor: "#8b5cf6" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1rem", color: "#8b5cf6" }}>
              <Building2 size={32} />
              <span style={{ fontSize: "1.125rem", fontWeight: 700, color: "var(--color-text)" }}>Organisations</span>
            </div>
            <div style={{ fontSize: "3rem", fontWeight: 900, lineHeight: 1 }}>{orgsCount}</div>
          </div>
        </div>

        <div className="form-grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem" }}>
          {/* Recent Users */}
          <div>
            <h2 style={{ fontSize: "1.25rem", fontWeight: 800, marginBottom: "1rem" }}>Recent Users</h2>
            <div style={{ backgroundColor: "var(--color-surface)", border: "1px solid var(--color-border)", overflowX: "auto" }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Pets</th>
                    <th>Type / Role</th>
                    <th>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {recentUsers.map((u) => (
                    <tr key={u.id}>
                      <td style={{ fontWeight: 600 }}>{u.name}</td>
                      <td style={{ color: "var(--color-text-muted)" }}>{u.email}</td>
                      <td style={{ fontWeight: 600 }}>{u._count.pets}</td>
                      <td>
                        <span className={`badge ${u.userType === "ORGANISATION_USER" ? "badge-org-user" : "badge-pet-parent"}`}>
                          {u.userType === "ORGANISATION_USER" ? "NGO" : "PARENT"}
                        </span>
                        {u.role && <span className="badge badge-active" style={{ marginLeft: "0.5rem" }}>{u.role}</span>}
                      </td>
                      <td style={{ color: "var(--color-text-muted)", fontSize: "0.8125rem" }}>
                        {formatDate(u.createdAt)}
                      </td>
                    </tr>
                  ))}
                  {recentUsers.length === 0 && (
                    <tr>
                      <td colSpan={5} style={{ textAlign: "center", padding: "2rem", color: "var(--color-text-muted)" }}>
                        No users found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Orgs */}
          <div>
            <h2 style={{ fontSize: "1.25rem", fontWeight: 800, marginBottom: "1rem" }}>Recent Organisations</h2>
            <div style={{ backgroundColor: "var(--color-surface)", border: "1px solid var(--color-border)" }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Organisation Name</th>
                    <th>Contact Info</th>
                    <th>Pets</th>
                    <th>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrgs.map((o) => (
                    <tr key={o.id}>
                      <td style={{ fontWeight: 600 }}>{o.name}</td>
                      <td>
                        <div style={{ fontSize: "0.875rem" }}>
                          {o.email}
                          {o.phone && <div style={{ color: "var(--color-text-muted)", fontSize: "0.8125rem" }}>{o.phone}</div>}
                        </div>
                      </td>
                      <td style={{ fontWeight: 600 }}>{o._count.pets}</td>
                      <td style={{ color: "var(--color-text-muted)", fontSize: "0.8125rem" }}>
                        {formatDate(o.createdAt)}
                      </td>
                    </tr>
                  ))}
                  {recentOrgs.length === 0 && (
                    <tr>
                      <td colSpan={4} style={{ textAlign: "center", padding: "2rem", color: "var(--color-text-muted)" }}>
                        No organisations found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </div>
    </>
  );
}
