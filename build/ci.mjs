// CI helper: split the build across parallel shards and, on pull requests, re-run only what a change can affect.
//
//   node build/ci.mjs plan <base-ref> [shards]
//     Prints JSON {mode, shards:[...], authors:n, ids:n} and writes .ci/plan.json.
//     mode "full": every author and every GLB (main pushes, or a change to shared code).
//     mode "incremental": only the authors reachable from the changed files, and the GLBs of their exercises.
//   node build/ci.mjs shard <k> <of>
//     Runs shard k (1-based) of .ci/plan.json: its authors in build/authors.txt order, stopping at the first failure,
//     then assembles player.html and exports that shard's GLBs. The out-of-date check (git diff src/exercises) runs
//     in the workflow after this.
//
// Why: one sequential run of 2,861 authors plus every export took about 2.5 to 3 hours. Every author reads only
// committed files, and the library is order-stable (re-running in any order changes nothing), so slices can run on
// separate runners.
import fs from 'fs';
import path from 'path';
import { execSync, spawnSync } from 'child_process';
import { fileURLToPath } from 'url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rel = (p) => path.relative(root, p).split(path.sep).join('/');
const readList = () => fs.readFileSync(path.join(root, 'build/authors.txt'), 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
const exerciseIds = () => fs.readdirSync(path.join(root, 'src/exercises')).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)).sort();

