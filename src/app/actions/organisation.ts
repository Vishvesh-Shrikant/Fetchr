"use server";

import { db } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { z } from "zod";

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
