#!/usr/bin/env node
// Uploads every exercise's 3D model file to the exercise-models bucket in Supabase Storage (GYM-266, issue 928
// part A): all 2,871 exercises, about 0.3 GB in all, which fits the free plan's 1 GB.
//
// The files are the small ones: each exercise's own movement and equipment, without the Studio clay body that ships
// inside the app. They are made here from the whole models (gymbro/scripts/models/split.mjs) and checked against
// the size and sha256 the app expects (gymbro/src/data/library-models.json) before anything is sent, so a file that
// is not exactly what the app will ask for is never uploaded.
//
// Run it once after merging, and again whenever the list changes (it only sends what is missing):
//   SUPABASE_URL=https://<project>.supabase.co SUPABASE_SECRET_KEY=<secret key> \
//     node --experimental-strip-types --no-warnings scripts/storage/upload-models.mjs
// or press Run workflow on "Upload exercise models" in GitHub Actions (.github/workflows/upload-models.yml), which
// does the same with the two values kept as repository secrets.
//
// Options:
//   --dry-run        make and check every file and list what the bucket already has; needs no key, sends nothing.
//                    With no SUPABASE_URL either, it only makes and checks every file and asks the bucket nothing
//                    (so the GitHub "Only check" run works before any secret is added)
//   --exports DIR    read the whole models from DIR/<slug>.glb (a checkout of exports/); default: from git at the
//                    commit in the list, with no checkout (git cat-file)
//   --only a,b,c     only these exercises
//   --force          upload even when the bucket already has the file with the right size
//   --jobs N         uploads at once (default 6)
//
// The secret key is read from the environment only. It is never printed, saved or put on a command line. It goes in
// the apikey header (and, for an older service_role key, which is a JWT, also in Authorization).
// The bucket is made if it is not there: public to read, 5 MB a file, model/gltf-binary only, the same as
// supabase/migrations/10700_exercise_models_bucket.sql, which can still be pushed later without harm.
// Safe to run again and again. Exit code 0 when every file is in the bucket (or would be, in a dry run), 1 otherwise.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const APP = path.join(REPO, 'gymbro');
const { bodyFrom, makeBody, splitModel } = await import(path.join(APP, 'scripts/models/split.mjs'));

const args = process.argv.slice(2);
const flag = (name) => { const i = args.indexOf(name); if (i < 0) return false; args.splice(i, 1); return true; };
const option = (name) => { const i = args.indexOf(name); if (i < 0) return undefined; const [, value] = args.splice(i, 2); return value; };
const dryRun = flag('--dry-run'), force = flag('--force');
const exportsDir = option('--exports');
const only = option('--only')?.split(',').filter(Boolean);
const jobs = Math.max(1, Number(option('--jobs') ?? 6));
if (args.length) { console.error(`unknown option ${args[0]}`); process.exit(2); }

const list = JSON.parse(fs.readFileSync(path.join(APP, 'src/data/library-models.json'), 'utf8'));
const bucket = JSON.parse(fs.readFileSync(path.join(APP, 'src/data/model-manifest.json'), 'utf8')).bucket;
const projectUrl = (process.env.SUPABASE_URL ?? process.env.EXPO_PUBLIC_SUPABASE_URL ?? '').trim().replace(/\/+$/, '');
const key = (process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY ?? '').trim();
// A dry run with no project address only makes and checks the files; it does not ask the bucket what it has.
const filesOnly = dryRun && projectUrl === '';
if (!filesOnly && !/^https?:\/\/[^/]+$/.test(projectUrl)) { console.error('Set SUPABASE_URL to the project address, for example https://abcd.supabase.co'); process.exit(2); }
if (!dryRun && !key) { console.error('Set SUPABASE_SECRET_KEY to the project\'s secret key (Supabase dashboard, Project Settings, API keys). Or add --dry-run.'); process.exit(2); }

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
function whole(slug) {
  if (exportsDir) {
    const file = path.join(exportsDir, `${slug}.glb`);
    return fs.existsSync(file) ? fs.readFileSync(file) : null;
  }
  const r = spawnSync('git', ['-C', REPO, 'cat-file', 'blob', `${list.commit}:exports/${slug}.glb`], { maxBuffer: 1 << 27, env: { ...process.env, GIT_NO_LAZY_FETCH: '1' } });
  return r.status === 0 ? r.stdout : null;
}

// The body the files leave out: the one the app carries. It must be the body the list was made with.
const bodyFile = path.join(APP, 'assets/models/body', list.body);
const first = whole('barbell-bench-press');
if (!first) { console.error(exportsDir ? `no ${exportsDir}/barbell-bench-press.glb` : `this clone does not hold the model files at ${list.commit.slice(0, 8)}; pass --exports <folder with the .glb files>`); process.exit(2); }
const body = bodyFrom(fs.readFileSync(bodyFile), makeBody(first).lengths);
if (body.uri !== list.body) { console.error(`${bodyFile} is not the body its name says`); process.exit(2); }

const headers = key ? { apikey: key, ...(key.startsWith('eyJ') ? { Authorization: `Bearer ${key}` } : {}) } : {};
const publicUrl = (file) => `${projectUrl}/storage/v1/object/public/${bucket}/${file}`;

