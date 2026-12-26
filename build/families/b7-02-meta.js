// Batch 7, package b7-02: metadata generator. Each spec derives build/meta/<id>.json from the meta of the closest
// existing module (same author engine, so the kinematics rows, timeline and activation curves line up), then rewrites
// the names, reference, equipment, cues, mistakes and anything else that differs. Run `node build/families/b7-02-meta.js`
// (optionally with ids) to (re)write the meta files; the authors fill the measured kinematics rows.
// The outside reference is a movement reference only: the pages could not be read here (the proxy refuses the site).
const fs = require('fs'), path = require('path');
const META = path.join(__dirname, '../meta');
const clone = (o) => JSON.parse(JSON.stringify(o));
const LISTING = 'Video (title from the listing URL; the page could not be fetched from this environment, so the movement follows the exercise name and standard coaching)';

// muscles / activation: right-only lists -> both sides
function bilateralize(m) {
  const e = m.exercise, mus = e.muscles;
  for (const k of Object.keys(mus)) { const out = []; for (const id of mus[k]) { out.push(id); if (/_r$/.test(id)) { const l = id.replace(/_r$/, '_l'); if (!mus[k].includes(l)) out.push(l); } } mus[k] = [...new Set(out)]; }
  for (const id of Object.keys(m.activation)) if (/_r$/.test(id)) { const l = id.replace(/_r$/, '_l'); m.activation[l] = clone(m.activation[id]); }
  if (e.muscleNotes) for (const id of Object.keys(e.muscleNotes)) if (/_r$/.test(id)) { const l = id.replace(/_r$/, '_l'); if (!e.muscleNotes[l]) e.muscleNotes[l] = e.muscleNotes[id]; }
  e.laterality = 'Bilateral'; e.authoredSide = 'bilateral';
}

// timeline phase times taken from a module (same phase count); activation keys mapped piecewise-linearly by phase
function retime(m, tl) {
  const a = m.timeline.phases, b = tl.phases; if (a.length !== b.length) throw new Error('retime: phase count differs');
  const A = [0, ...a.map((p) => p.end)], B = [0, ...b.map((p) => p.end)];
  const map = (t) => { for (let i = 0; i + 1 < A.length; i++) if (t <= A[i + 1] + 1e-9) { const f = A[i + 1] > A[i] ? (t - A[i]) / (A[i + 1] - A[i]) : 0; return +(B[i] + f * (B[i + 1] - B[i])).toFixed(3); } return B[B.length - 1]; };
  for (const id of Object.keys(m.activation)) m.activation[id] = m.activation[id].map(([t, v]) => [map(t), v]);
  a.forEach((p, i) => { p.start = b[i].start; p.end = b[i].end; });
  m.timeline.duration = tl.duration;
  for (const g of m.guides || []) { if (g.from != null) g.from = map(g.from); if (g.to != null) g.to = map(g.to); }
}

function derive(s) {
  const m = clone(require(`../meta/${s.base}.json`)), e = m.exercise;
  if (s.bilateral) bilateralize(m);
  const productRef = (s.url.match(/videos\/(\d+)-/) || [])[1];
  e.id = s.id; e.name = s.name; e.aliases = s.aliases;
  e.reference = { source: '', productRef, title: s.name, url: s.url, listing: LISTING, note: '' };
  const gv = { id: 'movement-reference', title: `${s.name}, video (movement reference)`, url: s.url };
  e.sources = [gv, ...(e.sources || []).filter((x) => x.id !== 'movement-reference')];
  for (const k of ['equipment', 'bodyPart', 'secondaryBodyParts', 'difficulty', 'mechanics', 'plane', 'laterality', 'authoredSide', 'breathing']) if (s[k] !== undefined) e[k] = s[k];
  if (s.cues) e.cues.forEach((c, i) => { if (s.cues[i]) c.text = s.cues[i]; });
  if (s.phaseLabels) m.timeline.phases.forEach((p, i) => { if (s.phaseLabels[i]) p.label = s.phaseLabels[i]; });
  if (s.mistakes) e.mistakes = s.mistakes.map(([mistake, fix], i) => ({ id: `m${i + 1}`, mistake, fix }));
  if (s.prescription) Object.assign(e.prescription, s.prescription);
  if (s.safety) for (const k of Object.keys(s.safety)) e.safety[k] = s.safety[k];
  if (s.muscles) Object.assign(e.muscles, s.muscles);
  if (s.kin) for (const [meas, v] of Object.entries(s.kin)) { const row = e.kinematics.find((k) => k.measure === meas); if (row) Object.assign(row, v); else e.kinematics.push(Object.assign({ measure: meas, setup: '', peak: '', norm: '', sources: [] }, v)); }
  if (s.dropKin) e.kinematics = e.kinematics.filter((k) => !s.dropKin.includes(k.measure));
  for (const k of e.kinematics) { k.setup = ''; k.peak = ''; }
  if (s.kinFixed) for (const [meas, v] of Object.entries(s.kinFixed)) Object.assign(e.kinematics.find((k) => k.measure === meas), v);
  if (s.notes) Object.assign(e.muscleNotes = e.muscleNotes || {}, s.notes);
  if (e.muscleNotes) { const all = new Set(Object.values(e.muscles).flat()); for (const k of Object.keys(e.muscleNotes)) if (!all.has(k)) delete e.muscleNotes[k]; }
  for (const id of Object.keys(m.activation)) if (!new Set(Object.values(e.muscles).flat()).has(id)) delete m.activation[id];
  if (s.timelineFrom) retime(m, require(`../../src/exercises/${s.timelineFrom}.json`).timeline);
  if (s.checks) Object.assign(m.checks, s.checks);
  if (s.guides !== undefined) m.guides = s.guides;
  if (s.camera) m.camera = s.camera;
  if (s.edit) s.edit(m);
  // text clean-ups (never the reference / sources)
  const generic = [[/Keep the dumbbells close to the legs\./g, s.barText ? 'Keep the bar close to the legs.' : 'Keep the shoulders set and the arms close to the body.'], [/the pull of the dumbbells/g, s.barText ? 'the pull of the bar' : 'the hanging arms'], [/Dumbbell load is user-chosen/g, 'Lever load is user-chosen'], [/(a |use a )?([Hh]eavier|[Ll]ighter) dumbbell/g, (m0, a, w) => `${a ? (a === 'use a ' ? 'use a ' : 'a ') : ''}${w} load`], [/Stronger band/g, 'More load']];
  s.replace = [...generic, ...(s.replace || [])];
  if (s.replace) { const keep = { reference: e.reference, sources: e.sources }; let txt = JSON.stringify(Object.assign({}, e, { reference: null, sources: null })); for (const [a, b] of s.replace) txt = txt.replace(a, b); m.exercise = Object.assign(JSON.parse(txt), keep); }
  const txt = JSON.stringify(require('../clean-meta')(m), null, 1);
  if (txt.includes('§')) throw new Error(`section symbol in ${s.id}`);
  fs.writeFileSync(path.join(META, `${s.id}.json`), txt + '\n');
  return m;
}

const SPECS = require('./b7-02-specs');
if (require.main === module) {
  const want = process.argv.slice(2);
  for (const s of SPECS) if (!want.length || want.includes(s.id)) { derive(s); console.log(`meta ${s.id} <- ${s.base}`); }
}
module.exports = { derive, bilateralize, SPECS };
