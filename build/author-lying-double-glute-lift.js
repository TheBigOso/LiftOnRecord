// Lying Double Glute Lift: prone
// on a mat, arms overhead on the mat. Squeeze the glutes and lift both straight legs together a few centimetres off the
// mat by hip extension, hold briefly, lower with control. The pelvis and chest stay on the mat. Same prone body as
// author-lying-alternate-hip-extension.js (b7-27 prone base: b6-16 proneLie + proneArms 'I'), both legs at once. Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const X = require('./families/b6-14');
const B7 = require('./families/b7-27');
const HB = require('./families/b6-16');
const { derive } = require('./families/b8-60');
const meta = derive('lying-alternate-hip-extension', {
  id: 'lying-double-glute-lift', name: 'Lying Double Glute Lift', url: '',
  aliases: ['Prone double leg lift', 'Prone double leg hip extension', 'Lying double leg raise (prone)', 'Floor reverse hyper (both legs)'],
  bodyPart: 'Hips (glutes)', laterality: 'Bilateral', authoredSide: 'bilateral',
  rx: { reps: '10-15', tempo: '1 s up, 1 s hold, 1 s down', progression: 'Longer holds, then ankle weights or a mini band' },
  cues: [['setup', 'Lie face down, arms long overhead, legs straight, about hip-width apart.'], ['lift', 'Squeeze the glutes and lift both legs together a few centimetres off the mat.'], ['hold', 'Hold, keeping the hips and chest on the mat.'], ['lower', 'Lower both legs slowly to the mat.'], ['rest', 'Relax briefly and repeat.']],
  mistakes: [['Arching the low back to lift higher', 'Keep the lift small and drive it from the glutes.'], ['Bending the knees', 'Keep the legs long and straight.'], ['Hips lifting off the mat', 'Press the front of the hips into the mat.'], ['Swinging the legs up', 'Lift and lower slowly.']],
  kin: [['Hip extension', 'A small range, about 10-15 degrees past lying, with the pelvis flat (clinical opinion)'], ['Knee', 'Straight (clinical opinion)'], ['Pelvis', 'Stays on the mat (clinical opinion)'], ['Head and arms', 'Relaxed on the mat (clinical opinion)'], ['Tempo', 'About 1 s up, 1 s hold, 1 s down (clinical opinion)']],
}, (m) => {
  const P = [['setup', 'Lie prone', 0.6], ['lift', 'Lift both legs', 1.6, 'exhale'], ['hold', 'Hold', 2.6, 'hold'], ['lower', 'Lower', 3.6, 'inhale'], ['rest', 'Rest', 4.2]];
  let t0 = 0; m.timeline.phases = P.map(([id, label, end, breath], i) => { const ph = { id, label, start: t0, end, breath: breath || 'natural', cue: `c${i + 1}` }; t0 = end; return ph; });
  m.timeline.duration = 4.2;
  const curve = (lo, hi) => [[0, lo], [0.6, lo], [1.6, hi * 0.95], [2.6, hi], [3.6, lo + (hi - lo) * 0.3], [4.2, lo]].map(([t, v]) => [t, +v.toFixed(2)]);
  const A = { glute_max: [0.05, 0.75], hamstrings: [0.05, 0.5], spinal_extensors: [0.05, 0.45], obliques: [0.03, 0.2] };
  m.activation = {}; for (const [k, [lo, hi]] of Object.entries(A)) for (const s of ['r', 'l']) m.activation[`${k}_${s}`] = curve(lo, hi);
  m.activation.core = curve(0.05, 0.3);
});
const lie = HB.proneLie({ neck: -10 });
const base = HB.proneArms(lie, { mode: 'I', handY: 0.2 }); delete base.__cost;
const H0 = base.ch.hip_r.flex, K0 = base.ch.knee_r.flex, A0 = base.ch.ankle_r.dorsi, TOP = H0 - 13;
const legs = (h) => { const p = clone(base); for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: r1(h), abd: p.ch[`hip_${s}`].abd, rot: 0 }; p.ch[`knee_${s}`] = { flex: h < H0 - 0.5 ? 1 : K0 }; p.ch[`ankle_${s}`] = { dorsi: A0 }; } return p; };
const poses = { rest: legs(H0) };
for (const [k, f] of [['u1', 0.35], ['u2', 0.7], ['top', 1], ['hold', 1.05]]) poses[k] = legs(H0 + (TOP - H0) * f);
const keyframes = B7.kf(meta, [['rest', 'setup', 0], ['rest', 'setup', 1], ['u1', 'lift', 0.4], ['u2', 'lift', 0.75], ['top', 'lift', 1], ['hold', 'hold', 0.5], ['top', 'hold', 1], ['u2', 'lower', 0.35], ['u1', 'lower', 0.7], ['rest', 'lower', 1], ['rest', 'end']]);
X.wrapPoses(poses);
const ex = H.module_(meta, [], poses, keyframes); ex.props = [B7.MAT(10, 200)];
let footMax = -1e9, pelvisMove = 0, gap = 1e9; const W0 = L.fk(poses.rest);
const rep = H.loopReport(ex, { probe: (W) => { footMax = Math.max(footMax, W.ankle_r.p[1] - W0.ankle_r.p[1]); pelvisMove = Math.max(pelvisMove, V.len(V.sub(W.pelvis.p, W0.pelvis.p))); gap = Math.min(gap, Math.abs(W.ankle_r.p[2] - W.ankle_l.p[2])); } });
const Wp = L.fk(poses.top), set = H.setKin(ex), dg = B7.dg;
set('Hip extension', 'setup', `Hips ${dg(H0)} (lying)`); set('Hip extension', 'peak', `${dg(H0 - poses.top.ch.hip_r.flex)} past the lying angle, both legs (hip channel ${dg(poses.top.ch.hip_r.flex)})`);
set('Knee', 'setup', dg(K0)); set('Knee', 'peak', `${dg(poses.top.ch.knee_r.flex)} (straight)`);
set('Pelvis', 'setup', 'On the mat'); set('Pelvis', 'peak', `Unchanged (moves ${r1(pelvisMove)} cm); ankles lift ${r1(footMax)} cm`);
set('Head and arms', 'setup', 'Arms overhead on the mat, palms down'); set('Head and arms', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Lying 0.6 s'); set('Tempo', 'peak', '1 s up, 1 s hold, 1 s down');
const m = X.fitMeasure(ex, 'hipFlexion', 2);
console.log(`Lying Double Glute Lift: H0 ${H0} wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} footMax ${r1(footMax)} pelvis ${r1(pelvisMove)} ankleGap ${r1(gap)} measure ${m.toFixed(1)}`);
B7.finish(ex, 'lying-double-glute-lift', rep, [[rep.floor > -0.5, 'below the floor']]);
module.exports = { ex };
