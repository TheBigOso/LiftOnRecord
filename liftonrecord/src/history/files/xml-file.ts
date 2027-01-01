/** Workout history as XML (GYM-429, GYM-430). */

import { FileTrouble, newerFile } from './json-file';
import { layoutVersion, type FileWorkout, type OutWorkout } from './layout';
import { childrenOf, escapeXml, parseXml, type XmlNode } from './xml';

/** The attributes that hold something, in order. */
function attributes(values: Record<string, string | number | undefined>): string {
  return Object.entries(values)
    .filter(([, value]) => value !== undefined && value !== '')
    .map(([name, value]) => ` ${name}="${escapeXml(String(value))}"`)
    .join('');
}

const yes = (on: boolean) => (on ? 'yes' : undefined);

export function writeXml(workouts: OutWorkout[], exportedAt: string): string {
  const lines = ['<?xml version="1.0" encoding="UTF-8"?>', `<liftonrecord${attributes({ layout: layoutVersion, exportedAt })}>`];
  for (const { name, date, start, finish, exactStart, exactFinish, stoppedEarly, exercises } of workouts) {
    lines.push(` <workout${attributes({ name, date, start, finish, exactStart, exactFinish, stoppedEarly: yes(stoppedEarly) })}>`);
    for (const exercise of exercises) {
      lines.push(`  <exercise${attributes({ name: exercise.name, id: exercise.id, swappedOut: yes(exercise.swappedOut) })}>`);
      for (const { sets, reps, weight, unit, minutes, half, done } of exercise.sets) {
        lines.push(`   <set${attributes({ ...(minutes === undefined ? { sets, reps, weight, unit } : { minutes, unit }), half: yes(half), done: done ? undefined : 'no' })}/>`);
      }
      lines.push('  </exercise>');
    }
    lines.push(' </workout>');
  }
  lines.push('</liftonrecord>');
  return lines.join('\n') + '\n';
}

export function readXml(text: string): FileWorkout[] {
  let root: XmlNode;
  try {
    root = parseXml(text);
  } catch {
    throw new FileTrouble('This XML file is damaged and can’t be read.');
  }
  if (root.name !== 'liftonrecord') throw new FileTrouble('This XML file has no list of workouts in it.');
  if (Number(root.attributes.layout) > layoutVersion) throw new FileTrouble(newerFile);
  return childrenOf(root, 'workout').map((workout, at) => {
    const where = `Workout ${at + 1}`;
    const { name, date, start, finish, exactStart, exactFinish, stoppedEarly } = workout.attributes;
    return {
      where, name, date, start, finish, exactStart, exactFinish, stoppedEarly,
      exercises: childrenOf(workout, 'exercise').map((exercise, index) => {
        const place = `${where}, exercise ${index + 1}`;
        return {
          where: place,
          id: exercise.attributes.id,
          name: exercise.attributes.name,
          swappedOut: exercise.attributes.swappedOut,
          sets: childrenOf(exercise, 'set').map(({ attributes: set }, row) => ({
            where: `${place}, line ${row + 1}`,
            sets: set.sets, weight: set.weight, unit: set.unit, reps: set.reps, minutes: set.minutes, half: set.half, done: set.done,
          })),
        };
      }),
    };
  });
}
