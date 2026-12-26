/**
 * Server adapter for the plan and ads (server wave 2, stream s12; GYM-42, GYM-74.1, GYM-75, GYM-111, GYM-114,
 * GYM-117, GYM-199). Loaded only by plan-store.ts, behind `process.env.EXPO_PUBLIC_USE_SERVER === '1' ? require('./server') : null`, so with the
 * switch off none of this is in the bundle.
 *
 * - The plan: the account's own entitlements row (plan, billing period, store, renews, ends). The app never
 *   writes it; RevenueCat tells the Rust api, which sets it.
 * - Buying: the store purchase (purchases.ts), then POST /v1/billing/refresh, then the entitlements row again.
 *   The receipt alone never makes the app Pro. A refresh that fails or has not seen the purchase yet answers
 *   'checking' ("We are checking your purchase"), never Pro.
 * - Restore: the store restore, then the same refresh and read.
 * - The video ad: ad_status() says whether to play today's ad and show banners; record_ad_shown() counts today's
 *   ad as shown ('shown', or 'go_pro' when Go Pro was tapped). Both replace the stand-in's adShownOn day.
 *
 * Imports are relative and the Supabase client is loaded on first use, so node unit tests (server.test.ts, run by
 * scripts/check-plan-server.py) can load this file with fakes in place of the real client and fetch.
 */

import { createApi, fetchApi, type ApiError, type ApiParts } from '../server/api';
import { currentUserId } from '../server/auth';
import { API_PATHS, type Entitlement } from '../server/contracts';
import { isServerOn } from '../server/switch';

import type { ProKind } from './plan-store';
import type { BillingStore, Purchases } from './purchases';

/** The plan facts the app shows, from one entitlements row (or Free when there is none). */
export type PlanFacts = {
  plan: 'free' | 'pro';
  period: ProKind | null;
  store: BillingStore | null;
  willRenew: boolean;
  /** Date.getTime() of the next renewal, or 0. */
  renewsAt: number;
  /** Date.getTime() of the day Pro ends (a cancelled plan), or 0. */
  endsAt: number;
  paymentProblem: boolean;
  /** Days left of a cancelled Pro, only in its last 14 days (GYM-199), else null. */
  proEndsInDays: number | null;
};

export type AdStatus = { showVideoAd: boolean; showBanners: boolean; isPro: boolean; today: string };

/** How a buy or restore ended. 'pro' only when the server says so. */
export type BuyResult =
  | { status: 'pro'; facts: PlanFacts }
  | { status: 'cancelled' }
  | { status: 'failed'; reason: string }
  | { status: 'checking'; facts: PlanFacts | null }
  | { status: 'not-set-up' }
  | { status: 'signed-out' };

export type RestoreResult = BuyResult | { status: 'none'; facts: PlanFacts | null };

/** The part of the Supabase client this file uses (a fake in the unit tests). */
export type DbLike = {
  from(table: string): {
    select(columns: string): {
      eq(column: string, value: string): {
        maybeSingle(): PromiseLike<{ data: unknown; error: { message: string } | null }>;
      };
    };
  };
  rpc(name: string, args?: Record<string, unknown>): PromiseLike<{ data: unknown; error: { message: string } | null }>;
};

export type PlanServerParts = {
  db: () => DbLike | null;
  api: <T>(path: string, init?: { method?: 'POST' }) => Promise<T>;
  userId: () => string | null;
  now?: () => Date;
};

const ENTITLEMENT_COLUMNS = 'plan, billing_period, store, will_renew, renews_at, ends_at, payment_problem';
const DAY_MS = 24 * 60 * 60 * 1000;
/** The Pro ends card shows only in the last 14 days of a cancelled Pro (GYM-199). */
const PRO_ENDS_WINDOW_DAYS = 14;

export const FREE_FACTS: PlanFacts = {
  plan: 'free',
  period: null,
  store: null,
  willRenew: false,
  renewsAt: 0,
  endsAt: 0,
  paymentProblem: false,
  proEndsInDays: null,
};

function time(value: string | null | undefined): number {
  if (!value) return 0;
  const at = Date.parse(value);
  return Number.isFinite(at) ? at : 0;
}

function startOfDay(at: Date): number {
  return new Date(at.getFullYear(), at.getMonth(), at.getDate()).getTime();
}

/**
 * One entitlements row (or the api's Entitlement, the same shape) as the facts the app shows.
 * Pro whose end time has passed is Free, as private.is_pro() says, even before the worker turns the row to Free.
 */
export function factsFrom(row: Partial<Entitlement> | null | undefined, now = new Date()): PlanFacts {
  if (!row || row.plan !== 'pro') return { ...FREE_FACTS, store: row?.store ?? null };
  const endsAt = time(row.ends_at);
  if (endsAt && endsAt <= now.getTime()) return { ...FREE_FACTS, store: row.store ?? null };
  const willRenew = Boolean(row.will_renew);
  let proEndsInDays: number | null = null;
  if (!willRenew && endsAt) {
    // Whole days between today and the end day, in the person's own time zone: 0 is "Pro ends today".
    const days = Math.round((startOfDay(new Date(endsAt)) - startOfDay(now)) / DAY_MS);
    if (days >= 0 && days <= PRO_ENDS_WINDOW_DAYS) proEndsInDays = days;
  }
  return {
    plan: 'pro',
    period: row.billing_period ?? null,
    store: row.store ?? null,
    willRenew,
    renewsAt: willRenew ? time(row.renews_at) : 0,
    endsAt,
    paymentProblem: Boolean(row.payment_problem),
    proEndsInDays,
  };
}

