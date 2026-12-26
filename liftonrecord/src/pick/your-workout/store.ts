/**
 * What only the Your workout step needs to remember (GYM-90): which exercise card is open, which set editor
 * is open, whether the Standard sets and reps panel is open, and the sets taken off with minus so they come
 * back with their numbers. The numbers themselves live in src/state/today-workout.ts. Reset on reload.
 */

import { useSyncExternalStore } from 'react';

import type { PlannedSet } from '@/state/today-workout';

export type YourWorkoutView = {
  /** The open card, by exercise id. Undefined means "the first card" (it starts open); null means every card is closed. */
  openCard: string | null | undefined;
  /** The open set editor: exercise id and row index. Only one is open at a time. */
  openSet: { id: string; index: number } | null;
  panelOpen: boolean;
  /** Rows removed with minus, newest last, by exercise id. */
  stash: Record<string, PlannedSet[]>;
};

let current: YourWorkoutView = { openCard: undefined, openSet: null, panelOpen: false, stash: {} };
const listeners = new Set<() => void>();

export function setView(change: Partial<YourWorkoutView>) {
  current = { ...current, ...change };
  listeners.forEach((listener) => listener());
}

export function getView(): YourWorkoutView {
  return current;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useView(): YourWorkoutView {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => current
  );
}
