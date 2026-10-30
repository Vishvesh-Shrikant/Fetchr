"use server";

import { db } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { logActivity } from "@/lib/logger";

export type OrgActionResult = {
  success: boolean;
  error?: string;
};

const OrgSchema = z.object({
  name: z.string().min(1, "Organisation name is required"),
  email: z.string().email("Please provide a valid email").optional().or(z.literal("")),
  phone: z.string().optional().or(z.literal("")),
  address: z.string().optional().or(z.literal("")),
  city: z.string().optional().or(z.literal("")),
  state: z.string().optional().or(z.literal("")),
  pincode: z.string().optional().or(z.literal("")),
});

export async function updateOrganisationAction(
  prevState: OrgActionResult | null,
  formData: FormData
): Promise<OrgActionResult> {
  const session = await requireSession();

  if (session.userType !== "ORGANISATION_USER" || !session.organisationId) {
    return { success: false, error: "Only organisation users can update org settings." };
  }

  // NOTE: For now we assume any ORG_STAFF or ORG_ADMIN can update.
  // In a real app we might restrict to ORG_ADMIN only.

  const raw = {
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    address: formData.get("address"),
    city: formData.get("city"),
    state: formData.get("state"),
    pincode: formData.get("pincode"),
  };

  const parsed = OrgSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  const d = parsed.data;

  await db.organisation.update({
    where: { id: session.organisationId },
    data: {
      name: d.name,
      email: d.email || "",
      phone: d.phone || "",
      address: d.address || "",
      city: d.city || "",
      state: d.state || "",
      pincode: d.pincode || "",
    }
  });

  revalidatePath("/organisation");
  return { success: true };
}

// --- 1-Click Adoption Handoff ------------------------------------------------
// Transfers ownership of a shelter pet (and, because QrCode.petId is linked to the
// pet, its QR tag) to an existing Pet Parent account identified by email.

export async function adoptionHandoffAction(petId: string, adopterEmail: string): Promise<OrgActionResult> {
  const session = await requireSession();
  if (session.userType !== "ORGANISATION_USER" || !session.organisationId) {
    return { success: false, error: "Only organisation users can hand off pets." };
  }

  const parsed = z.string().trim().toLowerCase().email().safeParse(adopterEmail);
  if (!parsed.success) return { success: false, error: "Please enter a valid email address." };

  const pet = await db.pet.findUnique({
    where: { id: petId },
    select: { id: true, name: true, organisationId: true, status: true, qrCode: { select: { shortId: true } } },
  });
  if (!pet || pet.organisationId !== session.organisationId) {
    return { success: false, error: "Pet not found or permission denied." };
  }
  if (pet.status === "ADOPTED" || pet.status === "TRANSFERRED" || pet.status === "DECEASED") {
    return { success: false, error: `This pet is already ${pet.status.toLowerCase()}.` };
  }

  const adopter = await db.user.findUnique({
    where: { email: parsed.data },
    select: { id: true, userType: true, name: true },
  });
  if (!adopter || adopter.userType !== "PET_PARENT") {
    return {
      success: false,
      error: "No Pet Parent account found for that email. Ask the adopter to register on Fetchr first.",
    };
  }

  await db.pet.update({
    where: { id: pet.id },
    data: { ownerId: adopter.id, organisationId: pet.organisationId, status: "ADOPTED" },
  });

  await logActivity("ADOPTION_HANDOFF", {
    petId: pet.id,
    petName: pet.name,
    toEmail: parsed.data,
    toUserId: adopter.id,
    qrShortId: pet.qrCode?.shortId ?? null,
  });

  revalidatePath("/dashboard");
  revalidatePath("/pets");
  return { success: true };
}

