/**
 * Where the person is in the exercise list (Ryan, 2027-01-01, GYM-481): the search, the filters, how many rows show and
 * how far down. It lives outside the page, so every way back to the list shows it as it was left. The search goes only
 * when exercises are added; Finish and Stop start the list over. Kept while the app is open, not saved on the phone.
 * Nothing from the app is imported, so the node unit test can load it.
 */

import { useSyncExternalStore } from 'react';

/** How many rows show at first, and how many more each "Show more" adds. */
export const pageSize = 40;

export type ListPlace = {
  /** What is typed in the search box (GYM-329). */
  find: string;
  /** The day's muscle groups when the search was typed. They come first in the results, and picking must not move the rows. */
  findGroups: string[];
  /** The muscle groups checked in the filter (GYM-347). Until the person changes them (null) they follow today's. */
  ownChecks: string[] | null;
  /** The day's groups unchecked here, so checking one again puts it back. */
  takenOff: string[];
  equipment: string;
  starredOnly: boolean;
  pickedOnly: boolean;
  neverOnly: boolean;
  filtersOpen: boolean;
  /** How many rows show. */
  shown: number;
  /** Goes up when the list goes to its top by itself, so the page follows. */
  toTop: number;
  /** The muscle groups chosen for the day when the list was last left. Null before the first visit. */
  groups: string[] | null;
};

export const startPlace: ListPlace = {
  find: '',
  findGroups: [],
  ownChecks: null,
  takenOff: [],
  equipment: 'all',
  starredOnly: false,
  pickedOnly: false,
  neverOnly: false,
  filtersOpen: false,
  shown: pageSize,
  toTop: 0,
  groups: null,
};

let current = startPlace;
/** How far down the page is, in points. Apart from the rest, so scrolling does not draw the list again. */
let down = 0;
const listeners = new Set<() => void>();

export const getPlace = () => current;
export const getDown = () => down;
export const setDown = (y: number) => {
  down = y;
};

/** Changes the place and takes the page to its top. */
function fromTop(change: Partial<ListPlace>) {
  down = 0;
  setPlace({ ...change, toTop: current.toTop + 1 });
}

export function setPlace(change: Partial<ListPlace>) {
  current = { ...current, ...change };
  listeners.forEach((listener) => listener());
}

/** The exercises were added to a workout: the search has done its work. Without one, the list stays where it is. */
export function searchDone() {
  if (current.find !== '') fromTop({ find: '', shown: pageSize });
}

/** The workout is over, or another one was opened: the next visit starts at the top with nothing set. */
export function startListOver() {
  fromTop(startPlace);
}

/** The groups the person chose, without those that joined the day through a pick (GYM-348). */
export function chosenGroups({ selectedGroups, groupsFromPicks }: { selectedGroups: string[]; groupsFromPicks: string[] }): string[] {
  return selectedGroups.filter((group) => !groupsFromPicks.includes(group));
}

/**
 * Coming to the list. With the same muscle groups as when it was left nothing changes. With others the group filter
 * follows them and the list starts at its top; the search and the other filters stay.
 * None chosen: every exercise is listed (GYM-372), and a pick does not narrow it.
 */
export function enterList(chosen: string[]) {
  const { groups } = current;
  if (groups && groups.length === chosen.length && groups.every((group) => chosen.includes(group))) return;
  fromTop({ ownChecks: chosen.length === 0 ? [] : null, takenOff: [], findGroups: chosen, groups: chosen, shown: pageSize });
}

export function useListPlace(): ListPlace {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getPlace,
    getPlace
  );
}
