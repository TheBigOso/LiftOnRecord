/**
 * The time range (GYM-65, GYM-68, GYM-65.5): the shared eleven-stop slider from src/stats/range-slider.tsx, the same
 * one as on the Stats page and the Exercise page. Slide it, tap a stop, or use the arrow keys. It opens on 90 days.
 * The test ids stay the Leaderboard's own: range-slider, range-label and range-<stop>.
 */

import { RangeSlider, rangeIds } from '@/stats/range-slider';

import { ranges } from './data';

export function TimeRange({ value, onChange }: { value: number; onChange: (index: number) => void }) {
  return <RangeSlider value={value} onChange={onChange} rangeWord={`Last ${ranges[value].label}`} valueText={ranges[value].label} ids={rangeIds} heading="" />;
}