async function ensureBucket() {
  const seen = await fetch(`${projectUrl}/storage/v1/bucket/${bucket}`, { headers });
  if (seen.ok) return 'already there';
  const made = await fetch(`${projectUrl}/storage/v1/bucket`, {
    method: 'POST',
    headers: { ...headers, 'content-type': 'application/json' },
    body: JSON.stringify({ id: bucket, name: bucket, public: true, file_size_limit: 5 * 1024 * 1024, allowed_mime_types: ['model/gltf-binary'] }),
  });
  if (!made.ok) throw new Error(`the bucket could not be made: ${made.status} ${(await made.text()).slice(0, 200)}`);
  return 'made';
}

/** The size the bucket reports for a file, or -1 when it is not there. */
async function sizeInBucket(file) {
  const head = await fetch(`${publicUrl(file)}?check=${Date.now()}`, { method: 'HEAD' });
  return head.ok ? Number(head.headers.get('content-length') ?? -1) : -1;
}

async function upload(file, bytes) {
  let last = '';
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const sent = await fetch(`${projectUrl}/storage/v1/object/${bucket}/${file}`, {
        method: 'POST',
        headers: { ...headers, 'content-type': 'model/gltf-binary', 'x-upsert': 'true', 'cache-control': 'max-age=31536000' },
        body: bytes,
      });
      if (sent.ok) return;
      last = `${sent.status} ${(await sent.text()).slice(0, 200)}`;
      if (sent.status === 401 || sent.status === 403) break; // a wrong key will not get better
    } catch (error) {
      last = error.message;
    }
    await new Promise((wait) => setTimeout(wait, 1500 * attempt));
  }
  throw new Error(`upload failed: ${last}`);
}

const slugs = Object.keys(list.models).filter((slug) => !only || only.includes(slug)).sort();
const unknown = (only ?? []).filter((slug) => !list.models[slug]);
if (unknown.length) { console.error(`not in the list: ${unknown.join(', ')}`); process.exit(2); }
console.log(`${dryRun ? 'DRY RUN. ' : ''}${slugs.length} models for bucket ${bucket} at ${filesOnly ? '(no SUPABASE_URL: files are made and checked only, the bucket is not asked)' : projectUrl}; whole models from ${exportsDir ?? `git at ${list.commit.slice(0, 8)}`}; body ${list.body}`);
if (!dryRun) {
  try {
    console.log(`Bucket ${bucket}: ${await ensureBucket()}`);
  } catch (error) {
    console.error(`Stopped before sending anything: ${error.message}`);
    console.error('Check that SUPABASE_URL is this project and SUPABASE_SECRET_KEY is its secret key (not the publishable one).');
    process.exit(1);
  }
}

const result = { there: 0, uploaded: 0, wouldUpload: 0, bytes: 0, problems: [] };
let next = 0;
async function worker() {
  for (;;) {
    const slug = slugs[next++];
    if (slug === undefined) return;
    const [bytes, sha] = list.models[slug];
    const file = `${slug}/${sha.slice(0, 12)}.glb`;
    try {
      const raw = whole(slug);
      if (!raw) throw new Error('no whole model to make it from');
      const small = splitModel(raw, body).bytes;
      if (small.length !== bytes || sha256(small) !== sha) throw new Error('the file made here is not the one in the list (the model changed since the list was made: run gymbro/scripts/make-library-models.mjs)');
      result.bytes += bytes;
      if (filesOnly) { result.wouldUpload += 1; continue; }
      if (!force && (await sizeInBucket(file)) === bytes) { result.there += 1; continue; }
      if (dryRun) { result.wouldUpload += 1; continue; }
      await upload(file, small);
      const now = await sizeInBucket(file);
      if (now !== bytes) throw new Error(`uploaded, but the public address reports ${now} bytes, expected ${bytes}`);
      result.uploaded += 1;
    } catch (error) {
      result.problems.push(`${slug}: ${error.message}`);
      if (/upload failed: 40[13]/.test(error.message)) { next = slugs.length; }
    }
    const done = result.there + result.uploaded + result.wouldUpload + result.problems.length;
    if (done % 250 === 0) console.log(`${done} of ${slugs.length}`);
  }
}
await Promise.all(Array.from({ length: jobs }, worker));

const mb = (result.bytes / 1e6).toFixed(1);
if (filesOnly) console.log('No SUPABASE_URL, so the bucket was not asked what it already has: "Would upload" counts every file that checked out.');
console.log(`Checked and ${dryRun ? 'ready' : 'in the bucket'}: ${result.there + result.uploaded + result.wouldUpload} of ${slugs.length} (${mb} MB). Already there: ${result.there}. ${dryRun ? `Would upload: ${result.wouldUpload}` : `Uploaded now: ${result.uploaded}`}. Problems: ${result.problems.length}.`);
for (const problem of result.problems.slice(0, 40)) console.log('PROBLEM:', problem);
if (process.env.GITHUB_STEP_SUMMARY) {
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Exercise models\n\n${dryRun ? 'Dry run. ' : ''}${result.there + result.uploaded + result.wouldUpload} of ${slugs.length} models (${mb} MB) ${dryRun ? 'ready' : 'in the bucket'}; already there ${result.there}, ${dryRun ? `would upload ${result.wouldUpload}` : `uploaded now ${result.uploaded}`}, problems ${result.problems.length}.\n${result.problems.slice(0, 40).map((p) => `- ${p}\n`).join('')}`);
}
process.exit(result.problems.length ? 1 : 0);
