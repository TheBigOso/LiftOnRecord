// Kettlebell Figure 8:
// feet wide, knees bent, hips back and the trunk hinged forward with a flat back
// (held still). One kettlebell is passed between the legs and around them in a figure 8: the right hand brings the bell
// from outside the right knee to the middle and passes it back between the legs, where the left hand, reaching around the
// outside of the left leg from behind, takes it; the left hand carries it around the outside of the left leg to the front,
// across to the middle and back between the legs to the right hand, which reaches around the right leg from behind and
// carries it out and around to the front again. Both feet planted. One full figure 8 per loop (bilateral, both hands).
// Static hinge-squat body from squat.js; the arms are solved to the bell path points (build/families/b8-11.js armTo,
// joint limits as penalties); the bell is a free kettlebell that changes hands (src/gear/b7-09-kbfree.js 'pass': held by
// the straighter arm, blended while both hands are on the handle); the free arm stays bent.
const L = require('./lib');
const { V, r1, clone } = L;
const F = require('./families/squat');
const B = require('./families/b8-11');
const D = B.D;
const ENV = (k, d) => +(process.env[k] ?? d);
const DUR = 5.0;
const PH = [['setup', 'Hinge, bell in the right hand', 0, 0.5, 'natural'], ['passR', 'Right hand: through the legs', 0.5, 1.5, 'exhale'], ['aroundL', 'Left hand: around the left leg', 1.5, 2.7, 'inhale'],
  ['passL', 'Left hand: through the legs', 2.7, 3.5, 'exhale'], ['aroundR', 'Right hand: around the right leg', 3.5, 4.7, 'inhale'], ['reset', 'Front of the right knee', 4.7, 5.0, 'natural']];
