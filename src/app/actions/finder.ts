"use server";

import { db } from "@/lib/prisma";

export async function submitFinderReportAction(petId: string, formData: FormData) {
  try {
    const name = formData.get("name") as string;
    const phone = formData.get("phone") as string;
    const location = formData.get("location") as string;
    const message = formData.get("message") as string;
    
    // 1. Create FinderReport
    await db.finderReport.create({
      data: {
        petId,
        finderName: name,
        message: `Phone: ${phone || "N/A"}. Message: ${message}`,
        locationText: location,
      }
    });

    // 2. Create Notification
    await db.notification.create({
      data: {
        petId,
        type: "FINDER_REPORT",
        payload: {
          finderName: name,
          phone,
          location,
          message
        }
      }
    });

    return { success: true };
  } catch (err: any) {
    console.error("Failed to submit finder report:", err);
    return { success: false, error: "Failed to submit report." };
  }
}
