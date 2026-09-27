import { requireSuperAdmin } from "@/lib/auth";
import { Sidebar } from "@/components/Sidebar";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Super Admin Dashboard",
};
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSuperAdmin();

  return (
    <div className="dashboard-layout">
      {/* 
        We pass the userType and a special flag to Sidebar to render the Admin variant 
        Since Sidebar doesn't have an isAdmin prop yet, we will just use the standard one, 
        and maybe we can update the Sidebar component if needed.
      */}
      <Sidebar
        userType={session.userType}
        userName="SUPER ADMIN"
        userEmail={session.email}
        isAdmin={true}
      />
      <main className="dashboard-main bg-gray-50">{children}</main>
    </div>
  );
}
