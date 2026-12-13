#!/usr/bin/env node
// Builds the list of every exercise's 3D model as the app downloads it from Supabase Storage (issue 928 part A,
// GYM-266, GYM-54): all 2,871 exercises.
//
// Each model in the library is about 1.4 MB, and about 1.1 MB of that is the same Studio clay body in every file.
// So the body ships once inside the app (assets/models/body/) and Storage holds one small file per exercise with
// only its movement, equipment and scene (scripts/models/split.mjs; nothing is rounded or thrown away). The app
// puts the two together when an exercise is opened (src/exercises/body-join.ts).
//
// This script reads every model from git at the commit in COMMIT below, never from a working copy and never from
// the network (git cat-file blob <commit>:exports/<slug>.glb; a clone that does not hold the model files stops
// with a message, and --fetch lets git download them, about 4.3 GB), makes its small file, puts the body back with
// the app's own code, opens the result and checks it, and writes:
//   src/data/model-manifest.json    the top 250: slug, Storage path (<slug>/<first 12 of sha256>.glb), bytes, sha256
//   src/data/library-models.json    every exercise: bytes and sha256 of its small file and, outside the top 250,
//                                   the framing the player needs (the box around the whole movement, the clip
//                                   length, the Front, Side and Back camera angles, the parts drawn see-through)
//   assets/models/body/             the shared body, if it is not there yet (it must not change: its name holds
//                                   its sha256, and src/exercises/body-files.ts names it)
//
// The framing comes from scripts/library/frame.mjs, the same rules that framed the top 250 (scripts/thumbs/render.html),
// worked out at the hardest moment of the movement (the peak of the main muscles' curves in build/meta/<slug>.json,
// the rule scripts/make-top250.py uses for the still pictures). Unlike the top 250's rule, equipment that travels
// (a swung kettlebell, a pushed sled) stays in view for the whole clip. scripts/library/reviewed.json holds what a
// review chose by hand for an exercise: camera angles and equipment to keep in view whole, for example
//     { "<slug>": { "views": { "side": { "yaw": -70, "pitch": 6 } }, "include": ["sled"], "why": "..." } }
//
// Usage (from gymbro/):
//   node scripts/make-library-models.mjs                 build the files (about 8 minutes on one core)
//   node scripts/make-library-models.mjs --check         build in memory and fail if a file differs
//   node scripts/make-library-models.mjs --names         only the name check: every exercise id with no model file,
//                                                        every model file with no exercise (reads no model; seconds)
//   node scripts/make-library-models.mjs --verify        frame the top 250 again from their small files and compare
//                                                        with their stored, reviewed frames
//   node scripts/make-library-models.mjs --report FILE   also write the name check, the sizes and the checks to FILE
//   node scripts/make-library-models.mjs --out DIR       also write the small files to DIR/<slug>/<sha12>.glb
//   node scripts/make-library-models.mjs slug ...        only these (prints them; with --out writes their files)
// Options: --repo DIR (default: the repo this file is in), --fetch.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(APP, 'src/data/library-models.json');
const args = process.argv.slice(2);
const flag = (name) => { const i = args.indexOf(name); if (i < 0) return false; args.splice(i, 1); return true; };
const option = (name) => { const i = args.indexOf(name); if (i < 0) return undefined; const [, value] = args.splice(i, 2); return value; };
const repo = path.resolve(option('--repo') ?? path.join(APP, '..'));
const reportFile = option('--report');
const outDir = option('--out');
const check = flag('--check'), namesOnly = flag('--names'), verify = flag('--verify'), fetch = flag('--fetch');
const only = args;

// The commit of the library whose exports/ folder the files are made from. A full commit id, never a branch: a
// commit's files never change, so the sizes and sha256 written here stay right. Change it when the library grows,
// then run this script and upload again (scripts/storage/upload-models.mjs).
export const COMMIT = 'd0a3e8addf0b3f3afbb6905c67489281ded38535';
const commit = COMMIT;