// Changes to these re-run every author and every export: they feed the solver, the player or CI itself.
const SHARED = [/^src\/[^/]+\.(js|json|html|css)$/, /^build\/lib\.js$/, /^build\/clean-meta\.js$/, /^build\/run-authors\.mjs$/, /^build\/ci\.mjs$/,
  /^build\/assemble\.js$/, /^build\/export-gltf\.mjs$/, /^build\/validate\.js$/, /^package(-lock)?\.json$/, /^test\/serve\.mjs$/, /^\.github\/workflows\//];
// Gear plug-ins only feed the player and the export (authors mention them in comments only). A NEW plug-in acts on its
// own params key, so it only needs the exports of the exercises in the change; editing or removing an existing plug-in
// can change any exercise drawn with it, so that re-exports everything (authors stay incremental).

// Map every build script to the build scripts it requires or imports (relative paths only).
function requireGraph() {
  const files = [...fs.readdirSync(path.join(root, 'build')).filter((f) => /\.(c?js|mjs)$/.test(f)).map((f) => `build/${f}`),
    ...fs.readdirSync(path.join(root, 'build/families')).filter((f) => /\.(c?js|mjs)$/.test(f)).map((f) => `build/families/${f}`)];
  const deps = new Map();
  for (const f of files) {
    const src = fs.readFileSync(path.join(root, f), 'utf8'), out = new Set();
    for (const m of src.matchAll(/(?:require\(|from\s+|import\()\s*['"](\.{1,2}\/[^'"]+)['"]/g)) {
      let t = rel(path.resolve(path.dirname(path.join(root, f)), m[1]));
      if (!/\.(c?js|mjs|json)$/.test(t)) t = ['.js', '.mjs', '.cjs', '/index.js'].map((e) => t + e).find((c) => fs.existsSync(path.join(root, c))) || t;
      out.add(t);
    }
    deps.set(f, { out, src });
  }
  return deps;
}

function plan(base, nShards) {
  const list = readList();
  const status = base === 'none' ? [] : execSync(`git diff --name-status --no-renames ${base}...HEAD`, { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean).map((l) => l.split('\t'));
  const changed = status.map(([, f]) => f);
  let mode = changed.some((f) => SHARED.some((r) => r.test(f))) || base === 'none' ? 'full' : 'incremental';
  const allExports = status.some(([st, f]) => /^src\/gear\//.test(f) && st !== 'A');
  let authors = list, ids = exerciseIds();
  if (mode === 'incremental') {
    // authors.txt: added lines are new authors; anything else (a removal or a reorder) re-runs everything
    if (changed.includes('build/authors.txt')) {
      const before = execSync(`git show ${base}:build/authors.txt`, { cwd: root, encoding: 'utf8' }).split('\n').map((l) => l.trim()).filter(Boolean);
      if (before.join('\n') !== list.slice(0, before.length).join('\n')) mode = 'full';
    }
  }
  if (mode === 'incremental') {
    const deps = requireGraph(), hit = new Set();
    const seeds = new Set(changed.filter((f) => /^build\/.*\.(c?js|mjs)$/.test(f)));
    const ids0 = new Set();
    for (const f of changed) {
      let m;
      if ((m = f.match(/^build\/meta\/(.+)\.json$/)) || (m = f.match(/^src\/exercises\/(.+)\.json$/))) ids0.add(m[1]);
    }
    // a changed meta or module: its own author, plus any script that names that id in a string (derived metas)
    for (const id of ids0) {
      if (fs.existsSync(path.join(root, `build/author-${id}.js`))) seeds.add(`build/author-${id}.js`);
      for (const [f, { src }] of deps) if (src.includes(`'${id}'`) || src.includes(`"${id}"`) || src.includes(`/${id}.json`)) seeds.add(f);
    }
    // everything that (transitively) requires a seed
    const rev = new Map();
    for (const [f, { out }] of deps) for (const t of out) { if (!rev.has(t)) rev.set(t, []); rev.get(t).push(f); }
    const stack = [...seeds];
    while (stack.length) { const f = stack.pop(); if (hit.has(f)) continue; hit.add(f); for (const g of rev.get(f) || []) stack.push(g); }
    authors = list.filter((a) => hit.has(a));
    const idSet = new Set(authors.map((a) => a.replace(/^build\/author-|\.js$/g, '')));
    for (const id of ids0) idSet.add(id);
    ids = allExports ? exerciseIds() : exerciseIds().filter((id) => idSet.has(id));
  }
  // split round-robin: neighbouring authors in authors.txt come from the same package and cost about the same, so
  // interleaving spreads the slow families (contiguous slices left one shard 3x slower than the rest). Each shard
  // still runs its authors in authors.txt order.
  const k = Math.max(1, Math.min(nShards, Math.ceil(Math.max(authors.length, ids.length) / 25)));
  const shards = [];
  for (let i = 0; i < k; i++) shards.push({ k: i + 1, authors: authors.filter((_, j) => j % k === i), ids: ids.filter((_, j) => j % k === i) });
  const out = { mode, allExports: mode === 'full' || allExports, base, changed: changed.length, authors: authors.length, ids: ids.length, shards };
  fs.mkdirSync(path.join(root, '.ci'), { recursive: true });
  fs.writeFileSync(path.join(root, '.ci/plan.json'), JSON.stringify(out, null, 1));
  return out;
}

function shard(k) {
  const p = JSON.parse(fs.readFileSync(path.join(root, '.ci/plan.json'), 'utf8'));
  const s = p.shards.find((x) => x.k === k);
  if (!s) { console.log(`shard ${k}: nothing to do`); return; }
  const t0 = Date.now(), lap = (what) => console.log(`[time] ${what} ${((Date.now() - t0) / 60000).toFixed(1)} min`);
  console.log(`shard ${k}/${p.shards.length} (${p.mode}): ${s.authors.length} authors, ${s.ids.length} exports`);
  const slow = [];
  for (let i = 0; i < s.authors.length; i++) {
    const a0 = Date.now();
    const r = spawnSync(process.execPath, [s.authors[i]], { cwd: root, stdio: ['ignore', 'ignore', 'inherit'] });
    if (r.status !== 0) { console.error(`author failed: ${s.authors[i]} (exit ${r.status ?? r.signal})`); process.exit(r.status || 1); }
    const sec = (Date.now() - a0) / 1000; if (sec > 20) slow.push([sec, s.authors[i]]);
  }
  slow.sort((a, b) => b[0] - a[0]).slice(0, 15).forEach(([sec, a]) => console.log(`[slow] ${sec.toFixed(0)} s ${a}`));
  lap('authors');
  if (!s.ids.length) return;
  const run = (args) => { const r = spawnSync(process.execPath, args, { cwd: root, stdio: 'inherit' }); if (r.status !== 0) process.exit(r.status || 1); };
  run(['build/validate.js']);
  run(['build/assemble.js']);
  lap('assemble');
  // export in chunks so one browser session never holds hundreds of exports
  for (let i = 0; i < s.ids.length; i += 60) run(['build/export-gltf.mjs', ...s.ids.slice(i, i + 60)]);
  lap('export');
}

const [cmd, a, b] = process.argv.slice(2);
if (cmd === 'plan') {
  const p = plan(a || "none", parseInt(b, 10) || 16);
  console.log(JSON.stringify({ mode: p.mode, changed: p.changed, authors: p.authors, ids: p.ids, shards: p.shards.map((s) => s.k) }));
} else if (cmd === 'shard') shard(parseInt(a, 10));
else { console.error('usage: node build/ci.mjs plan <base-ref|none> [shards] | shard <k>'); process.exit(2); }
