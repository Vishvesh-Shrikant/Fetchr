"use server";

import { db } from "@/lib/prisma";
import { sendEmail } from "@/lib/mailer";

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

    // 2. Fetch owner/org email
    const pet = await db.pet.findUnique({
      where: { id: petId },
      include: { owner: true, organisation: true },
    });

    const recipientEmail = pet?.owner?.email || pet?.organisation?.email;

    // 3. Create Notification
    await db.notification.create({
      data: {
        petId,
        type: "FINDER_REPORT",
        payload: {
          finderName: name,
          phone,
          location,
          message,
          recipientEmail
        }
      }
    });

    // 4. Send Email
    if (recipientEmail && pet) {
      await sendEmail({
        to: recipientEmail,
        subject: `URGENT: Your pet ${pet.name} has been found!`,
        html: `
          <h1>Good news! Someone found ${pet.name}!</h1>
          <p><strong>Finder's Name:</strong> ${name}</p>
          <p><strong>Contact Phone:</strong> ${phone || "N/A"}</p>
          <p><strong>Location Found:</strong> ${location}</p>
          <p><strong>Message:</strong> ${message || "N/A"}</p>
          <br/>
          <p>Please contact the finder as soon as possible.</p>
        `
      });
    }

    return { success: true };
  } catch (err: any) {
    console.error("Failed to submit finder report:", err);
    return { success: false, error: "Failed to submit report." };
  }
}
