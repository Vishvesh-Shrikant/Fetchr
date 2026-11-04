"use server";

import { db } from "@/lib/prisma";
import { sendEmail } from "@/lib/mailer";
import { revalidatePath } from "next/cache";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function parseCoord(raw: FormDataEntryValue | null, limit: number): number | null {
  if (typeof raw !== "string" || raw.trim() === "") return null;
  const n = Number(raw);
  return Number.isFinite(n) && Math.abs(n) <= limit ? n : null;
}

export async function submitFinderReportAction(petId: string, formData: FormData) {
  try {
    const name = (formData.get("name") as string) || "";
    const phone = (formData.get("phone") as string) || "";
    const locationInput = (formData.get("location") as string) || "";
    const message = (formData.get("message") as string) || "";
    const latitude = parseCoord(formData.get("lat"), 90);
    const longitude = parseCoord(formData.get("lng"), 180);
    const hasGps = latitude !== null && longitude !== null;
    const location = locationInput || (hasGps ? "Shared via GPS" : "");
    const mapsUrl = hasGps ? `https://www.google.com/maps?q=${latitude},${longitude}` : null;

    // 1. Create FinderReport
    await db.finderReport.create({
      data: {
        petId,
        finderName: name,
        message: `Phone: ${phone || "N/A"}. Message: ${message}`,
        locationText: location,
        latitude: hasGps ? latitude : null,
        longitude: hasGps ? longitude : null,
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
          mapsUrl,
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
          <h1>Good news! Someone found ${escapeHtml(pet.name)}!</h1>
          <p><strong>Finder's Name:</strong> ${escapeHtml(name)}</p>
          <p><strong>Contact Phone:</strong> ${escapeHtml(phone || "N/A")}</p>
          <p><strong>Location Found:</strong> ${escapeHtml(location)}</p>
          ${mapsUrl ? `<p><a href="${mapsUrl}">Open exact GPS location in Maps</a></p>` : ""}
          <p><strong>Message:</strong> ${escapeHtml(message || "N/A")}</p>
          <br/>
          <p>Please contact the finder as soon as possible.</p>
        `
      });
    }

    revalidatePath("/dashboard");
    revalidatePath(`/pets/${petId}`);
    return { success: true };
  } catch (err: unknown) {
    console.error("Failed to submit finder report:", err);
    return { success: false, error: "Failed to submit report." };
  }
}
