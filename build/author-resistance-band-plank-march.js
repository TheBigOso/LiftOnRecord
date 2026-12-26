// Resistance Band Plank March:
// high plank on a mat with a mini band looped around both feet (just above the
// ankles): hands under the shoulders (planted), arms straight, body in one line on the balls of the feet. Slowly march the
// right knee in toward the chest against the band, pause, and set the foot back on its mat point; then the left. The hips
// stay level with only a small rise while a knee is in. Built like author-plank-leg-lift-mountain-climber.js (b7-37
// highPlank: the moving leg's contact goes to weight 0 and its channels at the planted keys are the IK-fitted ones; the
// body re-solved on the hands for the small hip rise) with a slow march instead of the lift and swing; band:
// GA.bandLoop around the ankles (src/gear/attach.js). Bilateral, alternating.
const L = require('./lib');
const { V, r1, clone } = L;
const X = require('./families/b8-38');
const C = require('./families/core-a');
const F = require('./families/b6-20');
const K = require('./families/b7-37');
const GA = require('./families/gear-attach');
const G = require('./families/gear-g3attach');

const muscles = { target: ['hip_flexors_r', 'hip_flexors_l', 'core'], synergist: ['quads_r', 'quads_l', 'obliques_r', 'obliques_l', 'serratus_r', 'serratus_l'], stabilizer: ['ant_deltoid_r', 'ant_deltoid_l', 'triceps_r', 'triceps_l', 'pec_r', 'pec_l', 'glute_med_r', 'glute_med_l', 'glute_max_r', 'glute_max_l'] };
const P = X.phased([
  ['setup', 'High plank, band on', 0.6, 'natural', 0.3, 'Loop a mini band around both feet. High plank: hands under the shoulders, arms straight, body in one line on the balls of the feet.'],
  ['right', 'Right knee in', 2.2, 'exhale', 0.9, 'Slowly draw the right knee in toward the chest against the band, pause, and set the foot back down; hips level.'],
  ['left', 'Left knee in', 2.2, 'exhale', 0.9, 'Same with the left knee; keep the shoulders over the hands.'],
  ['reset', 'Plank', 0.4, 'natural', 0.3, 'Hold the plank line and repeat.'],
], muscles, { hip_flexors: 0.75, core: 0.6 });
const meta = X.mkMeta('plank-leg-lift-mountain-climber', {
  id: 'resistance-band-plank-march', name: 'Resistance Band Plank March', url: X.GV(14520, 'resistance-band-plank-march-female'),
  aliases: ['Banded plank march', 'Mini band plank knee drive', 'Slow banded mountain climber'],
  exercise: { muscles, bodyPart: 'Thighs (hip flexors)', secondaryBodyParts: ['Waist (core)'], equipment: ['Resistance band (mini loop around the feet)', 'Mat'], mechanics: 'Plank hold with alternating hip flexion against a band', laterality: 'Alternating legs', difficulty: 'Intermediate' },
  cues: P.cues, timeline: P.timeline, activation: P.activation,
  mistakes: [
    ['Hips piking up as the knee comes in', 'Keep the hips level; only a small rise is fine.'],
    ['Hips sagging', 'Brace and squeeze the glutes; body in one line.'],
    ['Shoulders drifting behind the hands', 'Shoulders stay over the wrists.'],
    ['Rushing (turning it into a mountain climber)', 'Slow march: about 1 s in, a pause, 1 s back.'],
  ],
  kinematics: [
    { measure: 'Hip flexion', setup: '', peak: '', norm: 'Knee drawn in toward the chest, hip about 90 degrees or more (clinical opinion)', sources: [] },
    { measure: 'Pelvis', setup: '', peak: '', norm: 'Level; small rise only (clinical opinion)', sources: [] },
    { measure: 'Band', setup: '', peak: '', norm: 'Mini loop around the feet; tension grows as the knee comes in (clinical opinion)', sources: [] },
    { measure: 'Tempo', setup: '', peak: '', norm: 'Slow march (clinical opinion)', sources: [] },
  ],
  muscleNotes: {
    hip_flexors_r: 'Draw the knee in against the band (clinical opinion).', hip_flexors_l: 'Draw the knee in against the band (clinical opinion).',
    core: 'Holds the plank line while one foot is off the floor (clinical opinion).', quads_r: 'Rectus femoris helps flex the hip (clinical opinion).', quads_l: 'Rectus femoris helps flex the hip (clinical opinion).',
    obliques_r: 'Resist the trunk rotating when one foot lifts (clinical opinion).', obliques_l: 'Resist the trunk rotating when one foot lifts (clinical opinion).',
    serratus_r: 'Keeps the shoulder blade on the rib cage (clinical opinion).', serratus_l: 'Keeps the shoulder blade on the rib cage (clinical opinion).',
    ant_deltoid_r: 'Holds the arm under the shoulder (clinical opinion).', ant_deltoid_l: 'Holds the arm under the shoulder (clinical opinion).',
    triceps_r: 'Keeps the elbow straight (clinical opinion).', triceps_l: 'Keeps the elbow straight (clinical opinion).',
    pec_r: 'Steadies the shoulder (clinical opinion).', pec_l: 'Steadies the shoulder (clinical opinion).',
    glute_med_r: 'Keeps the pelvis level on the supporting leg (clinical opinion).', glute_med_l: 'Keeps the pelvis level on the supporting leg (clinical opinion).',
    glute_max_r: 'Keeps the hips from sagging (clinical opinion).', glute_max_l: 'Keeps the hips from sagging (clinical opinion).',
  },
  guides: [{ id: 'kneePath', kind: 'path', joint: 'knee_r', from: 0.6, to: 1.7, label: 'Right knee draws in toward the chest' }],
  checks: { stillJoints: [], plantedContacts: ['arm_r', 'arm_l'], measure: { name: 'hipFlexion', min: 0, max: 0 }, floorTolerance: 0.5 },
  safety: { cautions: ['Stop if you feel sharp low-back, wrist or shoulder pain.', 'Check the band for nicks before use; a snapping band can sting.'], regressions: ['Plank march without the band.', 'Incline plank march with the hands on a bench.'], progressions: ['Stronger band.', 'Longer pause with the knee in.', 'Faster mountain climber against the band.'] },
});

