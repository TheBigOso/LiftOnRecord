/**
 * The checks on the Sign in screen that need no server (GYM-97, GYM-101, GYM-110, GYM-111).
 * The server repeats the password rule and the name rules when it exists, so these are only the first line.
 */

/**
 * The server's words when the account exists but its email was never confirmed (GYM-316). It lives here, in the
 * file with no imports, so the Sign in screen and the stand-in can both use it without pulling in the server
 * adapter; src/auth/server.ts re-exports it as authMessages.notConfirmed.
 */
export const NOT_CONFIRMED = 'Confirm your email first: tap the link we sent you.';

export const messages = {
  emailFirst: 'Enter your email first.',
  badEmail: 'Enter a correct email address.',
  passwordFirst: 'Enter your password.',
  tickAge: 'Tick the box to say you are 13 or older.',
  passwordLinkSent: 'Check your email for a link to set a new password.',
  signInLinkSent: 'Check your email for a sign-in link.',
  /** After "Send the confirmation again" on Sign in and on Check your email (GYM-316, GYM-317). */
  confirmSent: 'Check your email for the confirmation link.',
  standInNote: ' (Stand-in: no email is sent in this build.)',
  /** The password rule in one line, under the password box on Create account and Set a new password (GYM-101). */
  passwordRuleHint: 'At least 12 characters, with a letter, a number and a symbol.',
} as const;

/** Something, an at sign, something, a dot, something, and no spaces. */
export function isEmail(value: string): boolean {
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value.trim());
}

/** The message for the Email box, or null when the email is fine. */
export function emailProblem(value: string): string | null {
  if (!value.trim()) return messages.emailFirst;
  if (!isEmail(value)) return messages.badEmail;
  return null;
}

/** The part of the password rule that fails, in plain words, or null when the password passes. */
export function passwordRuleProblem(password: string): string | null {
  const missing: string[] = [];
  const length = Array.from(password).length;
  if (length < 12) missing.push('at least 12 characters');
  if (!/\p{L}/u.test(password)) missing.push('a letter');
  if (!/\p{N}/u.test(password)) missing.push('a number');
  // A symbol is anything that is not a letter, a number or a space (GYM-101, suggested reading).
  if (!/[^\p{L}\p{N}\s]/u.test(password)) missing.push('a symbol');
  if (missing.length === 0) return null;
  return `The password needs ${join(missing)}.`;
}

function join(parts: string[]): string {
  if (parts.length === 1) return parts[0];
  return `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
}

const reservedNames = ['admin', 'support', 'gymbro', 'liftonrecord'];
// A short stand-in list. The real list of refused words belongs to the server (GYM-111).
const refusedWords = ['fuck', 'shit', 'bitch', 'cunt'];

/** The message for the profile name box, or null when the name is accepted. */
export function profileNameProblem(raw: string): string | null {
  const name = raw.trim();
  const length = Array.from(name).length;
  if (length < 2) return 'Pick a name of at least 2 characters.';
  if (length > 24) return 'Pick a name of 24 characters or fewer.';
  if (!/^[\p{L}\p{N} _]+$/u.test(name)) {
    return 'Use only letters, numbers, spaces and underscores.';
  }
  const flat = name.toLowerCase().replace(/[ _]/g, '');
  if (reservedNames.includes(flat)) return 'That name is reserved. Pick another.';
  if (refusedWords.some((word) => flat.includes(word))) return 'That name is not allowed. Pick another.';
  return null;
}

/** Stand-in for the server giving a new user a number from 1 to 9999 (GYM-94). */
export function assignNumber(): number {
  return 1 + Math.floor(Math.random() * 9999);
}
