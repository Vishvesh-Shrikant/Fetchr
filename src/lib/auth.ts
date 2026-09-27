import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export type UserType = "PET_PARENT" | "ORGANISATION_USER" | "SYSTEM_ADMIN";
export type UserRole = "SUPER_ADMIN" | "ORG_ADMIN" | "ORG_STAFF" | null;

export interface JWTPayload {
  userId: string;
  email: string;
  userType: UserType;
  role?: UserRole;
  organisationId?: string | null;
}

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "fallback-dev-secret-do-not-use-in-prod"
);

export async function signJWT(payload: JWTPayload): Promise<string> {
  return await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(process.env.JWT_EXPIRES_IN || "7d")
    .sign(JWT_SECRET);
}

export async function verifyJWT(token: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as unknown as JWTPayload;
  } catch {
    return null;
  }
}

/** Call from Server Components / Server Actions to get the current session. */
export async function getSession(): Promise<JWTPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("fetchr_token")?.value;
  if (!token) return null;
  return verifyJWT(token);
}

/** Returns the session or throws — useful in Server Actions that need auth. */
export async function requireSession(): Promise<JWTPayload> {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");
  return session;
}

/** Check if the session belongs to a Super Admin. */
export async function requireSuperAdmin(): Promise<JWTPayload> {
  const session = await requireSession();
  if (session.role !== "SUPER_ADMIN") throw new Error("Forbidden");
  return session;
}
