"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useActionState, useState, useEffect } from "react";
import {
  PawPrint,
  LayoutDashboard,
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

  const closeSidebar = () => setMobileOpen(false);

  // Close on Escape or route change; lock body scroll when mobile menu is open
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeSidebar();
    };
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  const initials = userName
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const sidebarContent = (
    <>
      {/* Logo */}
      <div
        style={{
          padding: "1.25rem 1.25rem",
          borderBottom: "1px solid var(--sidebar-border)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Link
          href={isAdmin ? "/superadmin" : "/dashboard"}
          onClick={closeSidebar}
          onTouchEnd={closeSidebar}
          style={{ display: "flex", alignItems: "center", gap: "0.5rem", textDecoration: "none" }}
        >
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
          onClick={closeSidebar}
          onTouchEnd={closeSidebar}
          style={{ color: "var(--sidebar-text)", display: "none" }}
          aria-label="Close sidebar"
          id="sidebar-close"
        >
          <X size={20} />
        </button>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, padding: "1rem 0", overflowY: "auto" }}>
        <div style={{ padding: "0 0.75rem 0.5rem", fontSize: "0.6875rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "#64748b" }}>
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
              onClick={closeSidebar}
              onTouchEnd={closeSidebar}
            >
              {item.icon}
              <span>{item.label}</span>
              {isActive && <ChevronRight size={14} style={{ marginLeft: "auto", opacity: 0.5 }} />}
            </Link>
          );
        })}

        {isOrg && (
          <>
            <div style={{ padding: "1rem 0.75rem 0.5rem", fontSize: "0.6875rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "#64748b", marginTop: "0.5rem" }}>
              Tools
            </div>
            <Link
              href="/pets/import"
              className={`sidebar-link ${pathname === "/pets/import" ? "active" : ""}`}
              onClick={closeSidebar}
              onTouchEnd={closeSidebar}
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
          flexDirection: "column",
          gap: "0.75rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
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
        </div>
        <form action={logoutFormAction}>
          <button
            id="sidebar-logout"
            type="submit"
            title="Log out"
            style={{
              width: "100%",
              backgroundColor: "rgba(255, 255, 255, 0.08)",
              border: "1px solid var(--sidebar-border)",
              borderRadius: "6px",
              cursor: "pointer",
              color: "#ffffff",
              padding: "0.5rem 0.75rem",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem",
              fontSize: "0.8125rem",
              fontWeight: 600,
              transition: "background-color 0.15s",
            }}
          >
            <LogOut size={15} /> Log out
          </button>
        </form>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile header bar with menu toggle button */}
      <div
        className="mobile-header"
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
          width: "100%",
        }}
      >
        <Link
          href={isAdmin ? "/superadmin" : "/dashboard"}
          onClick={closeSidebar}
          onTouchEnd={closeSidebar}
          style={{ display: "flex", alignItems: "center", textDecoration: "none" }}
        >
          <Image
            src="/images/Fetchr-White.png"
            alt="Fetchr Logo"
            width={140}
            height={36}
            style={{ width: "auto", height: "36px", objectFit: "contain" }}
            priority
          />
        </Link>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <form action={logoutFormAction}>
            <button
              id="mobile-logout"
              type="submit"
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.1)",
                border: "1px solid var(--sidebar-border)",
                borderRadius: "6px",
                color: "#ffffff",
                padding: "0.375rem 0.625rem",
                display: "flex",
                alignItems: "center",
                gap: "0.375rem",
                fontSize: "0.75rem",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              <LogOut size={14} /> Log out
            </button>
          </form>
          <button
            id="sidebar-open"
            className="btn-ghost btn-icon"
            onClick={() => setMobileOpen((prev) => !prev)}
            onTouchEnd={(e) => {
              e.preventDefault();
              setMobileOpen((prev) => !prev);
            }}
            style={{ color: "#ffffff", padding: "0.5rem" }}
            aria-label={mobileOpen ? "Close sidebar menu" : "Open sidebar menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Touch-dismissible overlay backdrop */}
      {mobileOpen && (
        <div
          className="sidebar-overlay"
          onClick={closeSidebar}
          onTouchStart={closeSidebar}
          aria-hidden="true"
        />
      )}

      {/* Main sidebar (fixed desktop sidebar, sliding drawer on mobile) */}
      <aside
        className={`sidebar ${mobileOpen ? "open" : ""}`}
        style={{ display: "flex", flexDirection: "column" }}
      >
        {sidebarContent}
      </aside>

      <style>{`
        @media (max-width: 768px) {
          .mobile-header { display: flex !important; }
          #sidebar-close { display: flex !important; }
        }
      `}</style>
    </>
  );
}
