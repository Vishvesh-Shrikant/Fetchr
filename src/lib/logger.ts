import { db } from "./prisma";
import { getSession } from "./auth";

export async function logActivity(action: string, details?: any, explicitUserId?: string) {
  try {
    const session = await getSession();
    
    await db.activityLog.create({
      data: {
        userId: explicitUserId || session?.userId || null,
        action,
        details: details || {},
      },
    });
  } catch (error) {
    // Fail silently if there's a db error so we don't break the user flow
    console.error("Failed to log activity", error);
  }
}
