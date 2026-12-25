/**
 * The words and prices on screens 2 Free plan ad and 2a Go Pro, written once.
 * Prices and the Pro list are settled (GYM-94, Ryan 2026-12-04). Lines marked PLACEHOLDER are
 * wording the wire diagram does not give word for word; they are listed in docs/changes/GYM-75-plan.md.
 */

import { PRO_FREE_FOR_NOW } from './everyone-pro';
import type { ProKind } from './plan-store';

/** Seconds the stand-in ad counts down (GYM-82). */
export const adSeconds = 12;

export const adCopy = {
  tag: 'Ad',
  box: 'This would be an ad',
  // PLACEHOLDER: the box's second line.
  boxNote: 'A short video ad plays here once an ad service is connected.',
  goPro: 'Go Pro, no ads',
  whyTitle: 'Why am I seeing this?',
  // PLACEHOLDER: the wire diagram gives what it says, not the exact words.
  why: 'On the Free plan, one short video plays after you sign in, once a day. It never plays during a workout. Go Pro removes it.',
} as const;

/** "Home opens in 0:12" (GYM-98). */
export function homeOpensIn(seconds: number): string {
  return `Home opens in 0:${String(seconds).padStart(2, '0')}`;
}

export const freeCard = {
  name: 'Free',
  price: '$0, with ads',
  // From the wire diagram (GYM-94, GYM-42). PLACEHOLDER wording of each line.
  includes: [
    'Every muscle group and exercise, with 3D animations',
    'Build and save your own workouts',
    'Sets and reps for every exercise',
    'Log your sets',
    'Banner ads and one short video a day',
  ],
  stay: 'Stay on Free',
} as const;

export const proCard = {
  name: 'Pro',
  price: 'No ads',
  // The six Pro features (GYM-94).
  includes: [
    'Stats',
    'Leaderboards',
    'Progress photo comparison',
    'Upload a profile picture',
    'Pick your own username number',
    'The AI coach',
  ],
  buy: 'Go Pro with this plan',
  // Billing is not connected (GYM-42, GYM-75.2): the button is a stand-in and never asks for card details.
  standIn: 'Stand-in: payments are not connected yet. No card details are asked for and nothing is charged.',
  notConnected: 'Purchases are not connected yet. Nothing was charged and your account is still on Free.',
  failed: 'The purchase was cancelled or did not go through. Nothing was charged and your account is still on Free.',
  // Server builds (server wave 2): no purchase module is installed yet (react-native-purchases waits for Ryan).
  notSetUp: 'Purchases are not set up in this build. Nothing was charged and your account is still on Free.',
  buying: 'Checking with the store',
  // The store took the payment but the server has not confirmed it yet (never Pro on the receipt alone).
  checking: 'We are checking your purchase. Pro turns on here as soon as the store confirms it.',
  signedOut: 'Sign in first, then go Pro.',
  restore: 'Restore purchases',
  restoring: 'Looking for a purchase',
  // PLACEHOLDER: wording of both restore messages (GYM-114).
  restoreNone: 'No purchase was found. Your account is still on Free.',
  // The same answer for a Pro that nobody paid for: saying "still on Free" there would not be true (GYM-278.3).
  restoreNoneFreeForNow: 'No purchase was found. You are on Pro, free for now.',
  cancelAnytime: 'Cancel anytime. Paid through the App Store, Google Play or the web.',
} as const;

export type PlanOption = { kind: ProKind; name: string; price: string; billed: string; badge?: string };

/** Monthly first: the page opens with Monthly chosen (Ryan, 2026-12-05). */
export const planOptions: PlanOption[] = [
  { kind: 'monthly', name: 'Monthly', price: '$10 a month', billed: 'Billed every month' },
  { kind: 'yearly', name: 'Yearly', price: '$100 a year', billed: 'Billed once a year', badge: '2 months free' },
];

export const lockedSample = {
  // The sample locked card (GYM-94, GYM-145). PLACEHOLDER wording of the body.
  title: 'Unlock with Pro to see the Leaderboard',
  body: 'See where you rank against friends and the world, by total weight moved and strength for your body weight.',
  goPro: 'Go Pro',
  label: 'What a locked screen looks like on Free',
} as const;

export const proView = {
  title: 'You are on Pro',
  // While everyone gets Pro for now (Ryan, 2026-12-12, GYM-278.3): no price, no renewal date, no store.
  freeForNow: PRO_FREE_FOR_NOW,
  // PLACEHOLDER: GYM-116 gives the content, not the words.
  planLine: (kind: ProKind) => `Plan: ${kind === 'yearly' ? 'Yearly, $100 a year' : 'Monthly, $10 a month'}`,
  renews: (date: string) => `Renews on ${date}`,
  switchTo: (kind: ProKind) => (kind === 'yearly' ? 'Switch to Monthly' : 'Switch to Yearly'),
  switchNote: 'This will open the App Store, Google Play or web billing, where the change is made. Billing is not connected yet.',
} as const;

/** "Pro ends on 14 January. 9 days left." or "Pro ends today" (GYM-117). */
export function proEndsText(daysLeft: number, from = new Date()): string {
  if (daysLeft <= 0) return 'Pro ends today';
  const end = new Date(from.getFullYear(), from.getMonth(), from.getDate() + daysLeft);
  return `Pro ends on ${dayMonth(end)}. ${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} left.`;
}

const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function dayMonth(date: Date): string {
  return `${date.getDate()} ${months[date.getMonth()]}`;
}

export function dayMonthYear(date: Date): string {
  return `${dayMonth(date)} ${date.getFullYear()}`;
}