const HPk = K.highPlank();
const { plank0, contacts, HT } = HPk;
const W0 = L.fk(plank0, contacts);
const lineHip = plank0.ch.hip_r.flex;
const ARM = ['r', 'l'].map((s) => V.len(V.sub(W0[`shoulder_${s}`].p, HT[s])));
const LEGLEN = V.len(L.rig.byId.knee_r.offset) + V.len(L.rig.byId.ankle_r.offset);
const arms = (W) => ['r', 'l'].map((s, i) => (V.len(V.sub(W[`shoulder_${s}`].p, HT[s])) - ARM[i]) * 6);
const bodyCache = {};
function bodyUp(s, dh) {
  const key = `${s}${dh}`; if (bodyCache[key]) return bodyCache[key];
  if (!dh) return plank0;
  const o = s === 'r' ? 'l' : 'r', seed = clone(plank0); seed.ik[`leg_${s}`].weight = 0;
  const P0y = W0.pelvis.p[1];
  const b = K.bodySolve(seed, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [arms, (W) => [(W.pelvis.p[1] - P0y - dh) * 2], (W) => [Math.max(0, V.len(V.sub(W[`hip_${o}`].p, HPk.AT[o])) - LEGLEN + 1.5) * 6], (W) => [(W.shoulder_r.p[0] - HT.r[0]) * 0.2]], contacts).pose;
  const f = K.fitArmLim(K.fitArmLim(b, 'r', contacts), 'l', contacts); delete f.__fitCost;
  return (bodyCache[key] = f);
}
function leg(s, hip, knee, dorsi, w = 0, dh = 0) {
  const base = bodyUp(s, dh);
  const q = clone(base), h0 = plank0.ch[`hip_${s}`];
  q.ch[`hip_${s}`] = { flex: r1(hip), abd: r1(h0.abd || 0), rot: r1(h0.rot || 0) }; q.ch[`knee_${s}`] = { flex: r1(knee) }; q.ch[`ankle_${s}`] = { dorsi: r1(dorsi) };
  q.ik = clone(base.ik); q.ik[`leg_${s}`].weight = w; return q;
}
const k0 = plank0.ch.knee_r.flex, a0 = plank0.ch.ankle_r.dorsi;
const KD = +(process.env.KD || 88), KK = +(process.env.KK || 112), DH = +(process.env.DH || 6);
const side = (s) => ({
  peel: leg(s, lineHip + 4, k0 + 14, a0 - 6), half: leg(s, (lineHip + KD) / 2, (k0 + KK) / 2 + 10, -16, 0, DH * 0.5), in: leg(s, KD, KK, -18, 0, DH), inH: leg(s, KD + 2, KK + 2, -18, 0, DH),
  back: leg(s, (lineHip + KD) / 2, (k0 + KK) / 2 + 12, -14, 0, DH * 0.5), touch: leg(s, lineHip + 2, k0 + 8, a0 - 2),
});
const Rr = side('r'), Ll = side('l'), poses = { plank: plank0 };
for (const [n, p] of Object.entries(Rr)) poses[`r_${n}`] = p;
for (const [n, p] of Object.entries(Ll)) poses[`l_${n}`] = p;
const T = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const seq = (s, ph) => { const a = ph.start, d = ph.end - ph.start; return [['peel', 0.06], ['half', 0.24], ['in', 0.42], ['inH', 0.56], ['back', 0.74], ['touch', 0.9]].map(([n, f]) => [`${s}_${n}`, a + d * f]).concat([['plank', ph.end]]); };
const keyframes = K.keysFrom([['plank', 0], ['plank', T.right.start], ...seq('r', T.right), ...seq('l', T.left), ['plank', T.reset.end]]);
const ex = C.buildModule(meta, poses, keyframes, contacts);
const band = GA.bandLoop({ where: 'ankles', id: 'miniband' });
ex.props = (ex.props || []).concat([band]);
const Bp = G.bandProbe(band);
let footMin = 1e9, bodyGap = 1e9;
const LEG = (s) => [`thigh_${s}`, `shank_${s}`, `calf_${s}`, `foot_${s}`, `quad_${s}`], BODY = ['chest', 'abdomen', 'ribcage', 'upperarm_r', 'upperarm_l', 'forearm_r', 'forearm_l'];
{ const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 300; i++) { const pz = tl.pose((tl.duration * i) / 300), W = L.R.evalPose(L.rig, pz, ex.contacts); Bp.probe(W); for (const s of ['r', 'l']) if (pz.ik[`leg_${s}`].weight < 0.999) { footMin = Math.min(footMin, C.minOf(W, [`foot_${s}`, `shank_${s}`])); bodyGap = Math.min(bodyGap, F.shapeGap(W, LEG(s), BODY.filter((x) => L.rig.shapes.some((y) => y.id === x))).d); } } }
const Wi = L.fk(poses.r_in, contacts), set = (p, f, v) => X.setKin(ex, p, f, v);
set('Hip flexion', 'setup', `≈${Math.round(lineHip)}° in the plank line`); set('Hip flexion', 'peak', `≈${KD}° with the knee in (knee ≈${KK}°)`);
set('Pelvis', 'setup', 'Level, body in one line'); set('Pelvis', 'peak', `Rises about ${DH} cm while a knee is in`);
set('Band', 'setup', `Around both feet (${Math.round(Bp.gap[0])} cm between the ankles)`); set('Band', 'peak', `Stretched to ${Math.round(Bp.gap[1])} cm with the knee in`);
set('Tempo', 'setup', 'Plank 0.6 s'); set('Tempo', 'peak', 'Per leg: about 0.9 s in, 0.3 s pause, 0.9 s back');
K.finish('resistance-band-plank-march', ex, { extra: () => [footMin < -0.3 && `moving foot below the mat ${footMin.toFixed(1)}`, bodyGap < -0.5 && `knee into the body ${bodyGap.toFixed(1)}`, Bp.clear < -0.5 && `legs overlap inside the band ${Bp.clear.toFixed(1)}`] });
console.log('  footMin', footMin.toFixed(1), 'bodyGap', bodyGap.toFixed(1), 'band', G.fmt(Bp.gap), Bp.clear.toFixed(1), 'knee in', Math.round(require('./families/hips').kneeOf(Wi, 'r')));
