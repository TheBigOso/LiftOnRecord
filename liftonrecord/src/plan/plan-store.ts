/**
 * Stand-in for the plan and ad facts the server keeps (GYM-74.1, GYM-75.1, GYM-117), for screens 2 and 2a.
 * Whether the account is Free or Pro stays in the shared session (`session.plan`); this store holds the rest:
 * the day today's video ad was shown, and which Pro plan the account has and when it renews.
 * Reset on reload, like the rest of the stand-in.
 * On the web, a test can set the starting values in the address:
 * ?adShown=1 (today's ad already shown), ?adFails=1 (the ad cannot load), ?proPlan=yearly.
 *
 * Server build (server wave 2, s12): with the switch on, ./server replaces the stand-in facts. The plan comes from
 * the account's entitlements row (refreshPlanFacts), today's ad from ad_status() and record_ad_shown(), and buying
 * and restoring go through purchases.ts and the api (buyPro, restorePro). With the switch off `live` is null,
 * the server code is not in the bundle, and everything below works as before.
 */

import { planFor } from './everyone-pro';
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

import { setSession } from '@/state/session';

import { purchases } from './purchases';
import type { AdStatus, BuyResult, PlanFacts, RestoreResult } from './server';

// The test must be on process.env itself, not on the imported `serverBuild`: Metro collects require() calls before
// the minifier runs, and only a literal condition (inlined by build-tools/inline-test-flag.js) is folded away in
// time to keep ./server and supabase-js out of a switch-off bundle (check-sync.py step 4).
const live: typeof import('./server') | null =
  process.env.EXPO_PUBLIC_USE_SERVER === '1'
    ? // eslint-disable-next-line @typescript-eslint/no-require-imports
      require('./server')
    : null;

export type ProKind = 'monthly' | 'yearly';

export type PlanState = {
  /** The day (see `dayKey`) the video ad was last shown, or counted as shown. Empty means never. */
  adShownOn: string;
  /** Stand-in for "no ad is available or there is no connection" (GYM-98). */
  adFails: boolean;
  /** Which Pro plan the account is on. Only read while `session.plan` is 'pro'. */
  proKind: ProKind;
  /** When the Pro plan renews, as a Date.getTime() number. 0 means "work it out from today". */
  renewsAt: number;
  /** Server build only: banners are off today (ad_status said so). The stand-in never sets it. */
  bannersOff: boolean;
  /** Server build only: the store that bills the plan, for Keep Pro and Switch plan. Null when not known. */
  store: PlanFacts['store'];
};

/** The day in the person's own time zone, so the ad comes back at their midnight (GYM-74). */
export function dayKey(at = new Date()): string {
  return `${at.getFullYear()}-${at.getMonth() + 1}-${at.getDate()}`;
}

function startingState(): PlanState {
  const state: PlanState = { adShownOn: '', adFails: false, proKind: 'monthly', renewsAt: 0, bannersOff: false, store: null };
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    const query = new URLSearchParams(window.location.search);
    if (query.get('adShown') === '1') state.adShownOn = dayKey();
    if (query.get('adFails') === '1') state.adFails = true;
    if (query.get('proPlan') === 'yearly') state.proKind = 'yearly';
  }
  return state;
}

let current: PlanState = startingState();
const listeners = new Set<() => void>();

export function setPlanState(change: Partial<PlanState>) {
  current = { ...current, ...change };
  listeners.forEach((listener) => listener());
}

export function getPlanState(): PlanState {
  return current;
}

/** Today's ad counts as shown: at 0, on Skip (test only), and on the tap on Go Pro, no ads (GYM-112). */
export function markAdShown(how: 'shown' | 'go_pro' = 'shown') {
  setPlanState({ adShownOn: dayKey() });
  // Server build: written on the server too, so no other device plays today's ad. A failure is not shown:
  // this device already counts it, and the worst case is one more ad elsewhere.
  if (liveOn()) live!.planServer.recordAdShown(how).catch(() => {});
}

export function adShownToday(state: PlanState = current): boolean {
  return state.adShownOn === dayKey();
}

