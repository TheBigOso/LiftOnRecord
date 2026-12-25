// Batch 8 package b8-28: metadata helpers for the b8-28 modules (build/meta/<id>.json).
//  - derive(model, s): copies the meta of the closest existing module (same phase ids, so its author machinery can be
//    reused), replaces the identity, reference, text and timeline; activation curves and guide windows are re-timed
//    piecewise from the model's phase boundaries to the new ones.
//  - fresh(s): a new meta from a spec, through build/families/b7-38-meta.js build() (imported, not edited).
// The outside reference is a movement reference only: the pages could not be read here (the proxy refuses the site), so each movement
// follows the exercise name and standard coaching. Literature only from sources already used in the repo.
const fs = require('fs'), path = require('path');
const META = path.join(__dirname, '../meta');
const B38 = require('./b7-38-meta');

const LISTING = 'Video (movement reference only); the page could not be read here (the proxy refuses the site), so the movement follows the exercise name and standard coaching';
const clone = (o) => JSON.parse(JSON.stringify(o));
// every source already used in the repo, by id
const SRC = (() => {
  const out = {};
  for (const f of fs.readdirSync(META)) { try { const m = JSON.parse(fs.readFileSync(path.join(META, f), 'utf8')); for (const s of m.exercise.sources || []) if (s.id && s.id !== 'movement-reference' && !out[s.id]) out[s.id] = s; } catch (e) { /* skip */ } }
  return out;
})();
for (const [k, v] of Object.entries(SRC)) if (!B38.SRC[k]) B38.SRC[k] = v;   // in-memory only: lets fresh() cite them

const ref = (s) => { const productRef = (s.url.match(/videos\/(\d+)-/) || [])[1]; return { productRef, reference: { source: '', productRef, title: s.name, url: s.url, listing: LISTING, note: '' }, gv: { id: 'movement-reference', title: `${s.name}, video (movement reference; page not readable here)`, url: s.url } }; };

function retimer(oldPh, newPh) {
  const a = [0, ...oldPh.map((p) => p.end)], b = [0, ...newPh.map((p) => p.end)];
  return (t) => { for (let i = 1; i < a.length; i++) if (t <= a[i] + 1e-9) { const f = a[i] === a[i - 1] ? 0 : (t - a[i - 1]) / (a[i] - a[i - 1]); return +(b[i - 1] + f * (b[i] - b[i - 1])).toFixed(3); } return b[b.length - 1]; };
}

// s: { id, name, url, aliases, ex: {exercise field overrides}, phases: [[label, dur, breath, cue]] (same count as the
//      model; ids kept), mistakes: [[m, fix]], kin: [[measure, norm, sources]], sources: [ids], mod(m) }
function derive(model, s) {
  const m = clone(JSON.parse(fs.readFileSync(path.join(META, `${model}.json`), 'utf8')));
  const e = m.exercise, R = ref(s);
  e.id = s.id; e.name = s.name; e.aliases = s.aliases || []; e.reference = R.reference;
  if (s.ex) Object.assign(e, clone(s.ex));
  if (s.mistakes) e.mistakes = s.mistakes.map(([mistake, fix], i) => ({ id: `m${i + 1}`, mistake, fix }));
  if (s.kin) { const old = e.kinematics || []; e.kinematics = s.kin.map(([measure, norm, src, setup, peak]) => { const o = old.find((k) => k.measure === measure) || {}; return { measure, setup: setup ?? o.setup ?? '', peak: peak ?? o.peak ?? '', norm, sources: src || [] }; }); }
  const srcIds = s.sources || e.sources.filter((x) => x.id !== 'movement-reference').map((x) => x.id);
  e.sources = [R.gv, ...srcIds.map((k) => { if (!SRC[k]) throw new Error(`${s.id}: unknown source ${k}`); return SRC[k]; })];
  if (s.phases) {
    const old = m.timeline.phases;
    if (s.phases.length !== old.length) throw new Error(`${s.id}: ${s.phases.length} phases, model has ${old.length}`);
    let t = 0; const cues = [];
    const ph = old.map((p, i) => {
      const [label, dur, breath, text] = s.phases[i];
      let c = cues.find((x) => x.text === text); if (!c) { c = { id: `c${cues.length + 1}`, phase: p.id, text }; cues.push(c); }
      const q = { id: p.id, label, start: +t.toFixed(3), end: +(t + dur).toFixed(3), breath, cue: c.id }; t += dur; return q;
    });
    const rt = retimer(old, ph);
    for (const k of Object.keys(m.activation)) { const seen = new Set(); m.activation[k] = m.activation[k].map(([tt, v]) => [rt(tt), v]).filter(([tt]) => (seen.has(tt) ? false : seen.add(tt))); }
    for (const g of m.guides || []) { if (g.from != null) g.from = rt(g.from); if (g.to != null) g.to = rt(g.to); }
    m.timeline.phases = ph; m.timeline.duration = +t.toFixed(3); e.cues = cues;
  }
  if (s.mod) s.mod(m);
  const txt = JSON.stringify(require('../clean-meta')(m), null, 1);
  if (txt.includes('§')) throw new Error(`section symbol in ${s.id}`);
  fs.writeFileSync(path.join(META, `${s.id}.json`), txt + '\n');
  return m;
}

