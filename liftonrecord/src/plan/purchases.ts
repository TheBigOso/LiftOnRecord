/**
 * The store purchase layer for Go Pro (GYM-42, GYM-75, GYM-114), behind one small interface so the screen and
 * plan/server.ts never talk to a store library directly.
 *
 * Today no purchase module is installed: react-native-purchases (RevenueCat) waits for Ryan's approval, and the
 * public RevenueCat ids are not in the app yet. So `purchases` is the RevenueCat stub below with
 * `available: false`, and Go Pro keeps its stand-in flow in test builds and says "Purchases are not set up in this
 * build" everywhere else.
 *
 * Filling the stub once the package is approved (the only file that changes):
 *   1. configure(appUserId): Purchases.configure({ apiKey: <public platform key>, appUserID: appUserId }), where
 *      appUserId is the Supabase user id (server wave 2 plan, part 6).
 *   2. purchase(kind): find the package for 'monthly' or 'yearly' in Purchases.getOfferings(), call
 *      Purchases.purchasePackage(); a userCancelled error is { status: 'cancelled' }, any other error 'failed'.
 *   3. restore(): Purchases.restorePurchases(); 'found' when any entitlement is active, else 'none'.
 *   4. set available to true.
 * The receipt is never trusted on its own: after a purchase or a restore, plan/server.ts asks the api
 * (POST /v1/billing/refresh) and reads the account's own entitlements row before the app shows Pro.
 */

import type { ProKind } from './plan-store';

/** What the store said about a purchase. Only 'purchased' leads on to the server check. */
export type PurchaseOutcome = { status: 'purchased' } | { status: 'cancelled' } | { status: 'failed'; reason: string };

/** What the store said about a restore. */
export type RestoreOutcome = { status: 'found' } | { status: 'none' } | { status: 'failed'; reason: string };

/** Which store billed the account, as the entitlements row names it. */
export type BillingStore = 'app_store' | 'play_store' | 'web';

export interface Purchases {
  /** False while no purchase module is installed: the screen must not call purchase or restore then. */
  readonly available: boolean;
  /** Ties purchases to the signed-in account (RevenueCat app_user_id = Supabase user id). */
  configure(appUserId: string): Promise<void>;
  purchase(kind: ProKind): Promise<PurchaseOutcome>;
  restore(): Promise<RestoreOutcome>;
}

const notSetUp = 'no purchase module in this build';

/** The RevenueCat implementation. A stub until react-native-purchases is approved (see the steps above). */
export const revenueCatPurchases: Purchases = {
  available: false,
  async configure() {},
  async purchase() {
    return { status: 'failed', reason: notSetUp };
  },
  async restore() {
    return { status: 'failed', reason: notSetUp };
  },
};

/** The purchase layer the app uses. */
export const purchases: Purchases = revenueCatPurchases;

/**
 * Where a person manages or turns renewal back on (Keep Pro, GYM-199; Switch plan, GYM-116): the store that
 * billed them. Null for web billing, which has no page yet, and when the store is not known.
 */
export function manageSubscriptionUrl(store: BillingStore | null): string | null {
  if (store === 'app_store') return 'https://apps.apple.com/account/subscriptions';
  if (store === 'play_store') return 'https://play.google.com/store/account/subscriptions';
  return null;
}
