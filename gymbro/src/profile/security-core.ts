/**
 * Profile, Security: the rules behind the two-factor sign-in card (GYM-03.9). Plain functions with no imports, so
 * the unit test (security-core.test.ts) runs them with `node --test` and no phone.
 *
 * STAND-IN: there is no server here. The authenticator key below is a fixed made-up text, not a real secret, the
 * QR code drawn from it cannot be scanned, and any 6 digit code is taken. No text message is sent to a backup
 * phone. Real two-factor (Supabase Auth MFA) is the sign-in step in src/auth/mfa.tsx and GYM-03.8; this file does
 * not touch it.
 */

/** Who must keep two-factor on (Ryan, 2026-12-08): the owner and developer accounts. */
export const REQUIRED_NOTE = 'Owner and developer accounts must use two-factor.';

/** The made-up authenticator key the stand-in shows under its QR code. Never a real key. */
export const STAND_IN_KEY = 'GYMBROSTANDINKEY';

export type TwoFactor = 'off' | 'setting-up' | 'on';

export type Security = {
  twoFactor: TwoFactor;
  /** Goes up each time setup starts, so every setup draws a new stand-in QR code. */
  setupVersion: number;
  /** The saved backup phone as typed (digits, spaces, + and dashes), or null. */
  phone: string | null;
  /** A backup phone waiting for its texted code, or null. */
  pendingPhone: string | null;
};

export const startingSecurity: Security = { twoFactor: 'off', setupVersion: 0, phone: null, pendingPhone: null };

export const messages = {
  badCode: 'Type the 6 digit code from your authenticator app.',
  badPhoneCode: 'Type the 6 digit code from the text message.',
  badPhone: 'Enter a phone number with its area code, for example +1 775 555 0123.',
  turnedOn: 'Two-factor is on. You type a code from your authenticator app each time you sign in. (Stand-in: nothing is saved on a server yet.)',
  setupCancelled: 'Two-factor is still off.',
  mustStayOn: 'Owner and developer accounts must keep two-factor on, so it cannot be turned off.',
  turnedOff: 'Two-factor is off. You sign in with your password only.',
  phoneRemoved: 'Backup phone removed. Your authenticator app is now the only way to get a code.',
} as const;

/** Keeps the digits of a typed code, at most 6, so spaces and letters never reach the box. */
export function cleanCode(text: string): string {
  return text.replace(/\D/g, '').slice(0, 6);
}

export function codeOk(code: string): boolean {
  return /^\d{6}$/.test(code);
}

/** The digits of a phone number, without the + or spaces. */
export function phoneDigits(text: string): string {
  return text.replace(/\D/g, '');
}

/** A phone number is 10 to 15 digits, written with only digits, spaces, dashes, dots, brackets and a leading +. */
export function phoneOk(text: string): boolean {
  const trimmed = text.trim();
  if (!/^\+?[\d\s\-.()]+$/.test(trimmed)) return false;
  const count = phoneDigits(trimmed).length;
  return count >= 10 && count <= 15;
}

/** The last 4 digits, the only part of a backup phone the card shows. */
export function phoneEnding(text: string): string {
  return phoneDigits(text).slice(-4);
}

/** The authenticator key in groups of 4, easier to type into an app by hand. */
export function groupKey(key: string): string {
  return (key.match(/.{1,4}/g) ?? []).join(' ');
}

/** The status line at the top of the card. */
export function statusLine(state: Security): string {
  if (state.twoFactor === 'on') return 'Two-factor sign-in is on.';
  if (state.twoFactor === 'setting-up') return 'Two-factor sign-in is being set up.';
  return 'Two-factor sign-in is off.';
}

/** Turn on: start setup with a new stand-in QR code. */
export function startSetup(state: Security): Security {
  return { ...state, twoFactor: 'setting-up', setupVersion: state.setupVersion + 1 };
}

/** Cancel during setup: two-factor stays off. */
export function cancelSetup(state: Security): Security {
  return { ...state, twoFactor: 'off' };
}

/** Verify during setup. Stand-in: any 6 digits are taken. Returns the new state, or the same state and a message. */
export function verifySetup(state: Security, code: string): { state: Security; message: string; ok: boolean } {
  if (state.twoFactor !== 'setting-up') return { state, message: '', ok: false };
  if (!codeOk(code)) return { state, message: messages.badCode, ok: false };
  return { state: { ...state, twoFactor: 'on' }, message: messages.turnedOn, ok: true };
}

/** May this account turn two-factor off? Not the owner or a developer (Ryan, 2026-12-08). */
export function canTurnOff(required: boolean): boolean {
  return !required;
}

/** Turn off after the question was answered yes. The backup phone goes with it. */
export function turnOff(state: Security, required: boolean): { state: Security; message: string } {
  if (!canTurnOff(required)) return { state, message: messages.mustStayOn };
  return { state: { ...state, twoFactor: 'off', phone: null, pendingPhone: null }, message: messages.turnedOff };
}

/** Send code to a new backup phone. Only while two-factor is on. Stand-in: no text is sent. */
export function sendPhoneCode(state: Security, phone: string): { state: Security; message: string; ok: boolean } {
  if (state.twoFactor !== 'on') return { state, message: '', ok: false };
  if (!phoneOk(phone)) return { state, message: messages.badPhone, ok: false };
  const ending = phoneEnding(phone);
  return {
    state: { ...state, pendingPhone: phone.trim() },
    message: `We sent a 6 digit code to the phone ending in ${ending}. (Stand-in: no text is sent yet, so type any 6 digits.)`,
    ok: true,
  };
}

/** Confirm the backup phone with the texted code. Stand-in: any 6 digits are taken. */
export function confirmPhone(state: Security, code: string): { state: Security; message: string; ok: boolean } {
  if (!state.pendingPhone) return { state, message: '', ok: false };
  if (!codeOk(code)) return { state, message: messages.badPhoneCode, ok: false };
  const ending = phoneEnding(state.pendingPhone);
  return {
    state: { ...state, phone: state.pendingPhone, pendingPhone: null },
    message: `Backup phone added. If you lose your authenticator app, a code can be texted to the phone ending in ${ending}.`,
    ok: true,
  };
}

/** Stop adding a backup phone. */
export function cancelPhone(state: Security): Security {
  return { ...state, pendingPhone: null };
}

export function removePhone(state: Security): { state: Security; message: string } {
  return { state: { ...state, phone: null, pendingPhone: null }, message: messages.phoneRemoved };
}