function fresh(s) { const m = B38.build(s); fs.writeFileSync(path.join(META, `${s.id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1) + '\n'); return m; }

module.exports = { derive, fresh, SRC, LISTING, MAT: B38.MAT, CAMERA: B38.CAMERA };

// Muscle-up family spec (fresh meta through b7-38-meta build): phases and tracks vary per variant.
const MU_MUSCLES = { target: ['lats_r', 'lats_l', 'triceps_r', 'triceps_l'], synergist: ['biceps_r', 'biceps_l', 'pec_r', 'pec_l', 'post_deltoid_r', 'post_deltoid_l', 'ant_deltoid_r', 'ant_deltoid_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'forearm_flexors_r', 'forearm_flexors_l'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'serratus_r', 'serratus_l', 'hip_flexors_r', 'hip_flexors_l'] };
const MU_ACT = { lats: [0.08, 0.8, 'pull'], biceps: [0.06, 0.7, 'pull'], post_deltoid: [0.05, 0.45, 'pull'], rhomboids_midtrap: [0.06, 0.5, 'pull'], forearm_flexors: [0.3, 0.75, 'w'], triceps: [0.05, 0.85, 'press'], pec: [0.05, 0.6, 'press'], ant_deltoid: [0.05, 0.6, 'press'], core: [0.15, 0.55, 'w'], obliques: [0.08, 0.35, 'w'], serratus: [0.06, 0.4, 'press'], hip_flexors: [0.06, 0.4, 'w'] };
function muSpec(s) {
  const act = {}; for (const [m, v] of Object.entries(MU_ACT)) for (const side of m === 'core' ? [''] : ['_r', '_l']) act[m + side] = v;
  return Object.assign({
    bodyPart: 'Back (lats) and arms (triceps)', secondary: ['Chest (lower pectorals)', 'Arms (biceps)', 'Shoulders', 'Core'], equipment: ['Pull-up bar'], difficulty: 'Advanced',
    mechanics: 'Compound (pull-up, transition over the bar, straight-bar dip)', plane: 'Sagittal', laterality: 'Bilateral', side: 'bilateral',
    muscles: MU_MUSCLES, act,
    notes: { lats_r: 'Pull the body up to the bar (pull-up phase, Youdas 2010).', lats_l: 'Pull the body up to the bar (pull-up phase, Youdas 2010).', triceps_r: 'Press the body up from the bottom of the dip to straight arms (bar dips, McKenzie 2022).', triceps_l: 'Press the body up from the bottom of the dip to straight arms (bar dips, McKenzie 2022).', pec_r: 'Lower chest helps press out of the dip.', pec_l: 'Lower chest helps press out of the dip.', forearm_flexors_r: 'Hold the grip as the wrists roll over the bar.', forearm_flexors_l: 'Hold the grip as the wrists roll over the bar.' },
    mistakes: [['Pulling only to the chin', 'Pull higher, to the lower chest, before turning over the bar.'], ['Elbows flaring wide in the transition', 'Keep the bar close and turn the elbows back quickly.'], ['Kicking and swinging to get over', 'Use a strict pull; a small hip drive at most.'], ['Dropping into the bottom of the dip', 'Control the dip; shoulders stay above the elbows.']],
    kin: [['Pull', 'Pull from a dead hang until the bar reaches the lower chest (clinical opinion; pull-up EMG, Youdas 2010)', ['youdas2010']], ['Transition', 'Wrists roll over the bar, the chest passes over it into the bottom of a straight-bar dip (clinical opinion)'], ['Press', 'Straight-bar dip to straight-arm support (McKenzie 2022)', ['mckenzie2022']], ['Grip', 'Overhand, a little wider than the shoulders (clinical opinion)'], ['Tempo', s.tempoNorm]],
    sources: ['youdas2010', 'mckenzie2022', 'lehman2004'],
    safety: { cautions: ['Advanced: needs strong pull-ups (about 10 strict) and straight-bar dips first.', 'Shoulder or elbow pain in the transition or the dip: stop.'], modify: ['Band-assisted muscle-up (band looped over the bar).', 'Low-bar muscle-up with the feet on the floor.'], regressions: ['Chest-to-bar pull-ups.', 'Straight-bar dips.', 'Negative muscle-ups.'], progressions: ['Slow muscle-ups.', 'Weighted muscle-ups.'] },
    camera: { default: 'threeQuarter', presets: { threeQuarter: { yaw: 40, pitch: 8, label: '3/4' }, front: { yaw: 90, pitch: 6, label: 'Front' }, side: { yaw: 10, pitch: 4, label: 'Side' }, back: { yaw: -120, pitch: 10, label: 'Back' }, top: { yaw: 70, pitch: 60, label: 'Top' } } },
    props: [],
    checks: { plantedContacts: [], stillJoints: [], measure: { name: 'rootTravel', min: 0, max: 0 } },
  }, s);
}
module.exports.muSpec = muSpec;
