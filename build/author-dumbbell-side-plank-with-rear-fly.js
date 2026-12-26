// Dumbbell Side Plank with Rear Fly:
// forearm side plank on the right side (right forearm on the mat, feet stacked, body in one line), a dumbbell in
// the left (top) hand hanging down in front of the chest. Lift into the side plank, then raise the top arm in a wide arc
// with a soft, fixed elbow (horizontal abduction: neutral grip, thumb toward the head) until it points at the ceiling, and
// lower it again, two reps, keeping the hips high; lower the hips. Built from author-dumbbell-side-plank-row.js. Authored on the right side (the player mirrors).
// Plank body and contacts are the authored module's (src/exercises/side-plank.json, built by author-side-plank.js); the
// top arm is solved with the b7-15 armToL.
const L = require('./lib');
const { V, rig, r1, clone } = L;
const B = require('./families/b3-legs');
const K = require('./families/b4-squats2');
const H = require('./families/b7-15');
const base = require('../src/exercises/side-plank.json');

const m = H.meta({
  id: 'dumbbell-side-plank-with-rear-fly', name: 'Dumbbell Side Plank with Rear Fly', url: '',
  aliases: ['Side plank reverse fly', 'Side plank dumbbell rear delt raise', 'Forearm side plank rear fly'],
  bodyPart: 'Waist (obliques)', secondary: ['Shoulders (rear deltoid)', 'Upper back (rhomboids, mid trapezius)', 'Hips (glute medius)'], equipment: ['Dumbbell (one)', 'Mat'], difficulty: 'Advanced',
  mechanics: 'Compound (isometric side plank with a one-arm reverse fly)', plane: 'Multiplanar', laterality: 'Unilateral (switch sides)', side: 'right',
  muscles: { target: ['obliques*', 'core', 'post_deltoid_l', 'rhomboids_midtrap_l'], synergist: ['infraspinatus_l', 'lat_deltoid_l', 'glute_med_r', 'spinal_extensors*'], stabilizer: ['serratus_r', 'lat_deltoid_r', 'triceps_r', 'adductors*', 'forearm_flexors_l'] },
  notes: { obliques: 'Hold the hips up in the side plank (McGill 1998; Escamilla 2016 on side-position exercises).', core: 'Braces the trunk against the moving arm (clinical opinion).',
    post_deltoid_l: 'Main mover of the reverse fly (horizontal abduction) of the top arm (clinical opinion).', rhomboids_midtrap_l: 'Retract the shoulder blade as the arm reaches the ceiling (clinical opinion).', glute_med_r: 'Bottom-side hip abductor holds the pelvis up (clinical opinion).' },
  breathing: ['Breathe out as you raise the arm, in as you lower; keep breathing in the hold.', 'About 1 s up, 1 s down'],
  rx: ['3', '6-10 flies each side', '1-0-1-0', '2 times a week', 'Light dumbbell; progress to a straight-arm side plank.'],
  phases: [['setup', 'On the side, hips down', 0, 1.0, 'natural', 0.2, 'Lie on the right side on the forearm, feet stacked, dumbbell in the left hand.'],
    ['lift', 'Lift into the side plank', 1.0, 2.2, 'exhale', 0.7, 'Lift the hips until the body is in one line.'],
    ['row', 'Rear fly, two reps', 2.2, 6.2, 'natural', 0.9, 'Raise the top arm in a wide arc until it points at the ceiling, elbow soft, then lower it in front of the chest; hips stay high.'],
    ['lower', 'Lower the hips', 6.2, 7.4, 'inhale', 0.4, 'Lower the hips to the mat under control.'],
    ['reset', 'Rest', 7.4, 8.2, 'natural', 0.15, 'Rest on the side.']],
  mistakes: [['Hips dropping during the fly', 'Push the bottom forearm into the mat and keep the hips high.'], ['Rolling back as the arm rises', 'Keep the hips and shoulders stacked.'],
    ['Bending the elbow into a row', 'Keep the same soft elbow bend through the arc.'], ['Bottom shoulder collapsing', 'Elbow under the shoulder, push the floor away.']],
  kin: [['Body line', 'Head, hips and feet in one line (McGill 1998 side bridge)', ['mcgill1998']], ['Top arm arc', 'From hanging in front of the chest to vertical, elbow held soft at about 10-20 degrees (clinical opinion)', []],
    ['Tempo', 'About 1 s up, 1 s down (clinical opinion)', []]],
  sources: ['mcgill1998', 'escamilla2016', 'lehman2004'],
  safety: { cautions: ['Shoulder pain on the bottom side: skip.'], regressions: ['Side plank on the knees with the rear fly.', 'Side plank hold.'], progressions: ['Straight-arm side plank rear fly.', 'Top leg raised.'] },
  camera: 'threeQuarter', cameraOver: { front: { yaw: 90, pitch: 14, label: 'Front' }, threeQuarter: { yaw: 15, pitch: 18, label: '3/4' } },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_l', from: 2.2, to: 3.2, label: 'Wide arc to the ceiling' }],
  planted: ['arm_r', 'leg_r', 'leg_l'], still: [], measure: 'trunkFlexion',
});

