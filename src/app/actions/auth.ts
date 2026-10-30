"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/prisma";
import { signJWT, verifyJWT, type JWTPayload } from "@/lib/auth";
import { hash, verify as verifyHash } from "argon2";
import { z } from "zod";
import { nanoid } from "nanoid";
import { logActivity } from "@/lib/logger";

export type ActionResult = {
  error?: string;
  success?: boolean;
  fieldErrors?: Record<string, string[]>;
};

import { sendEmail } from "@/lib/mailer";

// ─── Login ────────────────────────────────────────────────────────────────────

// Rate limiting removed as requested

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

  // Lockout Check
  if (user.lockedUntil && user.lockedUntil > new Date()) {
    return { error: "Account is temporarily locked due to too many failed attempts. Try again later." };
  }

  const passwordOk = await verifyHash(user.passwordHash, password);
  if (!passwordOk) {
    const attempts = user.failedLoginAttempts + 1;
    let lockedUntil = null;
    
    if (attempts >= 5) {
      lockedUntil = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
      // Trigger lockout email
      await sendEmail({
        to: user.email,
        subject: "Security Alert: Account Locked",
        html: `<p>Your account has been temporarily locked for 24 hours due to 5 consecutive failed login attempts.</p><p>If this wasn't you, please reset your password.</p>`
      });
    }

    await db.user.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: attempts,
        lockedUntil,
      }
    });

    return { error: "Invalid email or password." };
  }

  // Email Verification Check
  if (!user.isEmailVerified) {
    return { error: "Please verify your email address before logging in." };
  }

  // Reset failed attempts on success
  if (user.failedLoginAttempts > 0) {
    await db.user.update({
      where: { id: user.id },
      data: { failedLoginAttempts: 0, lockedUntil: null }
    });
  }

  const payload: JWTPayload = {
    userId: user.id,
    email: user.email,
    userType: user.userType,
    role: user.role,
    organisationId: user.organisationId,
  };

  await logActivity("USER_LOGIN", { email: user.email }, user.id);

  const token = await signJWT(payload);
  const cookieStore = await cookies();
  cookieStore.set("fetchr_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: "/",
  });

  // Redirect to callbackUrl if safely provided (internal relative path only)
  const callbackUrl = (formData.get("callbackUrl") as string | null)?.trim();
  if (callbackUrl && callbackUrl.startsWith("/") && !callbackUrl.startsWith("//") && !callbackUrl.includes("\\")) {
    redirect(callbackUrl);
  }

  // Fallback redirect based on role
  if (user.role === "SUPER_ADMIN") {
    redirect("/superadmin");
  } else {
    redirect("/dashboard");
  }
}

// ─── Register Pet Parent ──────────────────────────────────────────────────────

const RegisterPetParentSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters.").trim(),
  email: z.string().email("Invalid email address.").toLowerCase().trim(),
  phone: z.string().min(8, "Valid phone number required."),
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
    phone: formData.get("phone") as string,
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
  const verificationToken = nanoid(32);

  await db.user.create({
    data: {
      id: userId,
      name: d.name,
      email: d.email,
      phone: d.phone,
      passwordHash,
      userType: "PET_PARENT",
      role: "ORG_STAFF",
      organisationId: null,
      verificationToken,
    }
  });

  await logActivity("REGISTER_PET_PARENT", { email: d.email, name: d.name }, userId);

  const verifyLink = `${process.env.PUBLIC_APP_URL || "http://localhost:3000"}/auth/verify-email?token=${verificationToken}`;
  await sendEmail({
    to: d.email,
    subject: "Verify your Fetchr account",
    html: `
      <p>Hi ${d.name},</p>
      <p>Welcome to Fetchr! Please verify your email address by clicking the link below:</p>
      <a href="${verifyLink}">Verify Email</a>
    `
  });

  const callbackUrl = (formData.get("callbackUrl") as string | null)?.trim();
  const dest = callbackUrl && callbackUrl.startsWith("/") && !callbackUrl.startsWith("//") && !callbackUrl.includes("\\")
    ? `/auth/login?registered=true&callbackUrl=${encodeURIComponent(callbackUrl)}`
    : "/auth/login?registered=true";
  redirect(dest);
}

// ─── Register Organisation ────────────────────────────────────────────────────

