// Batch 8 package b8-18: shared helpers. derive(model, spec) clones an existing meta file (same phases and kinematics rows
// as the builder it was made for) and swaps in the new exercise's identity, reference, cues, mistakes and any changed
// fields, then writes build/meta/<id>.json. Authors call it at the top, so `node build/author-<id>.js` is self-contained.
const fs = require('fs');
const path = require('path');
const L = require('../lib');
const { clone } = L;

const LISTING = 'Catalog entry only (the page was not readable here; blocked by the proxy). Movement taken from the exercise name and standard coaching.';
// spec: { id, name, url, aliases, ex: {exercise fields}, cues: {phaseId: text} | [texts], mistakes: [[m, fix]], kin: {oldMeasurePrefix: [newMeasure, norm, sources]},
//         phases: [[id, label, end, breath, cueText]] (replaces the timeline; cues follow), mod(m) }
function derive(model, s) {
  const m = clone(JSON.parse(fs.readFileSync(path.join(__dirname, `../meta/${model}.json`), 'utf8')));
  const e = m.exercise, num = (s.url.match(/\/(\d+)-/) || [])[1] || '';
  e.id = s.id; e.name = s.name; e.aliases = s.aliases || [];
  e.reference = { source: '', productRef: num, title: s.name, url: s.url, listing: LISTING, note: '' };
  const gv = { id: 'movement-reference', title: `${s.name}, video (movement reference)`, url: s.url };
  e.sources = [gv, ...e.sources.filter((x) => x.id !== 'movement-reference')];
  if (s.ex) Object.assign(e, clone(s.ex));
  if (s.phases) {
    let t0 = 0;
    m.timeline.phases = s.phases.map(([id, label, end, breath], i) => { const p = { id, label, start: t0, end, breath: breath || 'natural', cue: `c${i + 1}` }; t0 = end; return p; });
    m.timeline.duration = t0;
    e.cues = s.phases.map((p, i) => ({ id: `c${i + 1}`, phase: p[0], text: p[4] }));
    // activation curves: rescale time to the new duration
    const D0 = Math.max(...Object.values(m.activation).flatMap((c) => c.map((k) => k[0])));
    for (const k of Object.keys(m.activation)) m.activation[k] = m.activation[k].map(([t, v]) => [+((t / D0) * t0).toFixed(2), v]);
    for (const g of m.guides || []) { if (g.from != null) g.from = +((g.from / D0) * t0).toFixed(2); if (g.to != null) g.to = +((g.to / D0) * t0).toFixed(2); }
  }
  if (s.cues) {
    if (Array.isArray(s.cues)) s.cues.forEach((t, i) => { if (e.cues[i] && t) e.cues[i].text = t; });
    else for (const [ph, t] of Object.entries(s.cues)) { const c = e.cues.find((x) => x.phase === ph); if (!c) throw new Error(`${s.id}: no cue for phase ${ph}`); c.text = t; }
  }
  if (s.mistakes) e.mistakes = s.mistakes.map(([a, b], i) => ({ id: `m${i + 1}`, mistake: a, fix: b }));
  if (s.kin) for (const [old, v] of Object.entries(s.kin)) {
    const i = e.kinematics.findIndex((k) => k.measure.startsWith(old));
    if (v === null) { if (i >= 0) e.kinematics.splice(i, 1); continue; }
    const row = { measure: v[0], setup: '', peak: '', norm: v[1], sources: v[2] || [] };
    if (i >= 0) e.kinematics[i] = row; else e.kinematics.push(row);
  }
  for (const id of s.addSources || []) if (!e.sources.some((x) => x.id === id)) e.sources.push(findSource(id));
  if (s.mod) s.mod(m);
  fs.writeFileSync(path.join(__dirname, `../meta/${s.id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1));
  return m;
}

// a source entry by id, copied from any existing meta file (literature only from sources already in the repo)
function findSource(id) {
  const dir = path.join(__dirname, '../meta');
  for (const f of fs.readdirSync(dir)) { const t = fs.readFileSync(path.join(dir, f), 'utf8'); if (!t.includes(`"${id}"`)) continue; const x = (JSON.parse(t).exercise.sources || []).find((q) => q.id === id); if (x) return x; }
  throw new Error(`source ${id} not found`);
}
// unilateral (authored right): drop left-side target / synergist muscles and their activation and notes
function rightOnly(m, keepL = []) {
  const e = m.exercise, isL = (id) => id.endsWith('_l') && !keepL.includes(id.slice(0, -2));
  for (const k of ['target', 'synergist', 'lengthened']) if (e.muscles[k]) e.muscles[k] = e.muscles[k].filter((id) => !isL(id));
  const keep = new Set([...Object.values(e.muscles).flat()]);
  for (const k of Object.keys(m.activation)) if (!keep.has(k)) delete m.activation[k];
  for (const k of Object.keys(e.muscleNotes || {})) if (!keep.has(k)) delete e.muscleNotes[k];
  e.laterality = 'Unilateral'; e.authoredSide = 'right';
}
// bilateral: add the _l twin of every _r muscle
function bothSides(m) {
  const e = m.exercise;
  for (const k of Object.keys(e.muscles)) { const out = []; for (const id of e.muscles[k]) { out.push(id); if (id.endsWith('_r') && !e.muscles[k].includes(id.slice(0, -2) + '_l')) out.push(id.slice(0, -2) + '_l'); } e.muscles[k] = out; }
  for (const k of Object.keys(m.activation)) if (k.endsWith('_r') && !m.activation[k.slice(0, -2) + '_l']) m.activation[k.slice(0, -2) + '_l'] = clone(m.activation[k]);
  for (const k of Object.keys(e.muscleNotes || {})) if (k.endsWith('_r') && !e.muscleNotes[k.slice(0, -2) + '_l']) e.muscleNotes[k.slice(0, -2) + '_l'] = e.muscleNotes[k];
  e.laterality = 'Bilateral'; e.authoredSide = 'bilateral';
}
// gear-g3attach meta generator with any repo source id: missing ids are copied from existing meta files first
function gmeta(spec) {
  const G = require('./gear-g3attach');
  const ids = new Set([...(spec.sources || []), ...spec.kin.flatMap((k) => k[2] || [])]);
  for (const id of ids) if (!G.SRC[id]) { const x = findSource(id); G.SRC[id] = `${x.title}|${x.url}`; }
  return G.meta(spec);
}
const GV = (n, slug) => '';
module.exports = { gmeta, findSource, derive, rightOnly, bothSides, GV, LISTING };
