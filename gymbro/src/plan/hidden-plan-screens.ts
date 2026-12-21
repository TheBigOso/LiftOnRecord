/**
 * The Go Pro and Free plan ad screens, and the Menu's plan line, while everyone is Pro (Ryan, 2026-12-12, GYM-289.1).
 *
 * While PRO_FOR_EVERYONE is on, the addresses /go-pro and /ad send the person to Home. Nothing is deleted:
 * the screens stay in the code, and they open again when the switch is off, or in a test build that
 * shows the hidden Free plan (?plan=free, or the Developer panel's test switch), or that picks a plan in
 * the address on purpose (?plan=pro, ?proEnds=) to look at the paid plan's own screens. An account that really
 * bought Pro (its entitlements row says so, or the Developer panel's bought-Pro switch) keeps them too.
 */

import { PRO_FOR_EVERYONE } from './everyone-pro';

export function paidPlanScreensGoHome(session: { plan: 'free' | 'pro'; planPickedInTest: boolean; paidPro: boolean }): boolean {
  // An account whose own entitlements row says it paid still reaches its own plan's screens, so it can see what it
  // is paying for, restore a purchase made on another device and cancel in the store. Hiding those screens from a
  // real buyer would leave them with no way to restore or cancel (the defect this batch fixes).
  if (session.paidPro) return false;
  return PRO_FOR_EVERYONE && session.plan === 'pro' && !session.planPickedInTest;
}

/**
 * What the Menu's plan line reads while everyone is Pro (Ryan, 2026-12-12, GYM-289.1, part b: "Everything free while we test").
 * With the switch off, or in a test that shows the hidden Free plan or picks a plan on purpose, the old plan line returns unchanged.
 */
export const everythingFreeLine = 'Everything free while we test';