/** The renewal date: the stored one, or one billing period from today for the stand-in. */
export function renewalDate(state: PlanState = current, from = new Date()): Date {
  if (state.renewsAt > 0) return new Date(state.renewsAt);
  const years = state.proKind === 'yearly' ? 1 : 0;
  const months = state.proKind === 'yearly' ? 0 : 1;
  const year = from.getFullYear() + years;
  const month = from.getMonth() + months;
  // A day the target month does not have becomes its last day: 31 January renews on 28 or 29 February,
  // and 29 February renews a year later on 28 February.
  const lastDay = new Date(year, month + 1, 0).getDate();
  return new Date(year, month, Math.min(from.getDate(), lastDay));
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function usePlanState(): PlanState {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => current
  );
}

// ---- server build -------------------------------------------------------------------------------------------

/** True when the server code is in this build and the switch is on and set up. */
export function liveOn(): boolean {
  return live !== null && live.isOn();
}

/** True when this build can take a real store purchase (a purchase module is installed and the server is on). */
export function canBuyForReal(): boolean {
  return liveOn() && purchases.available;
}

/** Puts the server's plan facts into the session and this store, for every screen that reads them. */
function applyFacts(facts: PlanFacts) {
  const period = facts.period ?? current.proKind;
  setPlanState({ proKind: period, renewsAt: facts.renewsAt, store: facts.store });
  setSession({ plan: planFor(facts.plan), proPeriod: period, paidPro: facts.plan === 'pro', proEndsInDays: facts.proEndsInDays });
}

let lastRead = 0;
let reading: Promise<void> | null = null;
/** At most one read of the entitlements row every 30 seconds, unless forced. */
const READ_GAP_MS = 30_000;

/**
 * Server build: reads the account's own entitlements row and shows it (the Pro ends card, GYM-199; the Go Pro
 * page, GYM-116). Does nothing with the switch off. A failed read keeps what is shown.
 */
export function refreshPlanFacts(force = false): Promise<void> {
  if (!liveOn()) return Promise.resolve();
  if (reading) return reading;
  if (!force && Date.now() - lastRead < READ_GAP_MS) return Promise.resolve();
  reading = live!.planServer
    .readPlan()
    .then((facts) => {
      lastRead = Date.now();
      applyFacts(facts);
    })
    .catch(() => {})
    .finally(() => {
      reading = null;
    });
  return reading;
}

/**
 * Server build: asks ad_status() whether to play today's video ad, and keeps whether banners show.
 * Answers false (skip the ad, GYM-98) when the call fails. Null with the switch off: use the stand-in rules.
 */
export async function serverVideoAdToday(): Promise<boolean | null> {
  if (!liveOn()) return null;
  try {
    const status = await askAdStatus();
    if (!status.showVideoAd && !status.isPro) setPlanState({ adShownOn: dayKey() });
    return status.showVideoAd;
  } catch {
    return false;
  }
}

let lastAdAsk = 0;
/** Banners re-ask at most every 5 minutes; the ad screen always asks. */
const AD_ASK_GAP_MS = 5 * 60_000;

async function askAdStatus(): Promise<AdStatus> {
  const status = await live!.planServer.adStatus();
  lastAdAsk = Date.now();
  setPlanState({ bannersOff: !status.showBanners });
  return status;
}

/** Server build: whether banners show today (Home, Pick and Workout banners). Does nothing with the switch off. */
export function refreshBannerRule(): void {
  if (!liveOn() || Date.now() - lastAdAsk < AD_ASK_GAP_MS) return;
  lastAdAsk = Date.now();
  askAdStatus().catch(() => {});
}

/** Server build: a real purchase, confirmed by the server. Shows Pro only when the server says Pro. */
export async function buyPro(kind: ProKind): Promise<BuyResult> {
  if (!liveOn()) return { status: 'not-set-up' };
  const result = await live!.planServer.buy(kind, purchases);
  if ((result.status === 'pro' || result.status === 'checking') && result.facts) applyFacts(result.facts);
  return result;
}

/** Server build: restore, then the same server check. */
export async function restorePro(): Promise<RestoreResult> {
  if (!liveOn()) return { status: 'not-set-up' };
  const result = await live!.planServer.restore(purchases);
  if ('facts' in result && result.facts) applyFacts(result.facts);
  return result;
}
