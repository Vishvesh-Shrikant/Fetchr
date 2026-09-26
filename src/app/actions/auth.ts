"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/prisma";
import { signJWT, verifyJWT, type JWTPayload } from "@/lib/auth";
import { hash, verify as verifyHash } from "argon2";
import { z } from "zod";
import { nanoid } from "nanoid";

export type ActionResult = {
  error?: string;
  success?: boolean;
  fieldErrors?: Record<string, string[]>;
};

// ─── Login ────────────────────────────────────────────────────────────────────

export async function loginAction(
  prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const email = (formData.get("email") as string)?.toLowerCase().trim();
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  const user = await db.user.findUnique({
    where: { email },
  });

  if (!user) {
    return { error: "Invalid email or password." };
  }

  const passwordOk = await verifyHash(user.passwordHash, password);
  if (!passwordOk) {
    return { error: "Invalid email or password." };
  }

  const payload: JWTPayload = {
    userId: user.id,
    email: user.email,
    userType: user.userType,
    role: user.role,
    organisationId: user.organisationId,
  };

  const token = await signJWT(payload);
  const cookieStore = await cookies();
  cookieStore.set("fetchr_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: "/",
  });

  // Redirect based on role
  if (user.role === "SUPER_ADMIN") {
    redirect("/admin");
  } else if (user.userType === "ORGANISATION_USER") {
    redirect("/dashboard");
  } else {
    redirect("/dashboard");
  }
}

// ─── Register Pet Parent ──────────────────────────────────────────────────────

const RegisterPetParentSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters.").trim(),
  email: z.string().email("Invalid email address.").toLowerCase().trim(),
  phone: z.string().optional(),
  password: z.string().min(8, "Password must be at least 8 characters."),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, {
  message: "Passwords do not match.",
  path: ["confirmPassword"],
});

export async function registerPetParentAction(
  prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const raw = {
    name: formData.get("name") as string,
    email: formData.get("email") as string,
    phone: formData.get("phone") as string || undefined,
    password: formData.get("password") as string,
    confirmPassword: formData.get("confirmPassword") as string,
  };

  const parsed = RegisterPetParentSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0]);
      fieldErrors[key] = fieldErrors[key] ? [...fieldErrors[key], issue.message] : [issue.message];
    }
    const firstError = parsed.error.issues[0].message;
    return { error: firstError, fieldErrors };
  }

  const d = parsed.data;

  // Check for existing user
  const existing = await db.user.findUnique({ where: { email: d.email } });
  if (existing) {
    return { error: "An account with this email already exists." };
  }

  const passwordHash = await hash(d.password);
  const userId = nanoid();

  await db.user.create({
    data: {
      id: userId,
      name: d.name,
      email: d.email,
      phone: d.phone ?? null,
      passwordHash,
      userType: "PET_PARENT",
      role: "ORG_STAFF",
      organisationId: null,
    }
  });

  redirect("/auth/login?registered=true");
}

// ─── Register Organisation ────────────────────────────────────────────────────

const RegisterOrgSchema = z.object({
  name: z.string().min(2).trim(),
  email: z.string().email().toLowerCase().trim(),
  password: z.string().min(8),
  confirmPassword: z.string(),
  orgName: z.string().min(2, "Organisation name required.").trim(),
  orgEmail: z.string().email("Invalid organisation email.").toLowerCase().trim(),
  orgCity: z.string().optional(),
  orgState: z.string().optional(),
  orgPincode: z.string().optional(),
}).refine((d) => d.password === d.confirmPassword, {
  message: "Passwords do not match.",
  path: ["confirmPassword"],
});

export async function registerOrgAction(
  prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const raw = {
    name: formData.get("name") as string,
    email: formData.get("email") as string,
    password: formData.get("password") as string,
    confirmPassword: formData.get("confirmPassword") as string,
    orgName: formData.get("orgName") as string,
    orgEmail: formData.get("orgEmail") as string,
    orgCity: formData.get("orgCity") as string || undefined,
    orgState: formData.get("orgState") as string || undefined,
    orgPincode: formData.get("orgPincode") as string || undefined,
  };

  const parsed = RegisterOrgSchema.safeParse(raw);
  if (!parsed.success) {
    const firstError = parsed.error.issues[0].message;
    return { error: firstError };
  }

  const d = parsed.data;

  const existing = await db.user.findUnique({ where: { email: d.email } });
  if (existing) {
    return { error: "An account with this email already exists." };
  }

  const passwordHash = await hash(d.password);

  await db.$transaction(async (tx) => {
    const orgId = nanoid();
    const userId = nanoid();

    await tx.organisation.create({
      data: {
        id: orgId,
        name: d.orgName,
        email: d.orgEmail,
        city: d.orgCity ?? "",
        state: d.orgState ?? "",
        pincode: d.orgPincode ?? "",
        address: "",
        phone: "",
        contactPersonName: d.name,
        verificationStatus: "PENDING",
      }
    });

    await tx.user.create({
      data: {
        id: userId,
        name: d.name,
        email: d.email,
        phone: null,
        passwordHash,
        userType: "ORGANISATION_USER",
        role: "ORG_ADMIN",
        organisationId: orgId,
      }
    });
  });

  redirect("/auth/login?registered=true");
}

// ─── Logout ───────────────────────────────────────────────────────────────────

export async function logoutAction(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete("fetchr_token");
  redirect("/auth/login");
}