function git(params, { binary = false, allowFail = false } = {}) {
  const env = { ...process.env, ...(fetch ? {} : { GIT_NO_LAZY_FETCH: '1' }) };
  const r = spawnSync('git', ['-C', repo, ...params], { maxBuffer: 1 << 27, env, encoding: binary ? 'buffer' : 'utf8' });
  if (r.status !== 0) {
    if (allowFail) return null;
    console.error(`git ${params.join(' ')} failed: ${String(r.stderr).trim()}`);
    console.error('If this clone does not hold the model files, run again with --fetch (about 4.3 GB) or in a full clone.');
    process.exit(2);
  }
  return r.stdout;
}

const read = (file) => JSON.parse(fs.readFileSync(path.join(APP, file), 'utf8'));
const index = read('src/data/exercise-index.json').map((row) => row[0]);
const top = [...read('src/data/top50.json'), ...read('src/data/top250-next.json')];
const topBySlug = new Map(top.map((row) => [row.slug, row]));
const stored = { ...read('src/data/top50-frames.json'), ...read('src/data/top250-frames.json') };
const MANIFEST = path.join(APP, 'src/data/model-manifest.json');
const oldManifest = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
const reviewedLibrary = read('scripts/library/reviewed.json');

// 1. The name check: every exercise id against the files in exports/ at the commit. No model is read.
// The Storage bucket takes files up to 5 MB (supabase/migrations/10700_exercise_models_bucket.sql).
const BUCKET_FILE_LIMIT = 5 * 1024 * 1024;
const files = new Map();
const strays = [];
for (const line of git(['ls-tree', '-r', '-l', commit, 'exports']).split('\n')) {
  const m = /^\d+ blob ([0-9a-f]+)\s+(\d+)\texports\/(.+)$/.exec(line);
  if (!m) continue;
  if (m[3].endsWith('.glb') && !m[3].includes('/')) files.set(m[3].slice(0, -4), { oid: m[1], bytes: Number(m[2]) });
  else strays.push(m[3]);
}
const ids = new Set(index);
const names = {
  commit,
  exercises: index.length,
  modelFiles: files.size,
  duplicateIds: index.filter((id, i) => index.indexOf(id) !== i),
  idsWithNoModel: index.filter((id) => !files.has(id)),
  modelsWithNoExercise: [...files.keys()].filter((slug) => !ids.has(slug)),
  otherFilesInExports: strays,
  // An id is used as it is in the Storage path, so it must be plain: lower case letters, digits and hyphens.
  idsNotPlain: index.filter((id) => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)),
  overTheBucketFileLimit: [...files].filter(([, f]) => f.bytes > BUCKET_FILE_LIMIT).map(([slug]) => slug),
  smallestBytes: Math.min(...[...files.values()].map((f) => f.bytes)),
  largestBytes: Math.max(...[...files.values()].map((f) => f.bytes)),
  totalBytes: [...files.values()].reduce((n, f) => n + f.bytes, 0),
  top250InLibrary: top.filter((row) => files.has(row.slug)).length,
};
const nameProblems = names.duplicateIds.length + names.idsWithNoModel.length + names.modelsWithNoExercise.length + names.idsNotPlain.length + names.overTheBucketFileLimit.length;

function nameReport() {
  const list = (items) => (items.length ? items.map((item) => `    ${item}`).join('\n') : '    none');
  return [
    `Model files for every exercise, checked at commit ${commit}`,
    `(exercise ids from gymbro/src/data/exercise-index.json; files from "git ls-tree -r -l ${commit.slice(0, 8)} exports")`,
    '',
    `Exercises in the app's list:            ${names.exercises}`,
    `Model files in exports/:                ${names.modelFiles}`,
    `Exercise ids with no model file:        ${names.idsWithNoModel.length}`,
    list(names.idsWithNoModel),
    `Model files with no exercise:           ${names.modelsWithNoExercise.length}`,
    list(names.modelsWithNoExercise),
    `Ids listed twice:                       ${names.duplicateIds.length}`,
    list(names.duplicateIds),
    `Ids that are not plain (a-z, 0-9, -):   ${names.idsNotPlain.length}`,
    list(names.idsNotPlain),
    `Other files in exports/:                ${names.otherFilesInExports.length}`,
    list(names.otherFilesInExports),
    `Files over the bucket's 5 MB limit:     ${names.overTheBucketFileLimit.length}`,
    list(names.overTheBucketFileLimit),
    `Smallest and largest whole model:       ${(names.smallestBytes / 1e6).toFixed(2)} MB and ${(names.largestBytes / 1e6).toFixed(2)} MB`,
    `All whole models together:              ${(names.totalBytes / 1e9).toFixed(2)} GB`,
    `Top 250 exercises found in exports/:    ${names.top250InLibrary} of ${top.length}`,
    '',
    `The file name rule is exports/<exercise id>.glb, with nothing changed in the id.`,
    nameProblems ? `RESULT: ${nameProblems} problem(s).` : 'RESULT: every exercise has its model file, and every model file has its exercise.',
    '',
  ].join('\n');
}