const contacts = clone(base.contacts);
const UA = V.len(rig.byId.elbow_l.offset), FA = V.len(rig.byId.wrist_l.offset);
const hold = base.poses.hold;
const down = [0, -1, 0];
const slerp = (a, b, f) => { const d = Math.max(-1, Math.min(1, V.dot(a, b))), th = Math.acos(d); if (th < 1e-4) return a; const sn = Math.sin(th); return V.norm(V.add(V.scale(a, Math.sin((1 - f) * th) / sn), V.scale(b, Math.sin(f * th) / sn))); };
// body frame of a pose: u toward the feet, lat toward the top side, fr out of the chest
const frame = (p) => { const W = L.fk(p, contacts), u = V.norm(V.sub(W.pelvis.p, W.neck_c7.p)), lat = V.norm(V.sub(W.shoulder_l.p, W.shoulder_r.p)); let fr = V.norm(V.cross(u, lat)); if (fr[2] < 0) fr = V.scale(fr, -1); return { S: W.shoulder_l.p, u, lat, fr }; };
let g = { plane: 90, elev: 60, axial: 0, flex: 10, pron: 90 }, armErr = 0;
let NOSEED = false;
const BEND = +(process.env.BEND ?? 14) * Math.PI / 180;
const rowAt = (p0, f) => {
  const p = clone(p0); p.ch.sc_l = { protract: r1(8 - 18 * f), elevate: 0 };
  const { S, u, lat, fr } = frame(p);
  const e0 = V.norm(V.add(V.scale(down, 0.72), V.scale(fr, 0.7))), e1 = V.norm(V.add(V.scale(lat, 0.97), V.scale(fr, 0.12)));
  const d = slerp(e0, e1, f), dn = slerp(e0, e1, Math.min(1, f + 0.02)), dp = slerp(e0, e1, Math.max(0, f - 0.02));
  const tan = V.norm(V.sub(dn, dp)), fa = V.norm(V.add(V.scale(d, Math.cos(BEND)), V.scale(tan, -Math.sin(BEND))));
  const E = V.add(S, V.scale(d, UA - 0.1)), Wt = V.add(E, V.scale(fa, FA - 0.4));
  const q = H.armToL(p, { wrist: Wt, elbow: E, wElbow: 1.5, palm: V.scale(tan, -1), thumb: V.scale(u, -1), wPalm: 2, wThumb: 2, noSeeds: NOSEED }, g);
  armErr = Math.max(armErr, q.__err.wrist); if (process.env.DBG) console.log('err', f, q.__err.wrist); g = H.guessOf(q, 'l');
  delete q.__err; return q;
};
const poses = {};
// lift and lower: the plank keys with the dumbbell arm hanging (re-solved per key so it stays straight down)
// (low in the setup the arm bends just enough to keep the dumbbell off the mat)
const lowF = (p0, g0) => { let f = 0; for (; f < 0.6; f += 0.02) { if (g0) g = g0; const W = L.fk(rowAt(p0, f), contacts); if (B.dbMinY(W, 'l', 'handle') >= 2.5) break; } return r1(f * 100) / 100; };
for (const k of ['setup', ...Array.from({ length: 13 }, (_, i) => `lift${i + 1}`), 'hold']) { const f = lowF(base.poses[k]); g = { plane: 90, elev: 60, axial: 0, flex: 10, pron: 90 }; poses[k] = rowAt(base.poses[k], f); }
g = H.guessOf(poses.hold, 'l');
const FS = [0.25, 0.5, 0.75, 1];
FS.forEach((f, i) => { poses[`r${i + 1}`] = rowAt(hold, f); });
// re-solve the hold and the lift keys backward from the row's branch (no forearm/axial flip between them)
{ NOSEED = true; g = H.guessOf(poses.r1, 'l'); const LK = ['hold', ...Array.from({ length: 13 }, (_, i) => `lift${13 - i}`), 'setup'];
  for (const k of LK) { poses[k] = rowAt(base.poses[k], lowF(base.poses[k], H.guessOf(poses[k === 'hold' ? 'r1' : LK[LK.indexOf(k) - 1]], 'l'))); g = H.guessOf(poses[k], 'l'); } NOSEED = false; }
