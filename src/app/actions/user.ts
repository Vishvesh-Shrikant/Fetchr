"use server";

import { db } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { type ActionResult } from "./auth";
import { hash, verify as verifyHash } from "argon2";
import { z } from "zod";
import { logActivity } from "@/lib/logger";

const UpdateProfileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters.").trim(),
  phone: z.string().optional(),
});

export async function updateProfileAction(
  prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const session = await requireSession();
  
  const raw = {
    name: formData.get("name") as string,
    phone: (formData.get("phone") as string) || undefined,
  };

  const parsed = UpdateProfileSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  await db.user.update({
    where: { id: session.userId },
    data: {
      name: parsed.data.name,
      phone: parsed.data.phone || null,
    },
  });

  await logActivity("UPDATE_PROFILE", { name: parsed.data.name });

  return { success: true };
}

export async function updatePasswordAction(
  prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const session = await requireSession();
  
  const currentPassword = formData.get("currentPassword") as string;
  const newPassword = formData.get("newPassword") as string;
  const confirmPassword = formData.get("confirmPassword") as string;

  if (!currentPassword || !newPassword || !confirmPassword) {
    return { error: "All fields are required." };
  }

  if (newPassword !== confirmPassword) {
    return { error: "New passwords do not match." };
  }

  if (newPassword.length < 8) {
    return { error: "New password must be at least 8 characters." };
  }

  const user = await db.user.findUnique({ where: { id: session.userId } });
  if (!user) return { error: "User not found." };

  const isCurrentPasswordCorrect = await verifyHash(user.passwordHash, currentPassword);
  if (!isCurrentPasswordCorrect) {
    return { error: "Incorrect current password." };
  }

  const passwordHash = await hash(newPassword);

  await db.user.update({
    where: { id: user.id },
    data: { passwordHash },
  });

  await logActivity("UPDATE_PASSWORD", {});

  return { success: true };
}
