export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Algerian phone: 10 digits, starts with 0. */
export const DZ_PHONE_RE = /^0\d{9}$/;

export const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isEmail(value: string): boolean {
  return EMAIL_RE.test(value);
}

export function isDzPhone(value: string): boolean {
  return DZ_PHONE_RE.test(value);
}

export function isUuid(value: string): boolean {
  return UUID_RE.test(value);
}

export function isSafeRedirectPath(value: string): boolean {
  return value.startsWith("/") && !value.startsWith("//") && !value.includes("\\");
}

export function asString(value: FormDataEntryValue | null): string {
  return typeof value === "string" ? value.trim() : "";
}
