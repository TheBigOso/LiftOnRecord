/**
 * One message for a wrong email or a wrong password (GYM-108, Ryan 2026-12-04: "One message for a wrong email or a
 * wrong password.").
 *
 * When the email has no account or the password does not match, Sign in shows "Email or password is not right.",
 * keeps the email in its box and clears the password box. Both cases are one case in the app, so nothing on screen
 * tells a stranger which emails have accounts. The message clears when the person types again.
 *
 * No imports, so the Node unit test (wrong-login.test.ts, run by scripts/check-auth-server.py) can load it.
 */

/** The one message for a wrong email or a wrong password (the same words as authMessages.wrongLogin in server.ts). */
export const WRONG_LOGIN = 'Email or password is not right.';

/** Supabase's codes for "no such email" or "wrong password" on sign in with a password. */
const WRONG_LOGIN_CODES = new Set(['invalid_credentials', 'user_not_found', 'invalid_grant']);

export type Refusal = { message: string; code?: string };

/** True when the server's refusal means the email or the password is not right (never says which). */
export function isWrongLogin(answer: Refusal): boolean {
  return answer.message === WRONG_LOGIN || (answer.code !== undefined && WRONG_LOGIN_CODES.has(answer.code));
}

/**
 * The Email and Password boxes and the message after a refused sign in. A wrong email or password keeps the email,
 * clears the password and shows the one message; any other refusal (no connection, too many tries) keeps both boxes
 * so the person can simply try again.
 */
export function afterRefusedSignIn(
  boxes: { email: string; password: string },
  answer: Refusal,
): { email: string; password: string; message: string } {
  if (isWrongLogin(answer)) return { email: boxes.email, password: '', message: WRONG_LOGIN };
  return { email: boxes.email, password: boxes.password, message: answer.message };
}

/** The message once the person types in either box again: the wrong email or password message goes. */
export function messageAfterTyping<M extends { text: string } | null>(message: M): M | null {
  return message && message.text === WRONG_LOGIN ? null : message;
}

/** The stand-in server's answer for a wrong password (test builds, the Test only box). */
export const standInWrongLogin: Refusal = { message: WRONG_LOGIN, code: 'invalid_credentials' };
