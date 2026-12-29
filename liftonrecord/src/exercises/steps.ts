/**
 * The muscles and the short steps of the newer exercises (GYM-417), from src/data/exercise-steps.json
 * (scripts/make-exercise-models.mjs). Each step has its moment in the 3D clip, so a tap jumps there. The library's
 * older exercises keep the sample steps until the reviewed guide (GYM-35).
 */

export type Step = { at: number; text: string };

type Row = [muscles: string, ...steps: (number | string)[]];
let rows: Record<string, Row> | null = null;

export function stepsFor(id: string | undefined): { muscles: string[]; steps: Step[] } | undefined {
  rows ??= require('@/data/exercise-steps.json') as Record<string, Row>;
  if (!id || !Object.hasOwn(rows, id)) return undefined;
  const [muscles, ...rest] = rows[id];
  const steps: Step[] = [];
  for (let i = 0; i < rest.length; i += 2) steps.push({ at: rest[i] as number, text: rest[i + 1] as string });
  return { muscles: muscles ? muscles.split(', ') : [], steps };
}