const keyframes = [{ t: 0, pose: 'setup' }, { t: 1, pose: 'setup' }];
for (let i = 1; i <= 13; i++) keyframes.push({ t: +(1 + 1.2 * i / 14).toFixed(3), pose: `lift${i}` });
keyframes.push({ t: 2.2, pose: 'hold' });
const rep1 = (t0) => { const ks = [];[1, 2, 3, 4].forEach((i) => ks.push({ t: +(t0 + 0.2 * i).toFixed(2), pose: `r${i}` })); ks.push({ t: +(t0 + 1.0).toFixed(2), pose: 'r4' });[3, 2, 1].forEach((i, j) => ks.push({ t: +(t0 + 1.0 + 0.27 * (j + 1)).toFixed(2), pose: `r${i}` })); ks.push({ t: +(t0 + 1.9).toFixed(2), pose: 'hold' }); return ks; };
keyframes.push(...rep1(2.2), ...rep1(4.2));
for (let i = 13; i >= 1; i--) keyframes.push({ t: +(6.2 + 1.2 * (14 - i) / 14).toFixed(3), pose: `lift${i}` });
keyframes.push({ t: 7.4, pose: 'setup' }, { t: 8.2, pose: 'setup' });
keyframes.forEach((k, i) => { if (i && k.t <= keyframes[i - 1].t) k.t = +(keyframes[i - 1].t + 0.02).toFixed(3); });
const ex = H.assemble(m, { contacts, poses, keyframes, props: [clone(base.props[0]), B.heldProp('l')] });
const rep = K.scan(ex, { holds: [{ side: 'l' }], planted: ['arm_r', 'leg_r', 'leg_l'] });
const elb = (W) => 180 - V.angle(V.sub(W.shoulder_l.p, W.elbow_l.p), V.sub(W.wrist_l.p, W.elbow_l.p));
const Wh = L.fk(poses.hold, contacts), Wt = L.fk(poses.r4, contacts);
const line = r1(180 - V.angle(V.sub(Wh.neck_c7.p, Wh.pelvis.p), V.sub(Wh.ankle_r.p, Wh.pelvis.p)));
H.kin(ex, {
  'Body line': [`Hips on the mat (setup)`, `${line}° off a straight neck-hip-ankle line in the plank`],
  'Top arm arc': [`Arm hanging in front of the chest, elbow ≈${Math.round(elb(Wh))}°`, `Arm ${Math.round(V.angle(V.sub(Wt.wrist_l.p, Wt.shoulder_l.p), [0, 1, 0]))}° from vertical at the top, elbow ≈${Math.round(elb(Wt))}°`],
  Tempo: ['On the side 1 s, lift 1.2 s', 'Two flies of 0.8 s up, 0.2 s hold, 0.9 s down; lower 1.2 s'],
});
H.finish(ex, m, { pad: 3, extra: { clear: rep.clear, dbFloor: rep.dbFloor, jump: rep.jump, armErr: r1(armErr) }, fails: rep.clear.d < -0.5 || rep.dbFloor < 0 || armErr > 1.5 ? ['dumbbell clearance or arm solve'] : [] });
if (process.env.DBG) for (const [k, p] of Object.entries(poses)) { const W = L.fk(p, contacts); console.log(k, r1(B.dbMinY(W, 'l', 'handle')), JSON.stringify(B.dbClear(W, 'l', 'handle', ['pelvis', 'abdomen', 'ribcage', 'chest', 'thigh', 'buttock'])), r1(W.shoulder_l.p[1]), JSON.stringify(p.ch.elbow_l)); }
