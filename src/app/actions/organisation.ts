"use server";

import { db } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { hash } from "argon2";
import { nanoid } from "nanoid";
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

// --- Organisation Member Management (ORG_ADMIN only) -------------------------

const AddOrgMemberSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters.").trim(),
  email: z.string().email("Please enter a valid login email.").toLowerCase().trim(),
  phone: z.string().optional().or(z.literal("")),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

export async function addOrgMemberAction(
  prevState: OrgActionResult | null,
  formData: FormData
): Promise<OrgActionResult> {
  const session = await requireSession();

  const currentUser = await db.user.findUnique({
    where: { id: session.userId },
    select: { id: true, userType: true, role: true, organisationId: true },
  });

  if (
    !currentUser ||
    currentUser.userType !== "ORGANISATION_USER" ||
    !currentUser.organisationId ||
    currentUser.role !== "ORG_ADMIN"
  ) {
    return {
      success: false,
      error: "Only the admin who registered the organisation can add members.",
    };
  }

  const raw = {
    name: formData.get("name") as string,
    email: formData.get("email") as string,
    phone: (formData.get("phone") as string) || "",
    password: formData.get("password") as string,
  };

  const parsed = AddOrgMemberSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  const d = parsed.data;

  const existing = await db.user.findUnique({ where: { email: d.email } });
  if (existing) {
    return { success: false, error: "A user with this login email already exists." };
  }

  const passwordHash = await hash(d.password);
  const memberId = nanoid();

  await db.user.create({
    data: {
      id: memberId,
      name: d.name,
      email: d.email,
      phone: d.phone ? d.phone.trim() : null,
      passwordHash,
      userType: "ORGANISATION_USER",
      role: "ORG_STAFF",
      organisationId: currentUser.organisationId,
      isEmailVerified: true,
    },
  });

  await logActivity(
    "ADD_ORG_MEMBER",
    { memberId, memberEmail: d.email, memberName: d.name },
    currentUser.id
  );

  revalidatePath("/organisation");
  return { success: true };
}

const UpdateOrgMemberSchema = z.object({
  memberId: z.string().min(1, "Member ID is required."),
  name: z.string().min(2, "Name must be at least 2 characters.").trim(),
  email: z.string().email("Please enter a valid login email.").toLowerCase().trim(),
  phone: z.string().optional().or(z.literal("")),
  password: z.string().optional().or(z.literal("")),
});

export async function updateOrgMemberAction(
  prevState: OrgActionResult | null,
  formData: FormData
): Promise<OrgActionResult> {
  const session = await requireSession();

  const currentUser = await db.user.findUnique({
    where: { id: session.userId },
    select: { id: true, userType: true, role: true, organisationId: true },
  });

  if (
    !currentUser ||
    currentUser.userType !== "ORGANISATION_USER" ||
    !currentUser.organisationId ||
    currentUser.role !== "ORG_ADMIN"
  ) {
    return {
      success: false,
      error: "Only the admin who registered the organisation can edit members.",
    };
  }

  const raw = {
    memberId: formData.get("memberId") as string,
    name: formData.get("name") as string,
    email: formData.get("email") as string,
    phone: (formData.get("phone") as string) || "",
    password: (formData.get("password") as string) || "",
  };

  const parsed = UpdateOrgMemberSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  const d = parsed.data;
  if (d.password && d.password.length < 8) {
    return { success: false, error: "New password must be at least 8 characters." };
  }

  const target = await db.user.findUnique({
    where: { id: d.memberId },
    select: { id: true, email: true, name: true, role: true, organisationId: true },
  });

  if (!target || target.organisationId !== currentUser.organisationId) {
    return { success: false, error: "Member not found in your organisation." };
  }

  if (d.email !== target.email) {
    const emailTaken = await db.user.findUnique({ where: { email: d.email } });
    if (emailTaken && emailTaken.id !== target.id) {
      return { success: false, error: "A user with this login email already exists." };
    }
  }

  const updateData: {
    name: string;
    email: string;
    phone: string | null;
    passwordHash?: string;
    failedLoginAttempts?: number;
    lockedUntil?: null;
  } = {
    name: d.name,
    email: d.email,
    phone: d.phone ? d.phone.trim() : null,
  };

  if (d.password) {
    updateData.passwordHash = await hash(d.password);
    updateData.failedLoginAttempts = 0;
    updateData.lockedUntil = null;
  }

  await db.user.update({
    where: { id: target.id },
    data: updateData,
  });

  await logActivity(
    "UPDATE_ORG_MEMBER",
    { memberId: target.id, memberEmail: d.email, memberName: d.name, passwordUpdated: Boolean(d.password) },
    currentUser.id
  );

  revalidatePath("/organisation");
  return { success: true };
}

export async function removeOrgMemberAction(memberId: string): Promise<OrgActionResult> {
  const session = await requireSession();

  const currentUser = await db.user.findUnique({
    where: { id: session.userId },
    select: { id: true, userType: true, role: true, organisationId: true },
  });

  if (
    !currentUser ||
    currentUser.userType !== "ORGANISATION_USER" ||
    !currentUser.organisationId ||
    currentUser.role !== "ORG_ADMIN"
  ) {
    return {
      success: false,
      error: "Only the admin who registered the organisation can remove members.",
    };
  }

  if (memberId === currentUser.id) {
    return { success: false, error: "You cannot remove your own admin account." };
  }

  const target = await db.user.findUnique({
    where: { id: memberId },
    select: { id: true, email: true, name: true, role: true, organisationId: true },
  });

  if (!target || target.organisationId !== currentUser.organisationId) {
    return { success: false, error: "Member not found in your organisation." };
  }

  if (target.role === "ORG_ADMIN") {
    return { success: false, error: "Cannot remove the organisation admin." };
  }

  await db.$transaction(async (tx) => {
    await tx.pet.updateMany({
      where: { ownerId: memberId },
      data: { ownerId: null },
    });
    await tx.user.delete({ where: { id: memberId } });
  });

  await logActivity(
    "REMOVE_ORG_MEMBER",
    { memberId, memberEmail: target.email, memberName: target.name },
    currentUser.id
  );

  revalidatePath("/organisation");
  return { success: true };
}

