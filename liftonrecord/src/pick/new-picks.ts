/**
 * Which picks are new to the workout that is going (GYM-386): those that were not picked `before` the first change.
 * Unchecking a new one takes it out again, and unchecking and rechecking one of the workout's own never makes it new.
 */
export function newPicks(picks: string[], before: string[] | null): string[] {
  return before ? picks.filter((id) => !before.includes(id)) : [];
}
