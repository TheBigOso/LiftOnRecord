/**
 * Makes the app's lists of every exercise (GYM-417): the 2,918 of the library (../src/exercises) and the 9,116 newer
 * ones (../new-models). Run it from liftonrecord/, after scripts/make-exercise-groups.py:
 *     node scripts/make-exercise-models.mjs [folder of new-models, default ../new-models]
 *
 * Reads new-models/list.json, library.json, recovery.json (the four of src/exercises/recovery.ts: only their models, GYM-472)
 * and files.json, and writes in src/data:
 * - exercise-index.json: [id, name, other names from the library], A to Z by the name the app shows, so the app does
 *   not sort 12,000 names on the phone.
 * - exercise-models.json: per exercise the folder, the size and check code of its two files, the clip length and the
 *   camera (src/exercises/new-models.ts reads it).
 * - exercise-steps.json: per exercise its muscles and the short steps with their moments in the clip, for the
 *   exercises that have them.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const from = path.resolve(process.argv[2] ?? path.join(root, '../new-models'));
const read = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const data = (name) => path.join(root, 'src/data', name);
/** One row per line, so a change shows as the lines it touches. */
const write = (name, rows, [open, close]) => fs.writeFileSync(data(name), `${open}\n${rows.join(',\n')}\n${close}\n`);
const json = JSON.stringify;

const files = read(path.join(from, 'files.json'));
const list = read(path.join(from, 'list.json'));
const library = read(path.join(from, 'library.json'));
const recovery = read(path.join(from, 'recovery.json'));

// The names. The library keeps the names it has in the list (some were corrected there); one it lacks is read from its file.
const names = new Map(read(data('exercise-index.json')).map((row) => [row[0], row]));
for (const { id } of library) {
  if (names.has(id)) continue;
  const { exercise } = read(path.join(root, '../src/exercises', `${id}.json`));
  names.set(id, [id, exercise.name, exercise.aliases ?? []]);
}
for (const { id, name } of list) names.set(id, [id, name, []]);
const shown = new Map(read(data('top250-next.json')).map((row) => [row.slug, row.name]));
const order = new Intl.Collator('en');
const title = ([id, name]) => shown.get(id) ?? name;
write('exercise-index.json', [...names.values()].sort((a, b) => order.compare(title(a), title(b)) || order.compare(a[0], b[0])).map(json), '[]');

// The models. A view that has the usual angle is written as its width only.
const usual = { front: [0, 8], side: [90, 6], back: [180, 14] };
const view = (key, [yaw, pitch, width]) => (yaw === usual[key][0] && pitch === usual[key][1] ? width : [yaw, pitch, width]);
const rows = [...list, ...library, ...recovery].sort((a, b) => (a.id < b.id ? -1 : 1));
write(
  'exercise-models.json',
  rows.map((row) => {
    const file = files[row.id];
    if (!file) throw new Error(`${row.id} is not in files.json`);
    // A corrected model has a new file name, the seventh item, so older apps keep finding the file they know.
    const [folder, bytes, code, maskBytes, maskCode, seconds, changed] = file;
    const views = Object.keys(usual).map((key) => view(key, row.v[key]));
    const out = [changed ? `${folder}/${changed}` : folder === 'library' ? 1 : 0, bytes, code, maskBytes, maskCode, seconds, row.mid, row.h, row.x ?? 0, row.z ?? 0, views];
    if (row.hides) out.push(Object.keys(usual).map((key) => row.hides[key]));
    return `${json(row.id)}:${json(out)}`;
  }),
  '{}'
);

// The muscles, in plain words, from the search words of the list ("quads thighs quadriceps glutes" is Quads and Glutes);
// the body parts where it has none.
const muscles = {
  chest: 'Chest', lats: 'Lats', upper: 'Upper back', traps: 'Traps', lower: 'Lower back', delts: 'Shoulders', rotator: 'Rotator cuff', serratus: 'Serratus', biceps: 'Biceps',
  triceps: 'Triceps', forearms: 'Forearms', abs: 'Abs', obliques: 'Obliques', flexors: 'Hip flexors', glutes: 'Glutes', outer: 'Outer hips', inner: 'Inner thighs',
  quads: 'Quads', hamstrings: 'Hamstrings', calves: 'Calves', shins: 'Shins', neck: 'Neck',
};
const parts = (row) => {
  const found = new Set((row.more ?? '').split(' ').flatMap((word) => muscles[word] ?? []));
  return found.size > 0 ? [...found].join(', ') : (row.sub ?? '').split(' · ')[0];
};
write('exercise-steps.json', rows.filter((row) => row.at).map((row) => `${json(row.id)}:${json([parts(row), ...row.at.flatMap(([at, text]) => [Math.min(at, files[row.id][5]), text])])}`), '{}');
console.log(json({ exercises: names.size, models: rows.length, files: Object.keys(files).length }));