if (namesOnly) {
  process.stdout.write(nameReport());
  if (reportFile) fs.writeFileSync(reportFile, nameReport());
  process.exit(nameProblems ? 1 : 0);
}

// 2. Each model: size, sha256 and (outside the top 250) its frame.
const { parseModel, measureFrame } = await import('./library/frame.mjs');
const { makeBody, splitModel } = await import('./models/split.mjs');
const { joinBody } = await import('../src/exercises/body-join.ts');

/** The hardest moment of the movement, as scripts/make-top250.py works it out for the still pictures. */
function stillMoment(slug) {
  const text = git(['cat-file', 'blob', `${commit}:build/meta/${slug}.json`], { allowFail: true });
  if (!text) return null;
  const meta = JSON.parse(text);
  const peaks = [];
  for (const muscle of meta.exercise?.muscles?.target ?? []) {
    const curve = meta.activation?.[muscle];
    if (curve?.length) peaks.push(curve.reduce((best, point) => (point[1] > best[1] ? point : best))[0]);
  }
  peaks.sort((a, b) => a - b);
  const duration = Number(meta.timeline?.duration);
  if (peaks.length) return Math.round(Number(peaks[Math.floor(peaks.length / 2)]) * 100) / 100;
  return Number.isFinite(duration) ? Math.round((duration / 2) * 100) / 100 : null;
}

/** The angles a review of the top 250 chose by hand (scripts/render-thumbs.py VIEWS), for --verify. */
function reviewedViews() {
  const out = {};
  const text = fs.readFileSync(path.join(APP, 'scripts/render-thumbs.py'), 'utf8');
  const block = /^VIEWS = \{\n([\s\S]*?)^\}/m.exec(text)?.[1] ?? '';
  for (const line of block.split('\n')) {
    const m = /^\s*'([a-z0-9-]+)': (\{.*\}),/.exec(line);
    if (m) out[m[1]] = JSON.parse(m[2].replaceAll("'", '"'));
  }
  return out;
}

const problems = [];
const BODY_DIR = path.join(APP, 'assets/models/body');
// The body comes from the most common exercise; every other model is compared with it byte for byte.
const body = makeBody(git(['cat-file', 'blob', `${commit}:exports/barbell-bench-press.glb`], { binary: true }));
const bodyFile = path.join(BODY_DIR, body.uri);
const bodyNamed = fs.readFileSync(path.join(APP, 'src/exercises/body-files.ts'), 'utf8').includes(`'${body.uri}'`);
if (!bodyNamed) { console.error(`src/exercises/body-files.ts does not name ${body.uri}: the body changed. Add the new file there (keep the old one for files already in Storage).`); process.exit(2); }
if (fs.existsSync(bodyFile)) {
  if (!fs.readFileSync(bodyFile).equals(body.bytes)) { console.error(`${bodyFile} is not the body its name says`); process.exit(2); }
} else if (!check) {
  fs.mkdirSync(BODY_DIR, { recursive: true });
  fs.writeFileSync(bodyFile, body.bytes);
}
const findBody = (uri) => (uri === body.uri ? body.bytes : undefined);
const toArrayBuffer = (bytes) => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);

/** The model as the app gets it: the whole file from git, its small file for Storage, and the two joined again. */
const model = async (slug) => {
  const raw = git(['cat-file', 'blob', files.get(slug).oid], { binary: true });
  if (raw.subarray(0, 4).toString('latin1') !== 'glTF') throw new Error('not a binary glTF file');
  const small = splitModel(raw, body);
  const joined = joinBody(toArrayBuffer(small.bytes), findBody);
  return { raw, small, bytes: small.bytes, gltf: await parseModel(joined) };
};

