/**
 * utils/validators.ts
 *
 * Small, dependency-free validation and sanitization helpers used across
 * the Bússola Vocacional frontend. Centralizing these avoids re-implementing
 * (and potentially mis-implementing) the same checks in multiple components.
 */

/**
 * Strips characters that have no legitimate place in a plain-text name/status
 * field and could otherwise be used for basic HTML/script injection if a value
 * is ever rendered unsafely (e.g. via dangerouslySetInnerHTML in the future).
 * React already escapes text content by default, so this is a defense-in-depth
 * measure — not a substitute for output escaping.
 */
export function sanitizeText(value: string): string {
  return value
    .replace(/<[^>]*>/g, '') // strip anything that looks like an HTML tag
    .replace(/[<>]/g, '') // strip stray angle brackets
    .trim();
}

/**
 * Validates the user's display name: required, reasonable length, no HTML.
 */
export function isValidName(name: string): boolean {
  const clean = sanitizeText(name);
  return clean.length >= 2 && clean.length <= 80;
}

/**
 * Validates a self-reported age string. Accepts 10–100 to comfortably cover
 * students through career-changers, while rejecting obviously invalid input.
 */
export function isValidAge(age: string): boolean {
  const n = Number(age);
  return Number.isInteger(n) && n >= 10 && n <= 100;
}

/**
 * Validates an email address loosely (format only — no verification).
 * Email is optional in this product, so empty string is considered valid.
 */
export function isValidEmail(email: string): boolean {
  if (!email) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Normalizes an access code the way the server expects it: trimmed, uppercased.
 */
export function normalizeAccessCode(code: string): string {
  return code.trim().toUpperCase();
}

/**
 * Validates that a manually-entered access code has a plausible shape before
 * even hitting the network. This is a UX nicety, not a security control — the
 * server always re-validates against Firestore regardless of what the client sends.
 */
export function isPlausibleAccessCode(code: string): boolean {
  const normalized = normalizeAccessCode(code);
  return normalized.length >= 4 && normalized.length <= 40 && /^[A-Z0-9-]+$/.test(normalized);
}

/**
 * Caps free-text fields (e.g. "interests", receipt notes) to a safe max length
 * before sending to the server, mirroring server-side truncation as a first line
 * of defense against oversized payloads.
 */
export function capLength(value: string, max: number): string {
  return value.slice(0, max);
}
