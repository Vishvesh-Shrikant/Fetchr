"use server";

import { db } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { uploadToS3, getPetPhotoKey, deleteFromS3 } from "@/lib/s3";
import { z } from "zod";
import { nanoid } from "nanoid";
import { logActivity } from "@/lib/logger";

export type PetActionResult = {
  success: boolean;
  error?: string;
};

import { sendEmail } from "@/lib/mailer";

const AnimalTypes = ["DOG", "CAT", "OTHER"] as const;
const Genders = ["MALE", "FEMALE", "UNKNOWN"] as const;
const PetStatuses = ["ACTIVE", "LOST", "ADOPTED", "TRANSFERRED", "INACTIVE", "DECEASED"] as const;

function parseDate(str?: string | null): Date | null {
  if (!str || !str.trim()) return null;
  const d = new Date(str.trim());
  return isNaN(d.getTime()) ? null : d;
}

const PetSchema = z.object({
  name: z.string().min(1).trim(),
  animalType: z.enum(AnimalTypes).default("DOG"),
  gender: z.enum(Genders).default("UNKNOWN"),
  approxAge: z.string().optional(),
  usualArea: z.string().optional(),
  status: z.enum(PetStatuses).optional(),
  rabiesVaccinated: z.boolean().optional(),
  rabiesVaccinationDate: z.string().optional(),
  nineInOneVaccinated: z.boolean().optional(),
  nineInOneDate: z.string().optional(),
  sterilised: z.boolean().optional(),
  sterilisationDate: z.string().optional(),
  allergies: z.string().optional(),
  treatments: z.string().optional(),
  notes: z.string().optional(),
});

// ─── Create Pet ───────────────────────────────────────────────────────────────

export async function createPetAction(
  prevState: PetActionResult | null,
  formData: FormData
): Promise<PetActionResult> {
  const session = await requireSession();

  const raw = {
    name: formData.get("name"),
    animalType: formData.get("animalType") || "DOG",
    gender: formData.get("gender") || "UNKNOWN",
    approxAge: (formData.get("approxAge") as string) || undefined,
    usualArea: (formData.get("usualArea") as string) || undefined,
    rabiesVaccinated: formData.get("rabiesVaccinated") === "on",
    rabiesVaccinationDate: (formData.get("rabiesVaccinationDate") as string) || undefined,
    nineInOneVaccinated: formData.get("nineInOneVaccinated") === "on",
    nineInOneDate: (formData.get("nineInOneDate") as string) || undefined,
    sterilised: formData.get("sterilised") === "on",
    sterilisationDate: (formData.get("sterilisationDate") as string) || undefined,
    allergies: (formData.get("allergies") as string) || undefined,
    treatments: (formData.get("treatments") as string) || undefined,
    notes: (formData.get("notes") as string) || undefined,
  };

  const parsed = PetSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  const d = parsed.data;
  let photoS3Key: string | null = null;

  const photoFile = formData.get("photo") as File | null;
  if (photoFile && photoFile.size > 0) {
    const buffer = Buffer.from(await photoFile.arrayBuffer());
    const key = getPetPhotoKey("temp", photoFile.name);
    photoS3Key = await uploadToS3(key, buffer, photoFile.type);
  }

  const petId = nanoid();
  const medId = nanoid();

  await db.$transaction(async (tx) => {
    await tx.pet.create({
      data: {
        id: petId,
        name: d.name,
        animalType: d.animalType,
        gender: d.gender,
        approxAge: d.approxAge ?? null,
        usualArea: d.usualArea ?? null,
        photoS3Key,
        status: "ACTIVE",
        publicId: nanoid(12),
        ownerId: session.userType === "PET_PARENT" ? session.userId : null,
        organisationId: session.userType === "ORGANISATION_USER" ? (session.organisationId ?? null) : null,
      }
    });

    await tx.medicalRecord.create({
      data: {
        id: medId,
        petId,
        rabiesVaccinated: d.rabiesVaccinated ?? false,
        rabiesVaccinationDate: parseDate(d.rabiesVaccinationDate),
        nineInOneVaccinated: d.nineInOneVaccinated ?? false,
        nineInOneDate: parseDate(d.nineInOneDate),
        sterilised: d.sterilised ?? false,
        sterilisationDate: parseDate(d.sterilisationDate),
        allergies: d.allergies?.trim() || null,
        treatments: d.treatments?.trim() || null,
        notes: d.notes?.trim() || null,
      }
    });
  });

  if (session.userType === "ORGANISATION_USER" && session.organisationId) {
    const org = await db.organisation.findUnique({ where: { id: session.organisationId } });
    const superAdmin = await db.user.findFirst({ where: { role: "SUPER_ADMIN" } });
    if (org && superAdmin) {
      await sendEmail({
        to: superAdmin.email,
        subject: `New Pet Added by ${org.name}`,
        html: `<p>Hello Super Admin,</p>
               <p>The organisation <strong>${org.name}</strong> has just added a new pet named <strong>${d.name}</strong> (${d.animalType}).</p>
               <p>Log in to your dashboard to view the details.</p>`
      });
    }
  }

  await logActivity("CREATE_PET", { petId, name: d.name, animalType: d.animalType });

  revalidatePath("/pets");
  revalidatePath("/dashboard");
  redirect(`/pets/${petId}`);
}

