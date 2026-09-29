"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useActionState, useState } from "react";
import {
  PawPrint,
  LayoutDashboard,
  List,
  QrCode,
  Building2,
  LogOut,
  Menu,
  X,
  ChevronRight,
  FileSpreadsheet,
  UserCircle,
  Activity,
} from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface NavItem {
  href: string;
  icon: React.ReactNode;
  label: string;
  orgOnly?: boolean;
  petParentOnly?: boolean;
}

const defaultNavItems: NavItem[] = [
  { href: "/dashboard", icon: <LayoutDashboard size={18} />, label: "Dashboard" },
  { href: "/pets", icon: <PawPrint size={18} />, label: "My Pets" },
  { href: "/link-qr", icon: <QrCode size={18} />, label: "Link QR Tag", petParentOnly: true },
  { href: "/organisation", icon: <Building2 size={18} />, label: "Organisation", orgOnly: true },
  { href: "/settings", icon: <UserCircle size={18} />, label: "Settings" },
];

const adminNavItems: NavItem[] = [
  { href: "/superadmin", icon: <LayoutDashboard size={18} />, label: "Overview" },
  { href: "/superadmin/qr", icon: <QrCode size={18} />, label: "QR Management" },
  { href: "/superadmin/logs", icon: <Activity size={18} />, label: "Activity Logs" },
];

interface SidebarProps {
  userType: string;
  userName: string;
  userEmail: string;
  isAdmin?: boolean;
}

export function Sidebar({ userType, userName, userEmail, isAdmin }: SidebarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isOrg = userType === "ORGANISATION_USER";
  const navItems = isAdmin ? adminNavItems : defaultNavItems;

  const [, logoutFormAction] = useActionState(async () => {
    await logoutAction();
    return null;
  }, null);

  const initials = userName
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const SidebarContent = () => (
    <>
      {/* Logo */}
      <div
        style={{
          padding: "1.5rem 1.25rem",
          borderBottom: "1px solid var(--sidebar-border)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Link href="/dashboard" style={{ display: "flex", alignItems: "center", gap: "0.5rem", textDecoration: "none" }}>
          <Image
            src="/images/Fetchr-White.png"
            alt="Fetchr Logo"
            width={160}
            height={40}
            style={{ width: "auto", height: 40, objectFit: "contain" }}
            priority
          />
        </Link>
        <button
          className="btn-ghost btn-icon"
          onClick={() => setMobileOpen(false)}
          style={{ color: "var(--sidebar-text)", display: "none" }}
          aria-label="Close sidebar"
          id="sidebar-close"
        >
          <X size={18} />
        </button>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, padding: "1rem 0" }}>
        <div style={{ padding: "0 0.75rem 0.5rem", fontSize: "0.6875rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "#475569" }}>
          Navigation
        </div>
        {navItems.map((item) => {
          if (item.orgOnly && !isOrg) return null;
          if (item.petParentOnly && isOrg) return null;
          const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar-link ${isActive ? "active" : ""}`}
              onClick={() => setMobileOpen(false)}
            >
              {item.icon}
              <span>{item.label}</span>
              {isActive && <ChevronRight size={14} style={{ marginLeft: "auto", opacity: 0.5 }} />}
            </Link>
          );
        })}

        {isOrg && (
          <>
            <div style={{ padding: "1rem 0.75rem 0.5rem", fontSize: "0.6875rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "#475569", marginTop: "0.5rem" }}>
              Tools
            </div>
            <Link
              href="/pets/import"
              className={`sidebar-link ${pathname === "/pets/import" ? "active" : ""}`}
              onClick={() => setMobileOpen(false)}
            >
              <FileSpreadsheet size={18} />
              <span>Import Excel</span>
            </Link>
          </>
        )}
      </nav>

      {/* User profile footer */}
      <div
        style={{
          padding: "1rem 1.25rem",
          borderTop: "1px solid var(--sidebar-border)",
          display: "flex",
          alignItems: "center",
          gap: "0.75rem",
        }}
      >
        <Avatar className="h-9 w-9">
          <AvatarFallback className="bg-indigo-100 text-indigo-700">{initials}</AvatarFallback>
        </Avatar>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontSize: "0.8125rem", fontWeight: 600, color: "var(--sidebar-text-active)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {userName}
          </p>
          <p style={{ fontSize: "0.75rem", color: "var(--sidebar-text)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {userEmail}
          </p>
        </div>
        <form action={logoutFormAction}>
          <button
            id="sidebar-logout"
            type="submit"
            title="Log out"
            style={{ background: "none", border: "none", cursor: "pointer", color: "#475569", padding: "0.25rem", display: "flex", transition: "color 0.15s" }}
          >
            <LogOut size={16} />
          </button>
        </form>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="sidebar" style={{ display: "flex", flexDirection: "column" }}>
        <SidebarContent />
      </aside>

      {/* Mobile header */}
      <div
        style={{
          display: "none",
          position: "sticky",
          top: 0,
          zIndex: 35,
          backgroundColor: "var(--sidebar-bg)",
          borderBottom: "1px solid var(--sidebar-border)",
          padding: "0 1rem",
          height: 56,
          alignItems: "center",
          justifyContent: "space-between",
        }}
        className="mobile-header"
      >
        <Link href="/dashboard" style={{ display: "flex", alignItems: "center", textDecoration: "none" }}>
          <Image
            src="/images/Fetchr-Orange.png"
            alt="Fetchr Logo"
            width={160}
            height={40}
            style={{ width: "auto", height: "40px", objectFit: "contain" }}
            priority
          />
        </Link>
        <button
          id="sidebar-open"
          className="btn-ghost btn-icon"
          onClick={() => setMobileOpen(true)}
          style={{ color: "#94a3b8" }}
          aria-label="Open sidebar"
        >
          <Menu size={20} />
        </button>
      </div>

      {/* Mobile overlay + drawer */}
      {mobileOpen && (
        <>
          <div className="sidebar-overlay" onClick={() => setMobileOpen(false)} />
          <aside className="sidebar open" style={{ display: "flex", flexDirection: "column" }}>
            <SidebarContent />
          </aside>
        </>
      )}

      <style>{`
        @media (max-width: 768px) {
          .mobile-header { display: flex !important; }
          #sidebar-close { display: flex !important; }
        }
      `}</style>
    </>
  );
}
