/**
 * The person's own weight class on the Leaderboard and the Weight class sheet (GYM-68, GYM-71, GYM-225). No imports,
 * so the node unit test (my-class.test.ts) runs it as is.
 */

const KG_TO_LB = 2.20462;

/** The class a body weight falls in: 181 to 190 lb is the 190 lb class. */
export function classFor(bodyWeight: number): number {
  return Math.min(500, Math.max(100, Math.ceil(bodyWeight / 10) * 10));
}

/**
 * Switch off: the class of the stand-in body weight (lb), as before. Switch on: the class of the newest weigh-in
 * (`latest`, from body_weight_logs), 'log-weight' when none is logged (null), and null while it is still read
 * (undefined), so no class is marked as yours by mistake.
 */
export function myClassFrom(
  serverOn: boolean,
  standInLb: number,
  latest: { weight: number; unit: 'lb' | 'kg' } | null | undefined
): number | 'log-weight' | null {
  if (!serverOn) return classFor(standInLb);
  if (latest === undefined) return null;
  if (latest === null || !(latest.weight > 0)) return 'log-weight';
  const lb = latest.unit === 'kg' ? Math.round(latest.weight * KG_TO_LB * 10) / 10 : latest.weight;
  return classFor(lb);
}
