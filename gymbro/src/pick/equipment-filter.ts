/**
 * The Equipment filter, shared by the exercise list on Pick exercises and Fresh ideas on Home (GYM-908, #908), so
 * both follow the same choice. "all", or the index of an equipment name in `equipmentNames`. Kept while the person
 * moves between screens; reset on reload, like the rest of the stand-in.
 */

import { useSyncExternalStore } from 'react';

import { equipmentNames } from './library';

let value = 'all';
const listeners = new Set<() => void>();

export function setEquipmentFilter(next: string) {
  if (next === value) return;
  value = next;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useEquipmentFilter(): string {
  return useSyncExternalStore(subscribe, () => value, () => value);
}

/** The Equipment drop-down's choices: All equipment, then Barbell to Bodyweight. */
export const equipmentOptions = [
  { key: 'all', label: 'All equipment' },
  ...equipmentNames.slice(0, 5).map((name, index) => ({ key: String(index), label: name })),
];
