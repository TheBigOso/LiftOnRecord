/// <reference types="node" />
/**
 * Unit test for the Why it works data (GYM-58.4, GYM-39.6). Run from liftonrecord/ with:  node --test src/workout/why-it-works.test.ts
 * (Node strips the types itself). It reads the data file directly, so it needs no bundler.
 * The most important check: every link is copied from the checked source list it names, so no study can be invented.
 */

import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const app = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const repo = join(app, '..');

type Source = { exercise: string; kind: string; title: string; who: string; year: number | null; where: string; link: string; note: string; checked: string; status: string };
type Summary = { exercise: string; summary: string; closeness: string; reviewed: boolean; checked: string; from: string };
const data: { summaries: Summary[]; sources: Source[] } = JSON.parse(readFileSync(join(app, 'src/data/why-it-works.json'), 'utf8'));
const index: [string, string, string[]][] = JSON.parse(readFileSync(join(app, 'src/data/exercise-index.json'), 'utf8'));
const groups: Record<string, unknown> = JSON.parse(readFileSync(join(app, 'src/data/exercise-groups.json'), 'utf8'));
const demo = ['close-grip-dumbbell-press', 'dumbbell-floor-fly', 'dumbbell-gorilla-row', 'dumbbell-pendlay-row'];
const fromFile = (row: Summary) => join(repo, row.from.split(' ')[0]);

test('the four demo exercises and the ten researched batch 1 exercises each have a summary', () => {
  const ids = data.summaries.map((row) => row.exercise);
  assert.equal(new Set(ids).size, ids.length, 'an exercise has two summaries');
  for (const id of demo) assert.ok(ids.includes(id), `${id} has no summary`);
  for (const id of ids.filter((x) => !demo.includes(x))) assert.ok(existsSync(join(repo, 'docs/exercises', id, 'research.md')), `${id} has no research.md`);
  assert.equal(ids.length, 14);
});

test('every exercise is in the library the app shows', () => {
  const known = new Set(index.map(([id]) => id));
  for (const row of data.summaries) assert.ok(known.has(row.exercise) && groups[row.exercise], `${row.exercise} is not in the library`);
});

test('every link is copied word for word from the checked source file the summary names', () => {
  for (const row of data.summaries) {
    const file = fromFile(row);
    assert.ok(existsSync(file), `${row.exercise}: ${row.from} does not exist`);
    const text = readFileSync(file, 'utf8');
    for (const source of data.sources.filter((s) => s.exercise === row.exercise)) assert.ok(text.includes(source.link), `${row.exercise}: ${source.link} is not in ${row.from}`);
  }
});

test('the demo exercises match the mockup and share no source (Ryan, 2026-12-01)', () => {
  const mockup = readFileSync(join(repo, 'design-source/mockup/gen/screens.py'), 'utf8');
  const seen = new Map<string, string>();
  for (const id of demo) {
    const row = data.summaries.find((s) => s.exercise === id)!;
    assert.ok(mockup.includes(row.summary), `${id}: summary differs from the mockup`);
    assert.ok(mockup.includes(row.closeness), `${id}: how-close line differs from the mockup`);
    for (const source of data.sources.filter((s) => s.exercise === id)) {
      assert.ok(mockup.includes(source.link), `${id}: ${source.link} is not in the mockup`);
      assert.ok(!seen.has(source.link), `${source.link} is shared by ${seen.get(source.link)} and ${id}`);
      seen.set(source.link, id);
    }
  }
});

test('each exercise has at least one study and one website, studies first, no link twice', () => {
  for (const row of data.summaries) {
    const mine = data.sources.filter((s) => s.exercise === row.exercise);
    const kinds = mine.map((s) => s.kind);
    assert.ok(kinds.includes('study') && kinds.includes('website'), `${row.exercise} needs a study and a website`);
    assert.deepEqual(kinds, [...kinds].sort((a, b) => (a === b ? 0 : a === 'study' ? -1 : 1)), `${row.exercise}: studies must come before websites so the numbering reads 1, 2, 3`);
    assert.equal(new Set(mine.map((s) => s.link)).size, mine.length, `${row.exercise} lists a link twice`);
  }
});

test('every source row has the GYM-39.1 fields filled in properly', () => {
  for (const s of data.sources) {
    assert.ok(['study', 'website'].includes(s.kind), `${s.link}: kind ${s.kind}`);
    assert.ok(s.title.trim().length > 3, `${s.link}: no title`);
    assert.ok(s.where.trim().length > 1, `${s.link}: no journal or website`);
    assert.match(s.link, /^https:\/\/[^\s]+$/, `${s.link}: not an https link`);
    assert.ok(s.year === null || (Number.isInteger(s.year) && s.year >= 1950 && s.year <= 2026), `${s.link}: year ${s.year}`);
    assert.ok(s.note.trim().length > 3, `${s.link}: no note`);
    assert.match(s.checked, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(s.status, 'checked');
    if (s.kind === 'study') assert.ok(s.year !== null, `${s.link}: a study needs its year`);
  }
});

test('no summary is marked reviewed yet, and no text uses the section symbol', () => {
  for (const row of data.summaries) {
    assert.equal(row.reviewed, false, `${row.exercise} is marked reviewed, but no physical therapist has reviewed it (GYM-58.2)`);
    assert.ok(row.summary.length > 40 && row.summary.length < 420, `${row.exercise}: summary length ${row.summary.length}`);
    assert.ok(row.closeness.length > 20, `${row.exercise}: no how-close line`);
  }
  assert.ok(!readFileSync(join(app, 'src/data/why-it-works.json'), 'utf8').includes('§'));
});
