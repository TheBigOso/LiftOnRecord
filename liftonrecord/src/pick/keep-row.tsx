/**
 * Keeps the exercise at the top of the list in sight when the list changes size (GYM-494): other sizes make the rows
 * taller or lower, so the same distance down would show other exercises. Pick exercises notes the top row as the list
 * comes to rest, and after a change of size goes back to that row.
 */

import { useCallback, type ComponentRef, type ReactNode } from 'react';
import { View } from 'react-native';

import type { ListSize } from './list-size';

type Box = ComponentRef<typeof View>;

const rows = new Map<string, Box>();

/** `part` is how much of the row was already scrolled out of sight, from 0 to 1. Null at the top of the page. */
let top: { id: string; part: number; size: ListSize } | null = null;

/** Around a row, or a line of tiles: says where its exercises are. */
export function RowSpot({ ids, children }: { ids: string; children: ReactNode }) {
  const ref = useCallback(
    (box: Box | null) => {
      if (!box) return;
      const all = ids.split(' ');
      all.forEach((id) => rows.set(id, box));
      return () => all.forEach((id) => rows.get(id) === box && rows.delete(id));
    },
    [ids]
  );
  return (
    <View ref={ref} collapsable={false}>
      {children}
    </View>
  );
}

/** Notes the first exercise in sight. `view` is the part of the page that scrolls. */
export function noteTopRow(view: Box | null, size: ListSize) {
  const edge = view?.getBoundingClientRect();
  if (!edge || edge.height === 0) return;
  let first: { id: string; y: number; height: number } | null = null;
  let above = false;
  for (const [id, box] of rows) {
    const { y, height } = box.getBoundingClientRect();
    if (height === 0) continue;
    if (y < edge.y) above = true;
    if (y + height > edge.y + 1 && (!first || y < first.y)) first = { id, y, height };
  }
  top = first && above ? { id: first.id, part: Math.max(0, (edge.y - first.y) / first.height), size } : null;
}

/** How far down the noted row is now, from the top of `content`, when the size changed since. Null: nothing to do. */
export function topRowMoved(content: Box | null, size: ListSize): number | null {
  if (!top || top.size === size || !content) return null;
  const box = rows.get(top.id)?.getBoundingClientRect();
  if (!box || box.height === 0) return null;
  top = { ...top, size };
  return box.y - content.getBoundingClientRect().y + top.part * box.height;
}
