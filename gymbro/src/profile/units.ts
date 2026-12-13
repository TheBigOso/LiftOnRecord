/**
 * Height, weight and date helpers for Profile (GYM-165, GYM-166, GYM-202).
 * Values are kept exactly as typed with their unit, and converted only to show them,
 * so switching units and back never drifts (100 lb shows 100 lb again).
 */

import { normalizeDecimal } from '../numbers/trusted';

export type Units = 'lb' | 'kg';

/** A height as typed: whole inches with one decimal (ft mode) or centimetres (cm mode). */
export type Height = { unit: 'in'; value: number } | { unit: 'cm'; value: number };
/** A weight as typed, with its unit. */
export type Weight = { unit: Units; value: number };

const CM_PER_IN = 2.54;
const KG_PER_LB = 0.45359237;

/** Allowed heights (GYM-166): 3 ft 0 to 8 ft 11, 91 to 272 cm. */
export const heightRange = { minIn: 36, maxIn: 107, minCm: 91, maxCm: 272 } as const;
/** Usual body weights (Ryan, 2026-12-07): any positive weight is saved; outside this range a gentle warning shows. */
export const weightRange = { minLb: 50, maxLb: 1000, minKg: 23, maxKg: 454 } as const;

export function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

/** "11.5" or "11", never "11.0". */
export function num(n: number): string {
  return String(round1(n));
}

export function heightMessage(units: Units): string {
  return units === 'lb'
    ? 'Height was not saved. Enter a height between 3 ft 0 and 8 ft 11.'
    : 'Height was not saved. Enter a height between 91 and 272 cm.';
}

/** The height shown in the picked units, such as "5 ft 11.5" or "180.5". */
export function heightText(height: Height | null, units: Units): string {
  if (!height) return '';
  if (units === 'kg') {
    return num(height.unit === 'cm' ? height.value : height.value * CM_PER_IN);
  }
  const inches = round1(height.unit === 'in' ? height.value : height.value / CM_PER_IN);
  const feet = Math.floor(inches / 12);
  return `${feet} ft ${num(inches - feet * 12)}`;
}

/**
 * Reads a typed height in the picked units. Returns null for anything empty, unreadable or out of range.
 * ft mode takes "5 ft 11.5", "5 11.5", "5'11.5", "5' 11\"" or "6 ft". cm mode takes "180" or "180.5".
 */
export function parseHeight(text: string, units: Units): Height | null {
  const clean = text.trim().toLowerCase();
  if (!clean) return null;
  if (units === 'kg') {
    const match = /^(\d{2,3}(?:\.\d)?)\s*(?:cm)?$/.exec(clean);
    if (!match) return null;
    const cm = Number(match[1]);
    if (cm < heightRange.minCm || cm > heightRange.maxCm) return null;
    return { unit: 'cm', value: cm };
  }
  const match = /^(\d)\s*(?:ft|feet|')?\s*(?:(\d{1,2}(?:\.\d)?)\s*(?:in|inches|"|'')?)?$/.exec(clean);
  if (!match) return null;
  const feet = Number(match[1]);
  const inches = match[2] === undefined ? 0 : Number(match[2]);
  if (inches >= 12) return null;
  const total = round1(feet * 12 + inches);
  if (total < heightRange.minIn || total > heightRange.maxIn) return null;
  return { unit: 'in', value: total };
}

export function sameHeight(a: Height | null, b: Height | null): boolean {
  return a?.unit === b?.unit && a?.value === b?.value;
}

/** A weight in the picked units, with one decimal digit when converted (GYM-202). */
export function weightValue(weight: Weight, units: Units): number {
  if (weight.unit === units) return weight.value;
  return round1(units === 'kg' ? weight.value * KG_PER_LB : weight.value / KG_PER_LB);
}

export function weightText(weight: Weight, units: Units): string {
  return `${num(weightValue(weight, units))} ${units}`;
}

/**
 * Reads a typed body weight: digits with at most one decimal, above 0. There is no upper limit (Ryan, 2026-12-07).
 * A decimal comma counts as the point: "62,5" is 62.5 (GYM-917).
 */
export function parseWeight(text: string, units: Units): Weight | null {
  const clean = normalizeDecimal(text);
  if (!/^\d+(?:\.\d)?$/.test(clean)) return null;
  const value = Number(clean);
  if (!(value > 0)) return null;
  return { unit: units, value };
}

/** True for a weight outside the usual range, which still saves with a warning. */
export function weightUnusual(weight: Weight): boolean {
  const [min, max] = weight.unit === 'lb' ? [weightRange.minLb, weightRange.maxLb] : [weightRange.minKg, weightRange.maxKg];
  return weight.value < min || weight.value > max;
}

export const weightMessage = 'Weight was not logged. Enter a body weight above 0, with at most one decimal digit.';
export const unusualWeightMessage = 'That looks unusual. Check the number.';

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** A day as a number of days since 1970 in the phone's own time zone, so "today" is the person's today. */
export function dayNumber(date = new Date()): number {
  return Math.round(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
}

/** "7 Dec 2026" for a day number. */
export function dayText(day: number): string {
  const date = new Date(day * 86400000);
  return `${date.getUTCDate()} ${months[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

export function today(): number {
  return dayNumber();
}
