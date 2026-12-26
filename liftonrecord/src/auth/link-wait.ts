/**
 * The wait between two emails to the same address (GYM-107, Ryan 2026-12-05: "Maybe do 20 seconds.").
 *
 * After a link is sent, "Email me a sign-in link" cannot send again to that address for 20 seconds; the button reads
 * "Send again in 15 seconds" while it waits. The wait is per address: a different email in the box can be sent at
 * once, and a different capital letter spelling or a space at the end counts as the same address.
 *
 * "Send the confirmation again" shares this very wait, on Sign in and on Check your email (GYM-316, GYM-317). One
 * wait per address for every button that sends an email is what the server itself does, so pressing one button
 * cannot be used to get around the other.
 *
 * The server holds the same wait (supabase/config.toml, [auth.email] max_frequency = "20s"), so a second device or a
 * reloaded page cannot skip it. When the server refuses with "you can only request this after N seconds", the app
 * shows a short plain message and waits those seconds.
 *
 * No imports, so the Node unit test (link-wait.test.ts, run by scripts/check-auth-server.py) and server.ts can use it.
 */

/** Seconds between two sign-in links to the same address. */
export const LINK_WAIT_SECONDS = 20;

/** The same address however it is typed: no spaces around it, small letters. */
export function addressKey(email: string): string {
  return email.trim().toLowerCase();
}

/** When each address may be sent another link (milliseconds since 1970). */
export type LinkWaits = Map<string, number>;

/** Notes that a link went to this address at `now`; the next one may go after `seconds`. */
export function noteLinkSent(waits: LinkWaits, email: string, now: number, seconds: number = LINK_WAIT_SECONDS): void {
  const key = addressKey(email);
  const until = now + Math.max(0, seconds) * 1000;
  waits.set(key, Math.max(waits.get(key) ?? 0, until));
}

/** Whole seconds until another link may go to this address, or 0 when it may go now. */
export function linkSecondsLeft(waits: LinkWaits, email: string, now: number): number {
  const until = waits.get(addressKey(email));
  if (until === undefined || until <= now) return 0;
  return Math.ceil((until - now) / 1000);
}

/** The button's words while it waits. */
export function linkWaitLabel(seconds: number): string {
  return `Send again in ${seconds} ${seconds === 1 ? 'second' : 'seconds'}`;
}

/** The message when the server refuses because the last link was too recent. */
export function linkWaitMessage(seconds: number): string {
  return `Wait ${seconds} ${seconds === 1 ? 'second' : 'seconds'}, then ask for another link.`;
}

/**
 * The seconds in Supabase's refusal "For security purposes, you can only request this after 17 seconds.", or null
 * for any other message (the hourly email limit says "email rate limit exceeded" and has no seconds).
 */
export function serverWaitSeconds(message: string | undefined | null): number | null {
  const m = /only request this after (\d+) seconds?/i.exec(message ?? '');
  if (!m) return null;
  const seconds = Number(m[1]);
  return Number.isFinite(seconds) && seconds > 0 ? seconds : null;
}

/** The waits for this run of the app, shared by every Sign in screen, so leaving and coming back keeps the wait. */
export const linkWaits: LinkWaits = new Map();
