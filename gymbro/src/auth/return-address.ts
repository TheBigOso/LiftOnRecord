/**
 * Where the links in the app's emails come back to (GYM-319).
 *
 * The confirm sign up email is the one most often opened on another device: a person signs up on a phone and
 * reads the email on a computer. A link that returns to liftonrecord://sign-in leaves a computer on a blank tab,
 * because a computer has no Lift On Record app. So on phones that email returns to a small web page, which says
 * the email is confirmed in plain words and carries an Open Lift On Record button back to liftonrecord://sign-in.
 * The page itself is site/confirmed/index.html in this repo, served from liftonrecord.com.
 *
 * No imports, so the node unit test (return-address.test.ts) runs it as it is.
 */

/**
 * The page the confirm sign up email returns to on phones. Change it here and nowhere else. It must also be in
 * Supabase under Authentication, URL Configuration, Redirect URLs, or Supabase falls back to the Site URL.
 */
export const CONFIRMED_PAGE = 'https://liftonrecord.com/confirmed';

/** What the app opens for the button on that page (app.json: scheme liftonrecord, the sign-in screen). */
export const APP_SIGN_IN_LINK = 'liftonrecord://sign-in';

/** The sign-in screen of the web app at this origin: http://localhost:8081/sign-in when testing on a computer. */
export function webSignInAddress(origin: string): string {
  return `${origin.replace(/\/+$/, '')}/sign-in`;
}

/**
 * The return address for the confirm sign up email, the first one and every resend.
 *   phones   the landing page, CONFIRMED_PAGE
 *   the web  the page's own origin at /sign-in, where the web client finishes by itself
 * webOrigin is null where there is no page to return to (a phone, or the web with no window).
 */
export function confirmReturnAddress(where: { native: boolean; webOrigin: string | null }): string {
  if (!where.native && where.webOrigin) return webSignInAddress(where.webOrigin);
  return CONFIRMED_PAGE;
}
