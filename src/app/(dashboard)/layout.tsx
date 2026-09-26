import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/Sidebar";
import { db } from "@/lib/prisma";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Manage your pets, QR tags, and medical records.",
};
export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/auth/login");

  // Fetch fresh user name/email for sidebar
  const user = await db.user.findUnique({
    where: { id: session.userId },
    select: { name: true, email: true, userType: true }
  });

  if (!user) redirect("/auth/login");

  return (
    <div className="dashboard-layout">
      <Sidebar
        userType={user.userType}
        userName={user.name}
        userEmail={user.email}
      />
      <main className="dashboard-main">{children}</main>
    </div>
  );
}