if (verify) {
  const reviewed = reviewedViews();
  let same = 0;
  const started = Date.now();
  for (const row of top) {
    const { gltf } = await model(row.slug);
    const { frame } = measureFrame(gltf, { stillAt: row.stillAt, chosen: reviewed[row.slug] ?? {} });
    if (JSON.stringify(frame) === JSON.stringify(stored[row.slug])) same += 1;
    else problems.push(`${row.slug}: the frame differs from the stored one\n  now    ${JSON.stringify(frame)}\n  stored ${JSON.stringify(stored[row.slug])}`);
  }
  console.log(JSON.stringify({ verify: top.length, same, differ: problems.length, handChosen: Object.keys(reviewed).length, seconds: Math.round((Date.now() - started) / 1000) }));
  for (const p of problems) console.log('DIFF:', p);
  process.exit(problems.length ? 1 : 0);
}

const wanted = only.length ? only : [...index].sort();
const unknown = wanted.filter((slug) => !files.has(slug));
const strayReviews = Object.keys(reviewedLibrary).filter((slug) => !files.has(slug) || topBySlug.has(slug));
if (strayReviews.length) { console.error(`scripts/library/reviewed.json names exercises that are not library-framed: ${strayReviews.join(', ')}`); process.exit(2); }
if (only.length && unknown.length) { console.error(`no model file for: ${unknown.join(', ')}`); process.exit(2); }
const rows = {};
const sizes = { raw: 0, small: 0, smallest: ['', Infinity], largest: ['', 0], whole: [], keysBefore: 0, keysAfter: 0 };
const sanity = { framed: 0, lying: 0, withSeeThrough: 0, followed: [], noMeta: [], clipSeconds: [Infinity, 0], widest: ['', 0], tallest: ['', 0], smallest: ['', Infinity] };
const started = Date.now();
let done = 0;
for (const slug of wanted) {
  if (!files.has(slug)) continue; // listed by the name check
  try {
    const { raw, small, bytes, gltf } = await model(slug);
    const sha256 = createHash('sha256').update(bytes).digest('hex');
    sizes.raw += raw.length;
    sizes.small += bytes.length;
    sizes.keysBefore += small.keysBefore;
    sizes.keysAfter += small.keysAfter;
    if (bytes.length < sizes.smallest[1]) sizes.smallest = [slug, bytes.length];
    if (bytes.length > sizes.largest[1]) sizes.largest = [slug, bytes.length];
    if (small.whole || !small.sharedBytes) sizes.whole.push(`${slug} (${small.note})`);
    if (bytes.length > BUCKET_FILE_LIMIT) problems.push(`${slug}: ${bytes.length} bytes is over the bucket's 5 MB limit`);
    if (outDir) {
      const file = path.join(outDir, slug, `${sha256.slice(0, 12)}.glb`);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, bytes);
    }
    if (topBySlug.has(slug)) {
      // The top 250 keep their own reviewed frames (top50-frames.json, top250-frames.json); the model must still open.
      if (!gltf.animations[0]) throw new Error('the model has no animation');
      rows[slug] = [bytes.length, sha256];
    } else {
      let stillAt = stillMoment(slug);
      if (stillAt === null) { sanity.noMeta.push(slug); stillAt = gltf.animations[0] ? gltf.animations[0].duration / 2 : 0; }
      const review = reviewedLibrary[slug] ?? {};
      const { frame, checks } = measureFrame(gltf, { stillAt, chosen: review.views ?? {}, followTravel: true, include: review.include ?? [] });
      if (checks.followed.length) sanity.followed.push(`${slug} (${checks.followed.join(', ')})`);
      // Sanity: a real body-sized box that holds the body and what it moves, and a clip of a sensible length.
      const [w, h, d] = checks.size;
      if (!(h > 0.15 && h < 4 && w > 0.15 && w < 6 && d > 0.15 && d < 6)) problems.push(`${slug}: odd box ${checks.size.join(' x ')} m`);
      if (!(frame.clipSeconds >= 0.5 && frame.clipSeconds <= 120)) problems.push(`${slug}: odd clip length ${frame.clipSeconds} s`);
      for (let i = 0; i < 3; i++) {
        if (frame.min[i] > checks.core.min[i] + 0.006 || (i !== 1 && frame.max[i] < checks.core.max[i] - 0.006) || frame.max[1] < checks.core.max[1] - 0.006) {
          problems.push(`${slug}: the frame does not hold the whole body`);
          break;
        }
      }
      const v = frame.views;
      const row = [bytes.length, sha256, [...frame.min, ...frame.max], frame.clipSeconds, frame.lying ? 1 : 0, [v.front.yaw, v.front.pitch, v.side.yaw, v.side.pitch, v.back.yaw, v.back.pitch]];
      if (frame.seeThrough) row.push(frame.seeThrough);
      rows[slug] = row;
      sanity.framed += 1;
      if (frame.lying) sanity.lying += 1;
      if (frame.seeThrough) sanity.withSeeThrough += 1;
      sanity.clipSeconds = [Math.min(sanity.clipSeconds[0], frame.clipSeconds), Math.max(sanity.clipSeconds[1], frame.clipSeconds)];
      if (Math.max(w, d) > sanity.widest[1]) sanity.widest = [slug, Math.max(w, d)];
      if (h > sanity.tallest[1]) sanity.tallest = [slug, h];
      if (h < sanity.smallest[1]) sanity.smallest = [slug, h];
    }
  } catch (error) {
    problems.push(`${slug}: ${error.message}`);
  }
  done += 1;
  if (done % 200 === 0) console.error(`${done} of ${wanted.length}, ${Math.round((Date.now() - started) / 1000)} s`);
}

