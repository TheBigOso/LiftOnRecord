// Batch 8 package b8-46: metadata derivation for the b8-46 modules. Each module's meta (build/meta/<id>.json) is derived
// from the closest existing module's meta (same timeline phase ids as the author it reuses): the reference, names, aliases,
// cues, mistakes and other text are replaced; the kinematics measured rows are cleared for the author to fill. Literature
// stays whatever the source meta already cites (sources already used in the repo). movement reference links are movement
// references only (the pages could not be read here).
const fs = require('fs'), path = require('path');
const META = path.join(__dirname, '../meta');
const load = (id) => JSON.parse(fs.readFileSync(path.join(META, `${id}.json`), 'utf8'));
const both = (...ids) => ids.flatMap((i) => (i === 'core' ? ['core'] : [`${i}_r`, `${i}_l`]));

// o: { id, name, url, aliases, interp, cues: [text per phase in order] | {phaseId: text}, phases: [[id, label, dur, breath, cue]] (replace
// the timeline), mistakes: [[m, fix]], kin: [[measure, norm]] (replace rows), muscleNotes, safety, prescription, camera, mod(m) }
function derive(src, o) {
  const m = load(src), e = m.exercise;
  e.id = o.id; e.name = o.name; e.aliases = o.aliases;
  const productRef = (o.url.match(/\/(\d+)-/) || [])[1], gif = /animated-gifs/.test(o.url);
  e.reference = { source: '', productRef, title: o.name, url: o.url,
    listing: `${gif ? 'Animated GIF' : 'Video'} (movement reference only; the page could not be read from the authoring environment (the proxy refuses the page), so the movement follows the exercise name and standard coaching${o.interp ? `; ${o.interp}` : ''})`, note: '' };
  e.sources = [{ id: 'movement-reference', title: `${o.name}, ${gif ? 'animated GIF' : 'video'} (movement reference)`, url: o.url }, ...(e.sources || []).filter((s) => s.id !== 'movement-reference')];
  for (const k of ['type', 'bodyPart', 'secondaryBodyParts', 'equipment', 'difficulty', 'mechanics', 'plane', 'laterality', 'authoredSide', 'breathing']) if (o[k] !== undefined) e[k] = o[k];
  if (o.prescription) Object.assign(e.prescription, o.prescription);
  if (o.phases) {
    let t = 0;
    m.timeline.phases = o.phases.map(([id, label, dur, breath], i) => { const p = { id, label, start: +t.toFixed(2), end: +(t + dur).toFixed(2), breath, cue: `c${i + 1}` }; t += dur; return p; });
    m.timeline.duration = +t.toFixed(2);
    e.cues = o.phases.map((p, i) => ({ id: `c${i + 1}`, phase: p[0], text: p[4] }));
  } else if (o.cues) {
    const ph = m.timeline.phases;
    e.cues = ph.map((p, i) => ({ id: p.cue || `c${i + 1}`, phase: p.id, text: Array.isArray(o.cues) ? o.cues[i] : (o.cues[p.id] || (e.cues.find((c) => c.phase === p.id) || {}).text) }));
    ph.forEach((p, i) => { p.cue = e.cues[i].id; if (o.labels && o.labels[i]) p.label = o.labels[i]; });
  }
  if (o.mistakes) e.mistakes = o.mistakes.map(([mistake, fix], i) => ({ id: `m${i + 1}`, mistake, fix }));
  if (o.kin) e.kinematics = o.kin.map(([measure, norm, sources = []]) => ({ measure, setup: '', peak: '', norm, sources }));
  else for (const k of e.kinematics) { k.setup = ''; k.peak = ''; }
  if (o.safety) Object.assign(e.safety, o.safety);
  if (o.muscleNotes) Object.assign(e.muscleNotes, o.muscleNotes);
  if (o.camera) m.camera = o.camera;
  if (o.mod) o.mod(m);
  rescaleActivation(m);
  return m;
}
// keep activation curves inside the (possibly new) duration and phases
function rescaleActivation(m) {
  const D = m.timeline.duration;
  for (const k of Object.keys(m.activation || {})) {
    const c = m.activation[k]; const last = c[c.length - 1][0];
    if (Math.abs(last - D) > 1e-6 && last > 0) m.activation[k] = c.map(([t, v]) => [+(t * D / last).toFixed(2), v]).filter((p, i, a) => i === 0 || p[0] > a[i - 1][0]);
  }
}
function write(m) { const f = path.join(META, `${m.exercise.id}.json`); fs.writeFileSync(f, JSON.stringify(require('../clean-meta')(m), null, 1) + '\n'); return f; }
// derive + write when run as a script for one spec module (build/meta-src/...) is not needed: authors call meta(id)
// add a muscle to a group with an activation curve copied from another muscle (scaled)
function addMuscle(m, group, id, from, k = 1) {
  const e = m.exercise; if (!e.muscles[group].includes(id)) e.muscles[group].push(id);
  m.activation[id] = m.activation[from].map(([t, v]) => [t, +Math.min(1, v * k).toFixed(3)]);
}
function moveMuscle(m, id, to) { const g = m.exercise.muscles; for (const k of ['target', 'synergist', 'stabilizer']) g[k] = (g[k] || []).filter((x) => x !== id); g[to].push(id); }
// a literature source already used in the repo, by id
let SRC = null;
function src(id) {
  if (!SRC) { SRC = {}; for (const f of fs.readdirSync(META)) { try { for (const s of JSON.parse(fs.readFileSync(path.join(META, f), 'utf8')).exercise.sources || []) if (s.id !== 'movement-reference' && !SRC[s.id]) SRC[s.id] = s; } catch (e) { /* skip */ } } }
  if (!SRC[id]) throw new Error(`unknown source ${id}`); return SRC[id];
}
module.exports = { derive, write, load, both, addMuscle, moveMuscle, src };