const meta = B.meta('kettlebell-alternating-swing', {
  id: 'kettlebell-figure-8', name: 'Kettlebell Figure 8', phases: PH, duration: DUR,
  aliases: ['Kettlebell figure eight', 'Kettlebell figure-8 pass', 'Kettlebell between-the-legs figure 8'],
  exercise: { bodyPart: 'Waist (core) and hips', secondaryBodyParts: ['Hips (glutes, hamstrings)', 'Lower back', 'Forearms (grip)', 'Shoulders'], difficulty: 'Intermediate', laterality: 'Bilateral (the bell changes hands twice per figure 8)', authoredSide: 'bilateral', plane: 'Multiplanar', type: 'Strength (core, grip and coordination)' },
  cues: ['Feet wide, knees bent, hips back and chest down with a flat back; bell in the right hand outside the right knee.',
    'Bring the bell to the middle and pass it back between the legs; the left hand reaches around the left leg to take it.',
    'Carry it around the outside of the left leg to the front.',
    'Bring it to the middle and pass it back between the legs to the right hand.',
    'Right hand carries it around the outside of the right leg to the front.',
    'Keep the hinge and the flat back; repeat the figure 8.'],
  mistakes: [['Rounding the back', 'Keep the chest proud and hinge from the hips; bend the knees more.'], ['Standing up between passes', 'Hold the same hinge-squat position the whole set.'], ['Dropping the bell in the hand-off', 'Both hands on the handle for a moment behind the legs before letting go.'], ['Bell banging the legs', 'Wider stance; keep the bell moving smoothly close to the floor.']],
  safety: { cautions: ['Use a light bell at first; master the pass slowly.', 'Low back pain: stop and work on the hinge first (clinical opinion).', 'Clear space around you.'], regressions: ['Kettlebell around-the-body pass (standing).', 'Kettlebell deadlift.'], progressions: ['Heavier bell.', 'Figure 8 to hold (swing between passes).'] },
  prescription: { sets: '3', reps: '5-8 figure 8s (or 30-45 s)', tempo: 'Smooth and controlled', rest: '45-90 s', load: 'User-chosen light to moderate kettlebell', progression: 'Faster passes, then a heavier bell' },
  breathing: { pattern: 'Short breaths behind a braced trunk; breathe out on each pass through the legs.', cadence: 'About 1 s per pass, 1.2 s around each leg' },
  kinematics: [['Hip flexion', 'Hinge with a flat back, hips well behind the heels (clinical opinion)'], ['Knee flexion', 'Knees bent enough to keep the back flat (clinical opinion)'], ['Bell path', 'A figure 8 around and between the legs (clinical opinion)'], ['Tempo', 'About 4-5 s per figure 8 (clinical opinion)']],
  muscles: { target: ['core', 'obliques_r', 'obliques_l', 'spinal_extensors_r', 'spinal_extensors_l'], synergist: B.both(['glute_max', 'hamstrings', 'forearm_flexors', 'ant_deltoid']), stabilizer: B.both(['quads', 'adductors', 'lats', 'rhomboids_midtrap', 'upper_traps']) },
  activation: B.act(Object.assign({ core: [0.4, 0.6, [[0.5, 4.7]]] }, ...['r', 'l'].map((s) => ({ [`obliques_${s}`]: [0.3, 0.55, [[0.5, 4.7]]], [`spinal_extensors_${s}`]: [0.45, 0.55, [[0.5, 4.7]]], [`glute_max_${s}`]: [0.3, 0.4, [[0.5, 4.7]]], [`hamstrings_${s}`]: [0.35, 0.45, [[0.5, 4.7]]],
    [`quads_${s}`]: [0.3, 0.35, [[0.5, 4.7]]], [`adductors_${s}`]: [0.2, 0.3, [[0.5, 4.7]]], [`lats_${s}`]: [0.15, 0.3, [[0.5, 4.7]]], [`rhomboids_midtrap_${s}`]: [0.15, 0.25, [[0.5, 4.7]]], [`upper_traps_${s}`]: [0.15, 0.25, [[0.5, 4.7]]] })),
    { forearm_flexors_r: [0.15, 0.55, [[0, 1.4], [3.5, 5.0]]], forearm_flexors_l: [0.15, 0.55, [[1.3, 3.6]]], ant_deltoid_r: [0.1, 0.35, [[0.5, 1.4], [3.8, 4.8]]], ant_deltoid_l: [0.1, 0.35, [[1.6, 3.4]]] }), DUR),
  guides: [{ id: 'bellPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 1.5, label: 'Through the legs' }, { id: 'hipAngle', kind: 'jointAngle', joint: 'hip_r', normBand: [70, 110], label: 'Hold the hinge' }],
  checks: { stillJoints: ['pelvis', 'neck_c7'], plantedContacts: ['leg_r', 'leg_l'] },
  camera: { default: 'threeQuarter', presets: { threeQuarter: { yaw: 50, pitch: 22, label: '3/4' }, front: { yaw: 90, pitch: 14, label: 'Front' }, side: { yaw: 0, pitch: 6, label: 'Side' }, back: { yaw: -130, pitch: 24, label: 'Back' }, top: { yaw: 70, pitch: 70, label: 'Top' } } },
});
const STANCE = ENV('ST', 30), TOE = 20;
const { report: r, contacts, poses: SQ } = F.author({
  stance: STANCE, toe: TOE, kneeTop: ENV('KN', 80), kneeBottom: ENV('KN', 80) + 1, pitchTop: ENV('PT', -58), pitchBottom: ENV('PT', -58), rootX: ENV('BX', -16), backBottom: 0, kneeOut: 3,
  spine: { l5: -3, t12: -2, t6: 1 }, arms: 'none', lead: 1, settle: 0, depths: { stand: 0, bottom: 1 }, keyframes: [{ t: 0, pose: 'stand' }, { t: 1, pose: 'bottom' }],
}, meta);
const body = clone(SQ.bottom); body.ch.sc_r = { protract: 8, elevate: 0 }; body.ch.sc_l = { protract: 8, elevate: 0 };
body.ch.neck_c7 = { rot: 0, flex: -14 }; body.ch.head_c1 = { rot: 0, flex: -12 };
const W0 = L.fk(body, contacts), KR = W0.knee_r.p, KL = W0.knee_l.p;
const Y = ENV('PY', 48); // handle height of the path
// path around the knees (handle at about knee height; the bell hangs past the shins): front-right, middle, behind the
// legs (hand-off), behind / beside / in front of the left knee, and the same on the right
const P = {
  FR: [KR[0] + 16, Y, KR[2] - 6], C: [KR[0] + 14, Y - 2, 0], H: [KR[0] - ENV('HB', 25), Y, 0],
  BL: [KL[0] - ENV('BB', 26), Y, KL[2] - 2], SL: [KL[0] + 2, Y + 2, KL[2] - 18], FL: [KL[0] + 16, Y, KL[2] + 6],
};
P.BR = [P.BL[0], P.BL[1], -P.BL[2]]; P.SR = [P.SL[0], P.SL[1], -P.SL[2]];
const WR = (h, s, dz = 0) => V.add(h, [0, 0, s === 'r' ? dz : -dz]); // grip point on the handle (both hands side by side at a hand-off)
const GUARD = { shoulder: { plane: 20, elev: 30, axial: 10 }, elbow: { flex: 110 }, wrist: { pron: 80, flex: 0, dev: 0 } };
const AS = {};
const guard = (p, s) => { const q = clone(p); for (const [j, v] of Object.entries(GUARD)) q.ch[`${j}_${s}`] = clone(v); return q; };
// the holding arm (the one listed first in a non-hand-off key) is solved first; the free arm then bends at least 15 degrees
// more, so the free kettlebell stays in the holding hand
const pose = (rT, rF, lT, lF, hold = 'r') => {
  let q = clone(body);
  const one = (qq, s, T, f, minF) => (T ? B.armTo(qq, s, T, Math.max(f, minF), AS, { grip: true }) : guard(qq, s));
  if (hold === 'both') return one(one(q, 'r', rT, rF, 0), 'l', lT, lF, 0);
  const o = hold === 'r' ? 'l' : 'r', T1 = hold === 'r' ? rT : lT, F1 = hold === 'r' ? rF : lF, T2 = hold === 'r' ? lT : rT, F2 = hold === 'r' ? lF : rF;
  q = one(q, hold, T1, F1, 0); const hf = q.ch[`elbow_${hold}`].flex, e0 = AS.err;
  q = one(q, o, T2, F2, hf + 15); AS.err = e0; // the free hand only approaches its point
  return q;
};
const HO = 4; // wrists either side of the handle at a hand-off
const KEYS = [
  [0, 'k0', pose(WR(P.FR, 'r'), 10, null)],
  [0.5, 'k0'],
  [0.85, 'k1', pose(WR(P.C, 'r'), 12, WR(P.SL, 'l'), 40)],
  [1.15, 'k2', pose(WR(P.H, 'r', HO), 14, WR(P.BL, 'l'), 32)],
  [1.4, 'k3', pose(WR(P.H, 'r', HO), 14, WR(P.H, 'l', HO), 14, 'both')],
  [1.65, 'k4', pose(null, 0, WR(P.BL, 'l'), 10, 'l')],
  [2.0, 'k5', pose(null, 0, WR(P.SL, 'l'), 8, 'l')],
  [2.35, 'k6', pose(null, 0, WR(P.FL, 'l'), 10, 'l')],
  [2.7, 'k7', pose(WR(P.SR, 'r'), 40, WR(P.C, 'l'), 12, 'l')],
  [3.0, 'k8', pose(WR(P.BR, 'r'), 32, WR(P.H, 'l', HO), 14, 'l')],
  [3.25, 'k9', pose(WR(P.H, 'r', HO), 14, WR(P.H, 'l', HO), 14, 'both')],
  [3.5, 'k10', pose(WR(P.BR, 'r'), 10, null)],
  [3.9, 'k11', pose(WR(P.SR, 'r'), 8, null)],
  [4.3, 'k12', pose(WR(P.FR, 'r'), 10, null)],
  [5.0, 'k0'],
];
const poses = {}, keyframes = [];
for (const [t, n, p] of KEYS) { if (p) poses[n] = p; keyframes.push({ t, pose: n }); }
if (process.env.DBG) { const tg = { k0: [WR(P.FR, 'r'), null], k1: [WR(P.C, 'r'), WR(P.SL, 'l')], k2: [WR(P.H, 'r', HO), WR(P.BL, 'l')], k3: [WR(P.H, 'r', HO), WR(P.H, 'l', HO)], k4: [null, WR(P.BL, 'l')], k5: [null, WR(P.SL, 'l')], k6: [null, WR(P.FL, 'l')] }; for (const [n, [a, b]] of Object.entries(tg)) { const W = L.fk(poses[n], contacts); console.log('err', n, a ? r1(V.len(V.sub(W.wrist_r.p, a))) : '-', b ? r1(V.len(V.sub(W.wrist_l.p, b))) : '-'); } }
const ex = B.T.finishRef(B.T.modOf(meta, contacts, poses, keyframes, [D.kbFree('kb', { hold: 'pass', hang: true, band: 10 })]));
const Pk = { hold: 'pass', hang: true, band: 10 }, holder = [];
const rep = D.check(ex, { planted: ['leg_r', 'leg_l'], kbs: [{ free: Pk, skip: /^(hand|thumb|forearm)_[rl]$/, probe: (W, fc, t) => holder.push([t, fc.k.w]) }] }, null);
const wAt = (t) => holder.reduce((a, b) => (Math.abs(b[0] - t) < Math.abs(a[0] - t) ? b : a))[1];
rep.holder = { r1: +wAt(0.8).toFixed(2), l1: +wAt(2.0).toFixed(2), r2: +wAt(4.0).toFixed(2) };
if (rep.holder.r1 < 0.95 || rep.holder.l1 > 0.05 || rep.holder.r2 < 0.95) rep.bad.push(`bell in the wrong hand ${JSON.stringify(rep.holder)}`);
if (AS.err > 3) rep.bad.push(`hands off their path points (${r1(AS.err)} cm)`);
const set = B.T.setKin(ex);
set('Hip flexion', 'setup', `≈${Math.round(body.ch.hip_r.flex)}° (joint channel), trunk ≈${Math.round(L.V.angle(L.V.sub(W0.neck_c7.p, W0.pelvis.p), [0, 1, 0]))}° forward`); set('Hip flexion', 'peak', 'Held still');
set('Knee flexion', 'setup', `≈${Math.round(F.kneeOf(W0, 'r'))}°, feet ${2 * STANCE} cm apart`); set('Knee flexion', 'peak', 'Held still');
set('Bell path', 'setup', 'Right hand, outside the right knee'); set('Bell path', 'peak', `Between the legs to the left hand, around the left leg, back between the legs to the right hand (handle about ${Y} cm up)`);
set('Tempo', 'setup', 'Set 0.5 s'); set('Tempo', 'peak', 'About 4.5 s per figure 8');
D.measureRange(ex, null, { name: 'hipFlexion', pad: 6 });
rep.peak = D.peakMeasure(ex);
console.log(`  path err ${r1(AS.err)} holder ${JSON.stringify(rep.holder)}`);
if (process.env.DBG) { const tl = L.R.buildTimeline(ex); for (const t of [2.7, 2.78, 2.84, 2.9, 3.0]) { const W = L.R.evalPose(L.rig, tl.pose(t), contacts), k = D.freeBellAt(W, Pk); console.log('bell', t, k.c.map(r1), r1(k.w), 'thighR', W.hip_r.p.map(r1), W.knee_r.p.map(r1)); } }
D.finish(ex, rep, 'Kettlebell Figure 8');
if (process.env.DBG) { console.log('shR', W0.shoulder_r.p.map(r1), 'KR', KR.map(r1), 'KL', KL.map(r1), 'hipR', W0.hip_r.p.map(r1), 'ankle', W0.ankle_r.p.map(r1)); for (const [k, v] of Object.entries(P)) console.log(k, v.map(r1)); for (const n of Object.keys(poses)) { const W = L.fk(poses[n], contacts); console.log(n, 'wr', W.wrist_r.p.map(r1), 'wl', W.wrist_l.p.map(r1)); } }