if (only.length) {
  for (const [slug, row] of Object.entries(rows)) console.log(slug, JSON.stringify(row));
  for (const p of problems) console.log('PROBLEM:', p);
  process.exit(problems.length ? 1 : 0);
}

const slugs = Object.keys(rows).sort();
const text =
  '{\n' +
  ` "commit": ${JSON.stringify(commit)},\n` +
  ` "body": ${JSON.stringify(body.uri)},\n` +
  ` "count": ${slugs.length},\n` +
  ` "totalBytes": ${slugs.reduce((n, slug) => n + rows[slug][0], 0)},\n` +
  ' "models": {\n' +
  slugs.map((slug) => `  ${JSON.stringify(slug)}: ${JSON.stringify(rows[slug])}`).join(',\n') +
  '\n }\n}\n';

// The top 250 as the app's start-up manifest (the same form as before; the files are now the small ones).
const manifestModels = top.map((row) => ({ slug: row.slug, path: `${row.slug}/${rows[row.slug][1].slice(0, 12)}.glb`, bytes: rows[row.slug][0], sha256: rows[row.slug][1] }));
const manifestSame = JSON.stringify(oldManifest.models) === JSON.stringify(manifestModels);
const manifestText = JSON.stringify({
  version: manifestSame ? oldManifest.version : oldManifest.version + 1,
  bucket: oldManifest.bucket,
  madeFrom: `exports/ at ${commit.slice(0, 7)}, without the shared body ${body.uri}`,
  totalBytes: manifestModels.reduce((n, m) => n + m.bytes, 0),
  models: manifestModels,
}, null, 1) + '\n';

const mb = (bytes) => (bytes / 1e6).toFixed(1);
const summary = {
  commit,
  body: body.uri,
  bodyBytes: body.bytes.length,
  wholeModelsGB: +(sizes.raw / 1e9).toFixed(2),
  smallFilesGB: +(sizes.small / 1e9).toFixed(3),
  averageSmallKB: Math.round(sizes.small / slugs.length / 1000),
  smallestKB: [sizes.smallest[0], Math.round(sizes.smallest[1] / 1000)],
  largestKB: [sizes.largest[0], Math.round(sizes.largest[1] / 1000)],
  keptWhole: sizes.whole.length,
  models: slugs.length,
  framed: sanity.framed,
  top250WithStoredFrames: slugs.length - sanity.framed,
  lying: sanity.lying,
  withSeeThroughParts: sanity.withSeeThrough,
  equipmentFollowed: sanity.followed.length,
  reviewedByHand: Object.keys(reviewedLibrary).length,
  clipSeconds: sanity.clipSeconds,
  widest: sanity.widest,
  tallest: sanity.tallest,
  lowest: sanity.smallest,
  noMetaFile: sanity.noMeta.length,
  nameProblems,
  problems: problems.length,
  seconds: Math.round((Date.now() - started) / 1000),
};

