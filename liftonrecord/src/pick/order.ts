import { topRank } from '@/exercises/top50';
import { nextRank } from '@/exercises/top250';

/** Top 50 exercises sort by their rank, then the next 200 of the top 250 (GYM-240) by theirs; every other exercise after them. */
export function order(id: string): number {
  const rank = topRank(id);
  if (rank >= 0) return rank;
  const next = nextRank(id);
  return next < 0 ? Number.MAX_SAFE_INTEGER : 50 + next;
}
