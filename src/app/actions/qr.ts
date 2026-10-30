"use server";

import { db } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { logActivity } from "@/lib/logger";

export type QRLinkResult = {
  success: boolean;
  error?: string;
  qrId?: string;
};

const LinkQRSchema = z.object({
  shortId: z.string().length(6, "Short ID must be exactly 6 characters").toUpperCase(),
  passcode: z.string().length(8, "Passcode must be exactly 8 characters"),
});

export async function validateQRAction(
  prevState: QRLinkResult | null,
  formData: FormData
): Promise<QRLinkResult> {
  const session = await requireSession();

  const shortId = ((formData.get("shortId") as string) || "").trim().toUpperCase();
  const passcode = ((formData.get("passcode") as string) || "").trim();

  const parsed = LinkQRSchema.safeParse({ shortId, passcode });
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  // Fetch the QR code
  const qrCode = await db.qrCode.findUnique({ where: { shortId: parsed.data.shortId } });

  if (!qrCode) {
    return { success: false, error: "Invalid Short ID or Passcode" };
  }

  if (qrCode.passcode !== parsed.data.passcode) {
    return { success: false, error: "Invalid Short ID or Passcode" };
  }

  if (qrCode.status !== "UNASSIGNED") {
    return { success: false, error: "This QR tag is already linked to a pet." };
  }

  // Validation successful, return the ID so the wizard can proceed
  return { success: true, qrId: qrCode.id };
}

// ─── Link QR to Pet ──────────────────────────────────────────────────────────

export async function assignQRToPetAction(qrId: string, petId: string): Promise<QRLinkResult> {
  const session = await requireSession();

  const [qrCode, pet] = await Promise.all([
    db.qrCode.findUnique({ where: { id: qrId } }),
    db.pet.findUnique({ where: { id: petId } }),
  ]);

  if (!qrCode || !pet) {
    return { success: false, error: "Invalid QR or Pet" };
  }

  if (qrCode.status !== "UNASSIGNED") {
    return { success: false, error: "QR tag is already linked." };
  }

  const isOwner = pet.ownerId !== null && pet.ownerId === session.userId;
  const isOrgMember = pet.organisationId !== null && pet.organisationId === session.organisationId;
  if (!isOwner && !isOrgMember) {
    return { success: false, error: "Permission denied." };
  }

  // Check if pet already has a QR tag
  const existingLink = await db.qrCode.findUnique({ where: { petId } });
  if (existingLink) {
    return { success: false, error: "This pet already has a linked QR tag. Unlink it first." };
  }

  await db.qrCode.update({
    where: { id: qrId },
    data: {
      petId: petId,
      status: "ACTIVE",
    }
  });

  await logActivity("LINK_QR", { petId, qrId, shortId: qrCode.shortId });

  revalidatePath(`/pets/${petId}`);
  revalidatePath("/dashboard");
  revalidatePath("/pets");
  revalidatePath("/link-qr");
  return { success: true };
}