if (reportFile) {
  fs.writeFileSync(
    reportFile,
    nameReport() +
      '\nSizes (node scripts/make-library-models.mjs)\n' +
      `Whole models, as the library exports them:   ${(sizes.raw / 1e9).toFixed(2)} GB (${mb(sizes.raw / slugs.length)} MB each on average)\n` +
      `The shared body, once, inside the app:        ${mb(body.bytes.length)} MB (${body.uri})\n` +
      `Small files for Storage, all ${slugs.length}:            ${(sizes.small / 1e9).toFixed(3)} GB (${Math.round(sizes.small / slugs.length / 1000)} KB each on average, ${(100 * sizes.small / sizes.raw).toFixed(1)} percent of the whole models)\n` +
      `Smallest and largest small file:              ${sizes.smallest[0]} (${Math.round(sizes.smallest[1] / 1000)} KB) and ${sizes.largest[0]} (${Math.round(sizes.largest[1] / 1000)} KB)\n` +
      `The top 250's small files together:           ${mb(manifestModels.reduce((n, m) => n + m.bytes, 0))} MB\n` +
      `Movement keys kept (none that changes a pose is dropped): ${sizes.keysAfter} of ${sizes.keysBefore}\n` +
      `Models that could not share the body and stay whole: ${sizes.whole.length}\n` +
      sizes.whole.map((line) => `    ${line}\n`).join('') +
      '\nEvery small file joined with the body again, opened and measured\n' +
      `Models read from git, parsed and checked:  ${slugs.length}\n` +
      `  with a frame worked out here:            ${sanity.framed}\n` +
      `  top 250, which keep their stored frames: ${slugs.length - sanity.framed}\n` +
      `Lying down (the camera looks along the body): ${sanity.lying}\n` +
      `With parts drawn see-through in some angle:   ${sanity.withSeeThrough}\n` +
      `With equipment that travels, kept in view:    ${sanity.followed.length}\n` +
      sanity.followed.map((line) => `    ${line}\n`).join('') +
      `With something chosen by hand in a review:    ${Object.keys(reviewedLibrary).length}\n` +
      `Clip lengths:                              ${sanity.clipSeconds[0]} s to ${sanity.clipSeconds[1]} s\n` +
      `Widest movement:                           ${sanity.widest[0]} (${sanity.widest[1]} m)\n` +
      `Tallest movement:                          ${sanity.tallest[0]} (${sanity.tallest[1]} m)\n` +
      `Lowest movement:                           ${sanity.smallest[0]} (${sanity.smallest[1]} m)\n` +
      `Exercises with no build/meta file (framed at the middle of the clip): ${sanity.noMeta.length}\n` +
      (sanity.noMeta.length ? sanity.noMeta.map((s) => `    ${s}\n`).join('') : '') +
      `Problems (a model that does not open, has no animation or body, or an odd frame): ${problems.length}\n` +
      (problems.length ? problems.map((p) => `    ${p}\n`).join('') : '    none\n')
  );
}

if (check) {
  const same = fs.existsSync(OUT) && fs.readFileSync(OUT, 'utf8') === text && fs.readFileSync(MANIFEST, 'utf8') === manifestText;
  console.log(JSON.stringify({ ...summary, same }));
  for (const p of problems) console.log('PROBLEM:', p);
  process.exit(same && !problems.length && !nameProblems ? 0 : 1);
}
fs.writeFileSync(OUT, text);
if (fs.readFileSync(MANIFEST, 'utf8') !== manifestText) fs.writeFileSync(MANIFEST, manifestText);
console.log(JSON.stringify(summary));
for (const p of problems) console.log('PROBLEM:', p);
process.exit(problems.length || nameProblems ? 1 : 0);
