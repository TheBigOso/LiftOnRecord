/**
 * Everyone gets Pro for now (Ryan, 2026-12-11, GYM-94; GYM-278 #968 Leaderboard, GYM-279 #969 Stats).
 *
 * The Free plan is kept, not deleted (#936): its limits, locked cards, ads and Go Pro screen all stay in the code.
 * While this switch is on, every signed-in account reads as Pro, so no screen shows Go Pro or a locked card.
 * Turning it off brings Free back with no other change. Test builds can still show Free with ?plan=free.
 */
export const PRO_FOR_EVERYONE = true;

/** The plan the app treats an account as having: Pro while the switch is on, else the account's own plan. */
export function planFor(accountPlan: 'free' | 'pro'): 'free' | 'pro' {
  return PRO_FOR_EVERYONE ? 'pro' : accountPlan;
}

/** What every plan label reads while Pro costs nothing (Ryan, 2026-12-12: "Change it to something like 'Pro, free for now'"). */
export const PRO_FREE_FOR_NOW = 'Pro, free for now';

/**
 * True when this account has Pro only because the switch is on: it did not buy Pro, so there is no price,
 * no renewal date and no store subscription to manage. The Menu, Profile and Go Pro then read "Pro, free for now".
 * An account that did buy Pro keeps the paid wording (its plan, renewal date and Manage subscription), and with
 * the switch off this is never true, so the paid wording is back for everyone when Free comes back (#936).
 */
export function proIsFreeForNow(account: { plan: 'free' | 'pro'; paidPro: boolean }, switchOn: boolean = PRO_FOR_EVERYONE): boolean {
  return switchOn && account.plan === 'pro' && !account.paidPro;
}
