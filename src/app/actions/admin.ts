"use server";

import { db } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { nanoid } from "nanoid";
import { generateShortId } from "@/lib/utils";

export type AdminActionResult = {
  success: boolean;
  error?: string;
};

function generatePasscode(length: number = 8) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  return Array.from(array, (byte) => chars[byte % chars.length]).join("");
}

export async function generateQRTagsAction(count: number): Promise<AdminActionResult & { count?: number, tags?: any[] }> {
  await requireSuperAdmin();

  if (count < 1 || count > 1000) {
    return { success: false, error: "Count must be between 1 and 1000." };
  }

  const tagsToCreate = Array.from({ length: count }).map(() => ({
    id: nanoid(),
    shortId: generateShortId(6),
    passcode: generatePasscode(8),
    code: nanoid(),
    s3Key: "",
    status: "UNASSIGNED" as const,
    createdAt: new Date(),
    updatedAt: new Date(),
  }));

  await db.qrCode.createMany({
    data: tagsToCreate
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
  revalidatePath("/superadmin/qr");
  return { success: true };
}
