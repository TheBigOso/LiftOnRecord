// Batch 8, package b8-40: metadata generator. Each spec derives build/meta/<id>.json from the meta of the closest
// existing module (b7-12.js derive: same phases, timeline, activation and checks), then rewrites the names, the movement reference
// reference, equipment, cues, mistakes and whatever else differs. The outside reference is a movement reference only (the pages could
// not be read here; movements from the names and standard coaching). The authors fill the measured kinematics rows.
// Run `node build/families/b8-40-meta.js [id ...]`.
const fs = require('fs');
const path = require('path');
const { derive } = require('./b7-12');
const META = path.join(__dirname, '../meta');
const STOP = 'Stop if sharp pain, numbness, tingling or giving-way occurs.';
const ILLU = 'Muscle glow colours and activation curves are illustrative, not measured EMG.';
const cues = (ph, texts) => texts.map((t, i) => ({ id: `c${i + 1}`, phase: ph[i], text: t }));
const mist = (list) => list.map(([a, b], i) => ({ id: `m${i + 1}`, mistake: a, fix: b }));
const P5 = ['setup', 'lower', 'bottom', 'press', 'reset'];

const SPECS = require('./b8-40-specs');

function write(id) {
  const [baseId, over] = SPECS[id];
  const base = JSON.parse(fs.readFileSync(path.join(META, `${baseId}.json`), 'utf8'));
  const o = Object.assign({}, over);
  if (o.mistakeList) { o.mistakes = mist(o.mistakeList); delete o.mistakeList; }
  const extraTop = o.extraTop; delete o.extraTop;
  const curve = o.curve; delete o.curve;
  if (o.phases) { // [[id, label, seconds, breath], ...] -> timeline (cues c1.. in order)
    let t = 0; const ph = o.phases.map(([pid, label, sec, breath], i) => { const p = { id: pid, label, start: +t.toFixed(2), end: +(t + sec).toFixed(2), breath, cue: `c${i + 1}` }; t += sec; return p; });
    o.top = Object.assign({}, o.top || {}, { timeline: Object.assign({}, base.timeline, { duration: +t.toFixed(2), phases: ph }), guides: [] });
    if (!o.cuePhases) o.cuePhases = ph.map((p) => p.id);
    delete o.phases;
  }
  if (o.cueList) { o.cues = cues(o.cuePhases || base.timeline.phases.map((p) => p.id), o.cueList); delete o.cueList; delete o.cuePhases; }
  const notes = o.muscleNotes; delete o.muscleNotes;
  const m = derive(baseId, id, o);
  // muscle notes: keep the base notes (keyed by muscle without side) for muscles still listed, then the spec's own
  const listed = new Set(Object.values(m.exercise.muscles).flat().map((k) => k.replace(/_[rl]$/, '')));
  const mn = {};
  for (const [k, v] of Object.entries(base.exercise.muscleNotes || {})) if (listed.has(k.replace(/_[rl]$/, ''))) mn[k] = v;
  Object.assign(mn, notes || {});
  m.exercise.muscleNotes = mn;
  if (m.exercise.safety && m.exercise.safety.cautions) {
    const c = m.exercise.safety.cautions; for (const s of [STOP, ILLU]) if (!c.includes(s)) c.push(s);
  }
  if (curve) { // illustrative activation: one intensity curve [[t, v]] scaled by muscle class
    const f = { target: 1, synergist: 0.6, stabilizer: 0.3 }; m.activation = {};
    for (const [cls, list] of Object.entries(m.exercise.muscles)) if (f[cls]) for (const k of list) m.activation[k] = curve.map(([t, v]) => [t, +(v * f[cls]).toFixed(2)]);
  }
  if (extraTop) Object.assign(m, extraTop(m));
  fs.writeFileSync(path.join(META, `${id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1));
  return m;
}
module.exports = { write, cues, mist, P5, STOP, ILLU };
if (require.main === module) {
  const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(SPECS);
  for (const id of ids) { write(id); console.log('meta', id); }
}
