"use server";

import { db } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { nanoid } from "nanoid";
import { generateShortId } from "@/lib/utils";
import { generateBrandedQrSvg } from "@/lib/qr-card";
import { uploadToS3 } from "@/lib/s3";
import { logActivity } from "@/lib/logger";

export type AdminActionResult = {
  success: boolean;
  error?: string;
};

function generatePasscode(length: number = 8) {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  return Array.from(array, (byte) => chars[byte % chars.length]).join("");
}

export type GeneratedTagItem = {
  id: string;
  shortId: string;
  passcode: string;
  code: string;
  s3Key: string;
  status: "UNASSIGNED";
  createdAt: Date;
  updatedAt: Date;
};

export async function generateQRTagsAction(
  count: number,
  meta?: { organisationId?: string | null; material?: string },
): Promise<AdminActionResult & { count?: number; tags?: GeneratedTagItem[] }> {
  await requireSuperAdmin();

  if (count < 1 || count > 1000) {
    return { success: false, error: "Count must be between 1 and 1000." };
  }

  // Generate unique shortIds with DB collision check
  const generatedShortIds = new Set<string>();
  while (generatedShortIds.size < count) {
    generatedShortIds.add(generateShortId(6));
  }
  const existingRecords = await db.qrCode.findMany({
    where: { shortId: { in: Array.from(generatedShortIds) } },
    select: { shortId: true },
  });
  if (existingRecords.length > 0) {
    const existingSet = new Set(existingRecords.map((r) => r.shortId));
    for (const bad of existingSet) {
      generatedShortIds.delete(bad);
    }
    while (generatedShortIds.size < count) {
      const candidate = generateShortId(6);
      if (!existingSet.has(candidate)) {
        generatedShortIds.add(candidate);
      }
    }
  }

  const shortIdList = Array.from(generatedShortIds);
  const tagsToCreate = [];
  
  for (let i = 0; i < count; i++) {
    const id = nanoid();
    const shortId = shortIdList[i];
    const passcode = generatePasscode(8);
    const code = nanoid();
    
    const url = `${process.env.PUBLIC_APP_URL || "http://localhost:3000"}`;
    const svg = await generateBrandedQrSvg(shortId, url);
    
    const s3Key = `qrcodes/${shortId}.svg`;
    const buffer = Buffer.from(svg);
    const s3Url = await uploadToS3(s3Key, buffer, "image/svg+xml");
    
    tagsToCreate.push({
      id,
      shortId,
      passcode,
      code,
      s3Key: s3Url,
      status: "UNASSIGNED" as const,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  // Batch insert into DB
  const BATCH_SIZE = 50;
  for (let i = 0; i < tagsToCreate.length; i += BATCH_SIZE) {
    const batch = tagsToCreate.slice(i, i + BATCH_SIZE);
    await db.qrCode.createMany({ data: batch });
  }

  await logActivity("GENERATE_QR_TAGS", {
    count,
    targetOrganisationId: meta?.organisationId ?? null,
    material: meta?.material?.slice(0, 40) ?? null,
  });

  revalidatePath("/superadmin/qr");
  return { success: true, count, tags: tagsToCreate };
}

export async function lookupQRAction(shortId: string) {
  await requireSuperAdmin();

  const qr = await db.qrCode.findUnique({ where: { shortId } });
  if (!qr) return { success: false, error: "QR Tag not found." };

  return { success: true, qr };
}

export async function bulkUpdateQRStatusAction(qrIds: string[], status: "ACTIVE" | "PENDING_PRINT") {
  await requireSuperAdmin();
  await db.qrCode.updateMany({
    where: { id: { in: qrIds } },
    data: { status }
  });
  
  await logActivity("BULK_UPDATE_QR_STATUS", { count: qrIds.length, status });

  revalidatePath("/superadmin/qr");
  return { success: true };
}

export async function deleteUnassignedQRTagsAction(
  qrIds?: string[]
): Promise<AdminActionResult & { deletedCount?: number }> {
  await requireSuperAdmin();

  const whereClause =
    qrIds && qrIds.length > 0
      ? { id: { in: qrIds }, petId: null, status: "UNASSIGNED" as const }
      : { petId: null, status: "UNASSIGNED" as const };

  const result = await db.qrCode.deleteMany({
    where: whereClause,
  });

  await logActivity("DELETE_UNASSIGNED_QR_TAGS", {
    deletedCount: result.count,
    mode: qrIds && qrIds.length > 0 ? "SELECTED" : "ALL_UNASSIGNED",
  });

  revalidatePath("/superadmin/qr");
  revalidatePath("/superadmin");
  return { success: true, deletedCount: result.count };
}

export async function updateUnassignedQRPasscodeAction(
  qrId: string,
  newPasscode: string
): Promise<AdminActionResult & { passcode?: string }> {
  await requireSuperAdmin();

  const trimmed = (newPasscode || "").trim();
  if (trimmed.length < 4 || trimmed.length > 64) {
    return {
      success: false,
      error: "Password must be between 4 and 64 characters.",
    };
  }

  const qr = await db.qrCode.findUnique({
    where: { id: qrId },
    select: { id: true, shortId: true, petId: true, status: true },
  });

  if (!qr) {
    return { success: false, error: "QR Tag not found." };
  }

  if (qr.petId !== null || qr.status === "ACTIVE") {
    return {
      success: false,
      error: "Password cannot be changed once the QR tag is assigned.",
    };
  }

  await db.qrCode.update({
    where: { id: qr.id },
    data: { passcode: trimmed },
  });

  await logActivity("UPDATE_QR_PASSCODE", {
    qrId: qr.id,
    shortId: qr.shortId,
  });

  revalidatePath("/superadmin/qr");
  revalidatePath(`/superadmin/qr/${qr.shortId}`);
  return { success: true, passcode: trimmed };
}
