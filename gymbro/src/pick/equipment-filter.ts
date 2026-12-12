/**
 * The Equipment filter, shared by the exercise list on Pick exercises and Fresh ideas on Home (GYM-908, #908), so
 * both follow the same choice. Several types can be picked at once (GYM-910, #910): the value is the list of picked
 * types, each the index of an equipment name in `equipmentNames` as text; an empty list means all equipment. Kept
 * while the person moves between screens; reset on reload, like the rest of the stand-in.
 */

import { useSyncExternalStore } from 'react';

import { typesIn } from './kit';
import { equipmentNames } from './library';

let value: readonly string[] = [];
const listeners = new Set<() => void>();

export function setEquipmentFilter(next: readonly string[]) {
  if (next.length === value.length && next.every((key, index) => key === value[index])) return;
  value = [...next];
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useEquipmentFilter(): readonly string[] {
  return useSyncExternalStore(subscribe, () => value, () => value);
}

/**
 * The Equipment drop-down's choices for a list of exercises: only the types that list holds, plus any already
 * picked (so a pick made on the other screen can be unticked here), in the order of `equipmentNames`.
 */
export function equipmentOptionsFor(types: readonly number[], picked: readonly string[]): { key: string; label: string }[] {
  const pickedTypes = picked.map(Number).filter((index) => Number.isInteger(index) && index >= 0 && index < equipmentNames.length);
  return typesIn([...types, ...pickedTypes], equipmentNames).map((index) => ({ key: String(index), label: equipmentNames[index] }));
}
