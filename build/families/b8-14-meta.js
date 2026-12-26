// Batch 8, package b8-14: metadata for the b8-14 modules. Each spec derives a full build/meta/<id>.json from the meta of
// the closest existing module (its model), so the phase ids, timing, checks and activation layout match the family the
// author script reuses; the spec replaces the identity, reference, text (cues, labels, mistakes, safety, notes) and any
// field it names. Run `node build/families/b8-14-meta.js [id ...]`. movement reference pages are a movement reference only: they
// could not be read from this environment, so each movement follows the exercise name and
// standard coaching. Literature is copied by id from the meta files already in the repo.
const fs = require('fs');
const path = require('path');
const META = path.join(__dirname, '../meta');
const LISTING = 'Video (title and number from the listing URL; the page could not be read from this environment, the page is blocked by the proxy, so the movement follows the exercise name and standard coaching)';
const mus = (list = []) => list.flatMap((m) => (m.endsWith('*') ? [`${m.slice(0, -1)}_r`, `${m.slice(0, -1)}_l`] : [m]));
const load = (id) => JSON.parse(fs.readFileSync(path.join(META, `${id}.json`), 'utf8'));

let LIB = null;
function source(id) {
  if (!LIB) {
    LIB = {};
    for (const f of fs.readdirSync(META)) { try { const j = JSON.parse(fs.readFileSync(path.join(META, f), 'utf8')); for (const s of j.exercise.sources || []) if (!LIB[s.id]) LIB[s.id] = s; } catch (e) { /* skip */ } }
  }
  if (!LIB[id]) throw new Error(`b8-14-meta: unknown source ${id}`);
  return JSON.parse(JSON.stringify(LIB[id]));
}

const S = {};
const spec = (s) => { S[s.id] = s; };

// activation rebuilt from the model's curves: each new muscle copies the curve of a model muscle in the same class
function remapActivation(m, oldMus, newMus) {
  const act = m.activation, out = {};
  const pick = (cls) => { const c = (oldMus[cls] || []).find((x) => act[x]); return c ? act[c] : null; };
  for (const cls of ['target', 'synergist', 'stabilizer']) for (const id of newMus[cls] || []) {
    if (out[id]) continue;
    const curve = act[id] || pick(cls) || pick('stabilizer') || [[0, 0.2], [m.timeline.duration, 0.2]];
    out[id] = JSON.parse(JSON.stringify(curve));
  }
  m.activation = out;
}

function build(s) {
  const m = load(s.model), e = m.exercise;
  e.id = s.id; e.name = s.name; e.aliases = s.aliases;
  const url = s.url, num = (url.match(/\/(\d+)-/) || [])[1];
  e.reference = { source: '', title: s.name, url, productRef: num, listing: LISTING, note: 'Reference used only to identify the movement. No outside media was downloaded, copied, saved or traced.' };
  for (const k of ['bodyPart', 'secondaryBodyParts', 'equipment', 'difficulty', 'mechanics', 'plane', 'laterality']) if (s[k] !== undefined) e[k] = s[k];
  if (s.muscles) {
    const old = e.muscles, nw = {};
    for (const k of Object.keys(s.muscles)) nw[k] = mus(s.muscles[k]);
    e.muscles = nw; remapActivation(m, old, nw);
    const notes = {}; for (const id of [...new Set(Object.values(nw).flat())]) { const base = id.replace(/_[rl]$/, ''); notes[id] = (s.notes && (s.notes[base] || s.notes[id])) || e.muscleNotes[id] || 'Steadies the body.'; }
    e.muscleNotes = notes;
  } else if (s.notes) for (const id of Object.keys(e.muscleNotes)) { const base = id.replace(/_[rl]$/, ''); if (s.notes[base]) e.muscleNotes[id] = s.notes[base]; }
  if (s.breathing) e.breathing = { pattern: s.breathing[0], cadence: s.breathing[1] };
  if (s.rx) Object.assign(e.prescription, s.rx);
  if (s.phases) { // full new timeline: [[id, label, start, end, breath, effort, cue]]; activation rebuilt (g3-meta.activation)
    const GM = require('./g3-meta'), ph = s.phases.map(([id, label, start, end, breath, ee, cue], i) => ({ id, label, start, end, breath, cue: `c${i + 1}`, e: ee, text: cue }));
    m.timeline.phases = ph.map(({ id, label, start, end, breath, cue }) => ({ id, label, start, end, breath, cue }));
    m.timeline.duration = s.phases[s.phases.length - 1][3];
    e.cues = ph.map((x) => ({ id: x.cue, phase: x.id, text: x.text }));
    m.activation = GM.activation(e.muscles, ph, s.level || {});
    for (const g of m.guides || []) { if (g.from != null) g.from = Math.min(g.from, m.timeline.duration); if (g.to != null) g.to = Math.min(g.to, m.timeline.duration); }
  }
  if (s.cues) e.cues.forEach((c, i) => { if (s.cues[i]) c.text = s.cues[i]; });
  if (s.labels) m.timeline.phases.forEach((p, i) => { if (s.labels[i]) p.label = s.labels[i]; });
  if (s.mistakes) e.mistakes = s.mistakes.map(([mistake, fix], i) => ({ id: `m${i + 1}`, mistake, fix }));
  if (s.safety) Object.assign(e.safety, s.safety);
  if (s.kinAll) e.kinematics = s.kinAll.map(([measure, norm, src]) => ({ measure, setup: '', peak: '', norm, sources: src || [] }));
  if (s.kin) for (const [measure, norm, src] of s.kin) {
    const row = e.kinematics.find((r) => r.measure === measure);
    if (row) { row.norm = norm; if (src) row.sources = src; } else e.kinematics.splice(Math.max(0, e.kinematics.length - 1), 0, { measure, setup: '', peak: '', norm, sources: src || [] });
  }
  for (const r of e.kinematics) { r.setup = ''; r.peak = ''; }
  const srcIds = s.sources || e.sources.filter((x) => x.id !== 'movement-reference').map((x) => x.id);
  e.sources = [{ id: 'movement-reference', title: `${s.name}, video (movement reference)`, url }, ...srcIds.map(source)];
  for (const r of e.kinematics) r.sources = (r.sources || []).filter((x) => srcIds.includes(x));
  if (s.guides) m.guides.forEach((g, i) => { if (s.guides[i]) g.label = s.guides[i]; });
  if (s.camera) Object.assign(m.camera, s.camera);
  if (s.measure) Object.assign(m.checks.measure, s.measure);
  if (s.planted) m.checks.plantedContacts = s.planted;
  if (s.still) m.checks.stillJoints = s.still;
  m.props = [];
  if (s.edit) s.edit(m);
  return m;
}
function writeOne(id) {
  const s = S[id]; if (!s) throw new Error(`b8-14-meta: no spec ${id}`);
  const txt = JSON.stringify(require('../clean-meta')(build(s)), null, 1);
  if (txt.includes(String.fromCharCode(0xa7))) throw new Error(`${id}: section symbol`);
  fs.writeFileSync(path.join(META, `${id}.json`), txt);
}
module.exports = { S, spec, build, writeOne, mus };
require('./b8-14-specs');
if (require.main === module) { const ids = process.argv.slice(2); for (const id of ids.length ? ids : Object.keys(S)) { writeOne(id); console.log(`meta ${id}`); } }
