import { nanoid } from "nanoid";

/**
 * Generate unique public IDs for different user roles.
 * These IDs are exposed in URLs and never reveal internal database IDs.
 *
 * Patterns:
 * - Student: STU_xxxxxxxxxx (e.g., STU_A8K2mXq91P)
 * - Teacher: TCH_xxxxxxxxxx (e.g., TCH_B3J9nWr45K)
 * - Admin:   ADM_xxxxxxxxxx (e.g., ADM_C7L1pYs82M)
 * - General: xxxxxxxxxxxxxxxxx (e.g., 21 char nanoid)
 */

export function generateStudentId(): string {
  return `STU_${nanoid(10)}`;
}

export function generateTeacherId(): string {
  return `TCH_${nanoid(10)}`;
}

export function generateAdminId(): string {
  return `ADM_${nanoid(10)}`;
}

export function generatePublicId(prefix?: string): string {
  if (prefix) {
    return `${prefix}_${nanoid(10)}`;
  }
  return nanoid(21);
}

export function generateSessionId(): string {
  return `sess_${nanoid(32)}`;
}

export function generateTokenId(): string {
  return `tok_${nanoid(48)}`;
}
