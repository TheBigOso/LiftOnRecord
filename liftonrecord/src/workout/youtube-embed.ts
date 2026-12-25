/**
 * The rules of the in-page YouTube player on phones (GYM-56.6). Plain functions with no phone code in them, so
 * the unit test can run them: the small page the web view shows (YouTube's embedded player and nothing else),
 * the address the app gives YouTube as its own, and the decision for every address the page tries to go to.
 *
 * The rule in one line: only YouTube's player may load inside the box; a tap on a YouTube link opens YouTube
 * outside the app; everything else is stopped.
 */

import { isVideoId } from './youtube';

/** Expo Go's own app id. Used until the app has its store ids (app.json has none yet). */
export const expoGoAppId = 'host.exp.exponent';

/**
 * The address the web view page is loaded under. YouTube's embedded player refuses to play ("error 153") when
 * it is not told which app is showing it; YouTube asks for https:// plus the app's id in lower case.
 */
export function embedOrigin(appId?: string | null): string {
  const id = (appId ?? '').trim().toLowerCase().replace(/_/g, '-');
  return `https://${/^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$/.test(id) ? id : expoGoAppId}`;
}

/**
 * YouTube's embedded player for the phone web view: the privacy-enhanced address (no cookies until play), plays
 * inside the box and not full screen, and does not start by itself (no autoplay; the user taps play).
 */
export function inPageEmbedUrl(id: string, origin: string): string {
  if (!isVideoId(id)) throw new Error('Not a YouTube video id');
  return `https://www.youtube-nocookie.com/embed/${id}?playsinline=1&rel=0&origin=${encodeURIComponent(origin)}`;
}

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

/**
 * The whole page the web view shows: one frame with YouTube's player. The page's own rules (Content Security
 * Policy) allow nothing but that frame: no scripts of ours, no pictures, no other sites.
 */
export function embedPageHtml(id: string, title: string, origin: string): string {
  const src = inPageEmbedUrl(id, origin);
  return [
    '<!doctype html><html lang="en"><head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">',
    `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; frame-src https://www.youtube-nocookie.com; style-src 'unsafe-inline'">`,
    '<meta name="referrer" content="strict-origin-when-cross-origin">',
    '<style>html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#0A0A0A}',
    'iframe{position:absolute;top:0;left:0;width:100%;height:100%;border:0}</style></head><body>',
    `<iframe src="${escapeHtml(src)}" title="${escapeHtml(title)}"`,
    ' allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen',
    ' referrerpolicy="strict-origin-when-cross-origin"></iframe>',
    '</body></html>',
  ].join('');
}

const playerHosts = ['youtube-nocookie.com', 'youtube.com'];
const outsideHosts = [...playerHosts, 'youtu.be'];

/** The host of a plain https address, or '' for anything else (other schemes, a user name in it, odd ports). */
export function httpsHost(url: string): string {
  const match = /^https:\/\/([a-z0-9.-]+)(?::443)?(?:[/?#]|$)/i.exec(url);
  return match ? match[1].toLowerCase() : '';
}

function hostIn(host: string, list: readonly string[]): boolean {
  return host !== '' && list.some((d) => host === d || host.endsWith(`.${d}`));
}

/** True for an https address on YouTube that may be handed to the phone to open outside the app. */
export function isYouTubeLink(url: string): boolean {
  return hostIn(httpsHost(url), outsideHosts);
}

export type NavigationDecision = 'load' | 'outside' | 'block';

/**
 * What to do with an address the page wants to go to.
 * - `load`: let it load inside the box. Only the page itself, and YouTube's player frames.
 * - `outside`: do not load it in the box; open it in YouTube or the browser (a tap on a YouTube link).
 * - `block`: do nothing at all.
 * `topFrame` is false only when the phone says the address is for a frame inside the page (iPhone tells us;
 * Android only asks about the whole page, so there it counts as the whole page).
 */
export function decideNavigation(url: string, origin: string, topFrame: boolean): NavigationDecision {
  if (topFrame) {
    if (url === origin || url === `${origin}/`) return 'load';
    return isYouTubeLink(url) ? 'outside' : 'block';
  }
  if (url === 'about:blank' || url === 'about:srcdoc') return 'load';
  return hostIn(httpsHost(url), playerHosts) ? 'load' : 'block';
}

/** A new window the page asks for (YouTube's logo and title links do this): YouTube opens outside, the rest is dropped. */
export function decideNewWindow(url: string): Exclude<NavigationDecision, 'load'> {
  return isYouTubeLink(url) ? 'outside' : 'block';
}

export const videoLoadingMessage = 'Loading the video...';
export const videoErrorMessage = 'The video could not load. Try again, or open it in YouTube.';
/** How long the box may stay on "Loading" before it says the video could not load. */
export const videoLoadTimeoutMs = 20000;
