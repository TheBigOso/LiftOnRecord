// Batch 8 package b8-41: metadata helper. Each b8-41 module's meta is derived from the meta of the closest existing module
// (same timeline phases, so the author's keyframe logic matches), with the identity, reference, cues, mistakes, muscles and
// kinematics rows replaced. `derive(baseId, spec)` returns the meta object; `write(baseId, spec)` writes build/meta/<id>.json.
// Literature only from sources already in the repo (g3-meta.js source(), copied by id). movement reference pages are a movement
// reference only: they could not be read from this environment, so each movement follows the exercise name and standard
// coaching.
const fs = require('fs');
const path = require('path');
const G = require('./g3-meta');
const META = path.join(__dirname, '../meta');
const clone = (o) => JSON.parse(JSON.stringify(o));

function refOf(url, title) {
  const n = (url.match(/\/(\d+)-/) || [])[1], gif = /animated-gifs/.test(url), kind = gif ? 'Animated GIF' : 'Video';
  return {
    reference: { source: '', productRef: n, title, url, listing: `${kind} (title and number from the catalog listing; the page could not be read from this environment, so the movement follows the exercise name and standard coaching)`, note: '' },
    source: { id: 'movement-reference', title: `${title}, ${gif ? 'animated GIF' : 'video'} (movement reference)`, url },
  };
}

// spec: { id, name, url, aliases, bodyPart?, secondary?, equipment?, difficulty?, mechanics?, plane?, laterality?, side?,
//   muscles? ({target, synergist, stabilizer, lengthened} with 'x*' shorthand), notes? {muscle: text} (merged; replaces
//   all when muscles given), breathing? [pattern, cadence], rx? {..} (merged), cues? {phaseId: text}, labels? {phaseId:
//   label}, mistakes? [[m, f]], kin? [[measure, norm, [src]]] (replaces), sources? [ids],
// phases? [[id, label, start, end, breath, effort, cue]] (replaces timeline, cues, activation), safety? {..} (merged per key), camera?, checks? (merged), timeline? (phase times: {phaseId: [start, end]}) }
function derive(baseId, s) {
  const m = clone(JSON.parse(fs.readFileSync(path.join(META, `${baseId}.json`), 'utf8')));
  const e = m.exercise, r = refOf(s.url, s.name);
  e.id = s.id; e.name = s.name; e.aliases = s.aliases || []; e.reference = r.reference;
  for (const k of ['bodyPart', 'difficulty', 'mechanics', 'plane', 'laterality', 'type']) if (s[k] != null) e[k] = s[k];
  if (s.secondary) e.secondaryBodyParts = s.secondary;
  if (s.equipment) e.equipment = s.equipment;
  if (s.side) e.authoredSide = s.side;
  if (s.muscles) {
    const old = e.muscles, oldAct = m.activation, nm = {};
    for (const c of ['target', 'synergist', 'stabilizer', 'lengthened']) if (s.muscles[c]) nm[c] = G.mus(s.muscles[c]);
    const act = {};
    for (const c of ['target', 'synergist', 'stabilizer']) for (const id of nm[c] || []) {
      if (act[id]) continue;
      const src = (old[c] || []).includes(id) ? id : (old[c] || [])[0] || Object.keys(oldAct)[0];
      act[id] = clone(oldAct[src] || oldAct[Object.keys(oldAct)[0]]);
    }
    e.muscles = nm; m.activation = act;
    const notes = {};
    const all = new Set([...(nm.target || []), ...(nm.synergist || []), ...(nm.stabilizer || [])].map((x) => x.replace(/_[rl]$/, '')));
    for (const [k, v] of Object.entries(e.muscleNotes || {})) { const b = k.replace(/_[rl]$/, ''); if (all.has(b)) notes[k] = v; }
    e.muscleNotes = notes;
  }
  if (s.notes) for (const [k, v] of Object.entries(s.notes)) for (const id of G.mus([k])) e.muscleNotes[id] = v;
  if (s.breathing) e.breathing = { pattern: s.breathing[0], cadence: s.breathing[1] };
  if (s.rx) Object.assign(e.prescription, s.rx);
  if (s.cues) for (const c of e.cues) if (s.cues[c.phase]) c.text = s.cues[c.phase];
  if (s.labels) for (const p of m.timeline.phases) if (s.labels[p.id]) p.label = s.labels[p.id];
  if (s.timeline) for (const p of m.timeline.phases) if (s.timeline[p.id]) [p.start, p.end] = s.timeline[p.id];
  if (s.duration) m.timeline.duration = s.duration;
  if (s.phases) {
    // full phase list [[id, label, start, end, breath, effort, cueText]]: timeline, cues and activation rebuilt
    const ph = s.phases.map(([id, label, start, end, breath, eff, text], i) => ({ id, label, start, end, breath, cue: `c${i + 1}`, e: eff, text }));
    m.timeline.phases = ph.map(({ id, label, start, end, breath, cue }) => ({ id, label, start, end, breath, cue }));
    m.timeline.duration = ph[ph.length - 1].end;
    e.cues = ph.map((x) => ({ id: x.cue, phase: x.id, text: x.text }));
    m.activation = G.activation(e.muscles, ph, s.level || {});
  }
  if (s.mistakes) e.mistakes = s.mistakes.map(([a, b], i) => ({ id: `m${i + 1}`, mistake: a, fix: b }));
  if (s.sources) e.sources = [r.source, ...s.sources.map(G.source)];
  else e.sources = [r.source, ...e.sources.filter((x) => x.id !== 'movement-reference')];
  const have = new Set(e.sources.map((x) => x.id));
  if (s.kin) e.kinematics = s.kin.map(([measure, norm, src = []]) => ({ measure, setup: '', peak: '', norm, sources: src }));
  else for (const k of e.kinematics) { k.setup = ''; k.peak = ''; }
  for (const k of e.kinematics) for (const id of k.sources) if (!have.has(id)) throw new Error(`${s.id}: kinematics source ${id} not in sources`);
  if (s.safety) for (const [k, v] of Object.entries(s.safety)) e.safety[k] = v;
  if (!e.safety.cautions.some((c) => /EMG/.test(c))) e.safety.cautions.push('Muscle glow colours and activation curves are illustrative, not measured EMG.');
  if (s.camera) m.camera = typeof s.camera === 'string' ? Object.assign(clone(m.camera), { default: s.camera }) : s.camera;
  if (s.checks) Object.assign(m.checks, s.checks);
  if (s.checks && s.checks.measure) m.checks.measure = Object.assign({}, m.checks.measure, s.checks.measure);
  const txt = JSON.stringify(require('../clean-meta')(m), null, 1);
  if (txt.includes(String.fromCharCode(0xa7))) throw new Error(`${s.id}: section symbol`);
  return m;
}
function write(baseId, s) { const m = derive(baseId, s); fs.writeFileSync(path.join(META, `${s.id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1)); return m; }

module.exports = { derive, write, refOf };