// ─── Update Pet ───────────────────────────────────────────────────────────────

export async function updatePetAction(
  petId: string,
  prevState: PetActionResult | null,
  formData: FormData
): Promise<PetActionResult> {
  const session = await requireSession();

  const pet = await db.pet.findUnique({ where: { id: petId } });
  if (!pet) return { success: false, error: "Pet not found." };
  const isOwner = pet.ownerId !== null && pet.ownerId === session.userId;
  const isOrgMember = pet.ownerId === null && pet.organisationId !== null && pet.organisationId === session.organisationId;
  if (!isOwner && !isOrgMember) {
    return { success: false, error: "You don't have permission to edit this pet." };
  }

  const raw = {
    name: formData.get("name"),
    animalType: formData.get("animalType") || "DOG",
    gender: formData.get("gender") || "UNKNOWN",
    approxAge: (formData.get("approxAge") as string) || undefined,
    usualArea: (formData.get("usualArea") as string) || undefined,
    status: (formData.get("status") as string) || undefined,
    rabiesVaccinated: formData.get("rabiesVaccinated") === "on",
    rabiesVaccinationDate: (formData.get("rabiesVaccinationDate") as string) || undefined,
    nineInOneVaccinated: formData.get("nineInOneVaccinated") === "on",
    nineInOneDate: (formData.get("nineInOneDate") as string) || undefined,
    sterilised: formData.get("sterilised") === "on",
    sterilisationDate: (formData.get("sterilisationDate") as string) || undefined,
    allergies: (formData.get("allergies") as string) || undefined,
    treatments: (formData.get("treatments") as string) || undefined,
    notes: (formData.get("notes") as string) || undefined,
  };

  const parsed = PetSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  const d = parsed.data;
  let photoS3Key = pet.photoS3Key;

  const photoFile = formData.get("photo") as File | null;
  if (photoFile && photoFile.size > 0) {
    const buffer = Buffer.from(await photoFile.arrayBuffer());
    const key = getPetPhotoKey(petId, photoFile.name);
    photoS3Key = await uploadToS3(key, buffer, photoFile.type);
  }

  // Check if medical record exists
  const medRecord = await db.medicalRecord.findUnique({ where: { petId } });

  await db.$transaction(async (tx) => {
    await tx.pet.update({
      where: { id: petId },
      data: {
        name: d.name,
        animalType: d.animalType,
        gender: d.gender,
        approxAge: d.approxAge ?? null,
        usualArea: d.usualArea ?? null,
        status: d.status ?? pet.status,
        photoS3Key,
      }
    });

    const medData = {
      rabiesVaccinated: d.rabiesVaccinated ?? false,
      rabiesVaccinationDate: parseDate(d.rabiesVaccinationDate),
      nineInOneVaccinated: d.nineInOneVaccinated ?? false,
      nineInOneDate: parseDate(d.nineInOneDate),
      sterilised: d.sterilised ?? false,
      sterilisationDate: parseDate(d.sterilisationDate),
      allergies: d.allergies?.trim() || null,
      treatments: d.treatments?.trim() || null,
      notes: d.notes?.trim() || null,
    };

    if (medRecord) {
      await tx.medicalRecord.update({
        where: { id: medRecord.id },
        data: medData,
      });
    } else {
      await tx.medicalRecord.create({
        data: {
          id: nanoid(),
          petId,
          ...medData,
        }
      });
    }
  });

  await logActivity("UPDATE_PET", { petId, name: d.name });

  revalidatePath(`/pets/${petId}`);
  revalidatePath("/pets");
  redirect(`/pets/${petId}`);
}

