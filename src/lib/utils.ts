import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Generate a cryptographically random 6-character alphanumeric string. */
export function generateShortId(length = 6): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no ambiguous chars
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  return Array.from(array, (byte) => chars[byte % chars.length]).join("");
}

/** Format a date to a human-readable string.
 * Handles: JS Date, ISO string, Temporal.Instant (from Prisma 8), or null/undefined. */
export function formatDate(
  date: Date | string | { epochMilliseconds: number } | { toInstant?: () => { epochMilliseconds: number } } | null | undefined
): string {
  if (!date) return "—";
  // Temporal.Instant has epochMilliseconds
  if (typeof date === "object" && "epochMilliseconds" in date) {
    return new Date(date.epochMilliseconds).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }
  return new Date(date as Date | string).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/** Capitalize the first letter of a string. */
export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

/** Get initials from a name. */
export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}
