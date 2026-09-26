import { db } from "./prisma";
import { requireSuperAdmin } from "./auth";

export async function logAdminActivity(action: string, details?: any) {
  try {
    const session = await requireSuperAdmin();
    await db.adminActivityLog.create({
      data: {
        adminId: session.userId,
        action,
        details: details || {},
      },
    });
  } catch (error) {
    // Fail silently if not super admin or db error
    console.error("Failed to log admin activity", error);
  }
}