const RegisterOrgSchema = z.object({
  name: z.string().min(2).trim(),
  email: z.string().email().toLowerCase().trim(),
  phone: z.string().min(8, "Valid phone number required."),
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
    phone: formData.get("phone") as string,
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
  const verificationToken = nanoid(32);
  const userId = nanoid();
  const orgId = nanoid();

  await db.$transaction(async (tx) => {
    await tx.organisation.create({
      data: {
        id: orgId,
        name: d.orgName,
        email: d.orgEmail,
        city: d.orgCity ?? "",
        state: d.orgState ?? "",
        pincode: d.orgPincode ?? "",
        address: "",
        phone: d.phone,
        contactPersonName: d.name,
        verificationStatus: "PENDING",
      }
    });

    await tx.user.create({
      data: {
        id: userId,
        name: d.name,
        email: d.email,
        phone: d.phone,
        passwordHash,
        userType: "ORGANISATION_USER",
        role: "ORG_ADMIN",
        organisationId: orgId,
        verificationToken,
      }
    });
  });

  // Since tx scope is closed, user is created, log the activity
  await logActivity("REGISTER_ORGANISATION", { orgName: d.orgName, email: d.email }, userId);

  const verifyLink = `${process.env.PUBLIC_APP_URL || "http://localhost:3000"}/auth/verify-email?token=${verificationToken}`;
  await sendEmail({
    to: d.email,
    subject: "Verify your Fetchr Organisation account",
    html: `
      <p>Hi ${d.name},</p>
      <p>Welcome to Fetchr! Please verify your email address by clicking the link below:</p>
      <a href="${verifyLink}">Verify Email</a>
    `
  });

  const callbackUrl = (formData.get("callbackUrl") as string | null)?.trim();
  const dest = callbackUrl && callbackUrl.startsWith("/") && !callbackUrl.startsWith("//") && !callbackUrl.includes("\\")
    ? `/auth/login?registered=true&callbackUrl=${encodeURIComponent(callbackUrl)}`
    : "/auth/login?registered=true";
  redirect(dest);
}

// ─── Logout ───────────────────────────────────────────────────────────────────

export async function logoutAction(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete("fetchr_token");
  redirect("/auth/login");
}

// ─── Forgot & Reset Password ──────────────────────────────────────────────────

export async function forgotPasswordAction(
  prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const email = (formData.get("email") as string)?.toLowerCase().trim();
  if (!email) return { error: "Email is required." };

  const user = await db.user.findUnique({ where: { email } });
  if (!user) {
    // Return success even if user doesn't exist for security reasons
    return { success: true };
  }

  const resetToken = nanoid(32);
  const resetTokenExpires = new Date(Date.now() + 1000 * 60 * 60); // 1 hour

  await db.user.update({
    where: { id: user.id },
    data: { resetToken, resetTokenExpires },
  });

  const resetLink = `${process.env.PUBLIC_APP_URL || "http://localhost:3000"}/auth/reset-password?token=${resetToken}`;

  await sendEmail({
    to: user.email,
    subject: "Reset your Fetchr password",
    html: `
      <p>Hi ${user.name},</p>
      <p>You recently requested to reset your password for your Fetchr account.</p>
      <p>Click the link below to reset it. This link will expire in 1 hour.</p>
      <a href="${resetLink}">Reset Password</a>
      <p>If you did not request a password reset, please ignore this email or reply to let us know.</p>
    `
  });

  return { success: true };
}

export async function resetPasswordAction(
  prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const token = formData.get("token") as string;
  const password = formData.get("password") as string;
  const confirmPassword = formData.get("confirmPassword") as string;

  if (!token || !password || !confirmPassword) {
    return { error: "All fields are required." };
  }

  if (password !== confirmPassword) {
    return { error: "Passwords do not match." };
  }

  if (password.length < 8) {
    return { error: "Password must be at least 8 characters." };
  }

  const user = await db.user.findFirst({
    where: {
      resetToken: token,
      resetTokenExpires: { gt: new Date() },
    },
  });

  if (!user) {
    return { error: "Invalid or expired reset token." };
  }

  const passwordHash = await hash(password);

  await db.user.update({
    where: { id: user.id },
    data: {
      passwordHash,
      resetToken: null,
      resetTokenExpires: null,
      failedLoginAttempts: 0,
      lockedUntil: null,
    },
  });

  redirect("/auth/login?reset=true");
}

// ─── Verify Email ─────────────────────────────────────────────────────────────

export async function verifyEmailAction(token: string): Promise<ActionResult> {
  const user = await db.user.findFirst({
    where: { verificationToken: token },
  });

  if (!user) {
    return { error: "Invalid or expired verification link." };
  }

  await db.user.update({
    where: { id: user.id },
    data: {
      isEmailVerified: true,
      verificationToken: null,
    },
  });

  return { success: true };
}

// ─── Resend Verification ──────────────────────────────────────────────────────

export async function resendVerificationAction(
  prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const email = (formData.get("email") as string)?.toLowerCase().trim();
  if (!email) return { error: "Email is required." };

  const user = await db.user.findUnique({ where: { email } });
  if (!user) {
    return { success: true }; 
  }

  if (user.isEmailVerified) {
    return { error: "Email is already verified. Please log in." };
  }

  const verificationToken = nanoid(32);
  await db.user.update({
    where: { id: user.id },
    data: { verificationToken },
  });

  const verifyLink = `${process.env.PUBLIC_APP_URL || "http://localhost:3000"}/auth/verify-email?token=${verificationToken}`;
  await sendEmail({
    to: user.email,
    subject: "Verify your Fetchr account",
    html: `
      <p>Hi ${user.name},</p>
      <p>Please verify your email address by clicking the link below:</p>
      <a href="${verifyLink}">Verify Email</a>
    `
  });

  return { success: true };
}