// ─── Toggle Lost/Found Status ────────────────────────────────────────────────

export async function toggleLostStatusAction(petId: string): Promise<PetActionResult> {
  const session = await requireSession();

  const pet = await db.pet.findUnique({ where: { id: petId } });
  if (!pet) return { success: false, error: "Pet not found." };
  const isOwner = pet.ownerId !== null && pet.ownerId === session.userId;
  const isOrgMember = pet.ownerId === null && pet.organisationId !== null && pet.organisationId === session.organisationId;
  if (!isOwner && !isOrgMember) {
    return { success: false, error: "Permission denied." };
  }

  const newStatus = pet.status === "LOST" ? "ACTIVE" : "LOST";

  await db.pet.update({
    where: { id: petId },
    data: { status: newStatus },
  });

  await logActivity("UPDATE_PET_STATUS", { petId, oldStatus: pet.status, newStatus });

  revalidatePath(`/pets/${petId}`);
  revalidatePath("/pets");
  revalidatePath("/dashboard");
  return { success: true };
}

// ─── Deactivate Pet ──────────────────────────────────────────────────────────

export async function deactivatePetAction(petId: string): Promise<PetActionResult> {
  const session = await requireSession();

  const pet = await db.pet.findUnique({ where: { id: petId } });
  if (!pet) return { success: false, error: "Pet not found." };
  const isOwner = pet.ownerId !== null && pet.ownerId === session.userId;
  const isOrgMember = pet.ownerId === null && pet.organisationId !== null && pet.organisationId === session.organisationId;
  if (!isOwner && !isOrgMember) {
    return { success: false, error: "Permission denied." };
  }

  await db.pet.update({
    where: { id: petId },
    data: { status: "INACTIVE" },
  });

  await logActivity("DEACTIVATE_PET", { petId });

  revalidatePath(`/pets/${petId}`);
  revalidatePath("/pets");
  return { success: true };
}

// ─── Delete Pet ───────────────────────────────────────────────────────────────

export async function deletePetAction(petId: string): Promise<PetActionResult> {
  const session = await requireSession();

  const pet = await db.pet.findUnique({ where: { id: petId } });
  if (!pet) return { success: false, error: "Pet not found." };
  const isOwner = pet.ownerId !== null && pet.ownerId === session.userId;
  const isOrgMember = pet.ownerId === null && pet.organisationId !== null && pet.organisationId === session.organisationId;
  if (!isOwner && !isOrgMember) {
    return { success: false, error: "Permission denied." };
  }
  if (pet.status !== "INACTIVE") {
    return { success: false, error: "Pet must be deactivated before deletion." };
  }

  // Find linked QR and unlink
  const qr = await db.qrCode.findUnique({ where: { petId } });
  if (qr) {
    await db.qrCode.update({
      where: { id: qr.id },
      data: {
        petId: null,
        status: "UNASSIGNED",
      },
    });
  }

  // Delete photo from S3
  if (pet.photoS3Key) {
    try {
      const url = new URL(pet.photoS3Key);
      const key = url.pathname.slice(1);
      await deleteFromS3(key);
    } catch {
      // ignore S3 errors
    }
  }

  await db.pet.delete({ where: { id: petId } });

  await logActivity("DELETE_PET", { petId, name: pet.name });

  revalidatePath("/pets");
  revalidatePath("/dashboard");
  return { success: true };
}