export function createPlanServer(parts: PlanServerParts) {
  const now = () => (parts.now ? parts.now() : new Date());

  /** The account's own entitlements row. No row is Free. Throws when the read fails. */
  async function readPlan(): Promise<PlanFacts> {
    const db = parts.db();
    const uid = parts.userId();
    if (!db || !uid) return { ...FREE_FACTS };
    const { data, error } = await db.from('entitlements').select(ENTITLEMENT_COLUMNS).eq('user_id', uid).maybeSingle();
    if (error) throw new Error(error.message);
    return factsFrom(data as Partial<Entitlement> | null, now());
  }

  /** Asks the api to fetch the account from RevenueCat and save it. Throws ApiError on failure. */
  async function refresh(): Promise<PlanFacts> {
    const entitlement = await parts.api<Entitlement>(API_PATHS.billingRefresh, { method: 'POST' });
    return factsFrom(entitlement, now());
  }

  /** After the store said yes: refresh, then the row itself decides. Never Pro on the receipt alone. */
  async function confirm(): Promise<{ facts: PlanFacts | null }> {
    try {
      await refresh();
    } catch {
      // The api is down or slow, or RevenueCat has not seen the purchase yet: the row may still say Pro
      // (the webhook got there first), so read it anyway.
    }
    try {
      return { facts: await readPlan() };
    } catch {
      return { facts: null };
    }
  }

  async function buy(kind: ProKind, store: Purchases): Promise<BuyResult> {
    if (!store.available) return { status: 'not-set-up' };
    const uid = parts.userId();
    if (!uid) return { status: 'signed-out' };
    await store.configure(uid);
    const outcome = await store.purchase(kind);
    // Cancelled or failed in the store: nothing is asked of the server and nothing changes.
    if (outcome.status === 'cancelled') return { status: 'cancelled' };
    if (outcome.status === 'failed') return { status: 'failed', reason: outcome.reason };
    const { facts } = await confirm();
    if (facts?.plan === 'pro') return { status: 'pro', facts };
    return { status: 'checking', facts };
  }

  async function restore(store: Purchases): Promise<RestoreResult> {
    if (!store.available) return { status: 'not-set-up' };
    const uid = parts.userId();
    if (!uid) return { status: 'signed-out' };
    await store.configure(uid);
    const outcome = await store.restore();
    if (outcome.status === 'failed') return { status: 'failed', reason: outcome.reason };
    const { facts } = await confirm();
    if (facts?.plan === 'pro') return { status: 'pro', facts };
    // The store found a purchase the server cannot confirm yet: keep checking. Nothing found: still Free.
    if (outcome.status === 'found') return { status: 'checking', facts };
    return { status: 'none', facts };
  }

  /** Whether to play today's video ad and show banners (GYM-74.1, GYM-111). Throws when the call fails. */
  async function adStatus(): Promise<AdStatus> {
    const db = parts.db();
    if (!db || !parts.userId()) throw new Error('signed out');
    const { data, error } = await db.rpc('ad_status');
    if (error) throw new Error(error.message);
    const row = (Array.isArray(data) ? data[0] : data) as
      | { show_video_ad?: boolean; show_banners?: boolean; is_pro?: boolean; today?: string }
      | undefined;
    if (!row) throw new Error('ad_status gave no row');
    return {
      showVideoAd: Boolean(row.show_video_ad),
      showBanners: Boolean(row.show_banners),
      isPro: Boolean(row.is_pro),
      today: String(row.today ?? ''),
    };
  }

  /** Today's ad counts as shown on every device (GYM-74, GYM-112). Safe to call twice. */
  async function recordAdShown(how: 'shown' | 'go_pro'): Promise<void> {
    const db = parts.db();
    if (!db || !parts.userId()) return;
    const { error } = await db.rpc('record_ad_shown', { how });
    if (error) throw new Error(error.message);
  }

  return { readPlan, refresh, buy, restore, adStatus, recordAdShown };
}

export type PlanServer = ReturnType<typeof createPlanServer>;

/** Builds the api function from fake parts, for the unit tests (they may not import src/server themselves). */
export function apiForTests(parts: ApiParts) {
  return createApi(parts);
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof Error && error.name === 'ApiError';
}

/** True when the server switch is on and set up, checked at run time. */
export function isOn(): boolean {
  return isServerOn();
}

/** The app's adapter: the real Supabase client, fetchApi and the signed-in user id. */
export const planServer: PlanServer = createPlanServer({
  db: () => {
    // Loaded on first use so this file stays loadable in node unit tests.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { getSupabase } = require('../server/client') as typeof import('../server/client');
    return getSupabase() as unknown as DbLike | null;
  },
  api: (path, init) => fetchApi(path, init),
  userId: () => currentUserId(),
});
