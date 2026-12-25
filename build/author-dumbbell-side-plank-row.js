// Dumbbell Side Plank Row: forearm side plank on the right side (right forearm
// on the mat, feet stacked, body in one line), a dumbbell in the left (top) hand hanging straight down in front of the
// chest. Lift into the side plank, then row the dumbbell up and back toward the top hip (elbow back along the trunk) and
// lower it to a long arm, two reps, keeping the hips high; lower the hips. Authored on the right side (the player mirrors).
// Plank body and contacts are the authored module's (src/exercises/side-plank.json, built by author-side-plank.js); the
// top arm is solved with the b7-15 armToL.
const L = require('./lib');
const { V, rig, r1, clone } = L;
const B = require('./families/b3-legs');
const K = require('./families/b4-squats2');
const H = require('./families/b7-15');
const base = require('../src/exercises/side-plank.json');

const m = H.meta({
  id: 'dumbbell-side-plank-row', name: 'Dumbbell Side Plank Row', url: '',
  aliases: ['Side plank dumbbell row', 'Forearm side plank row', 'Side bridge row'],
  bodyPart: 'Waist (obliques)', secondary: ['Back (lats, mid back)', 'Shoulders (rear deltoid)', 'Hips (glute medius)'], equipment: ['Dumbbell (one)', 'Mat'], difficulty: 'Advanced',
  mechanics: 'Compound (isometric side plank with a one-arm row)', plane: 'Multiplanar', laterality: 'Unilateral (switch sides)', side: 'right',
  muscles: { target: ['obliques*', 'core', 'lats_l', 'rhomboids_midtrap_l'], synergist: ['post_deltoid_l', 'biceps_l', 'glute_med_r', 'spinal_extensors*'], stabilizer: ['serratus_r', 'lat_deltoid_r', 'triceps_r', 'adductors*', 'forearm_flexors_l'] },
  notes: { obliques: 'Hold the hips up in the side plank (McGill 1998; Escamilla 2016 on side-position exercises).', core: 'Braces the trunk against the moving arm (clinical opinion).',
    lats_l: 'Pull the elbow back in the row (Lehman 2004).', rhomboids_midtrap_l: 'Retract the shoulder blade at the top of the row (clinical opinion).', glute_med_r: 'Bottom-side hip abductor holds the pelvis up (clinical opinion).' },
  breathing: ['Breathe out as you row, in as you lower; keep breathing in the hold.', 'About 1 s up, 1 s down'],
  rx: ['3', '6-10 rows each side', '1-0-1-0', '2 times a week', 'Heavier dumbbell, or from a straight-arm side plank.'],
  phases: [['setup', 'On the side, hips down', 0, 1.0, 'natural', 0.2, 'Lie on the right side on the forearm, feet stacked, dumbbell in the left hand.'],
    ['lift', 'Lift into the side plank', 1.0, 2.2, 'exhale', 0.7, 'Lift the hips until the body is in one line.'],
    ['row', 'Row, two reps', 2.2, 6.2, 'natural', 0.9, 'Row the dumbbell back toward the top hip, elbow along the trunk, then lower to a long arm; hips stay high.'],
    ['lower', 'Lower the hips', 6.2, 7.4, 'inhale', 0.4, 'Lower the hips to the mat under control.'],
    ['reset', 'Rest', 7.4, 8.2, 'natural', 0.15, 'Rest on the side.']],
  mistakes: [['Hips dropping during the row', 'Push the bottom forearm into the mat and keep the hips high.'], ['Rolling forward or back with the arm', 'Keep the hips and shoulders stacked.'],
    ['Shrugging the rowing shoulder', 'Draw the shoulder blade back and down.'], ['Bottom shoulder collapsing', 'Elbow under the shoulder, push the floor away.']],
  kin: [['Body line', 'Head, hips and feet in one line (McGill 1998 side bridge)', ['mcgill1998']], ['Elbow flexion (rowing arm)', 'From a long arm to about 90-110 degrees at the top (clinical opinion)', []],
    ['Tempo', 'About 1 s up, 1 s down (clinical opinion)', []]],
  sources: ['mcgill1998', 'escamilla2016', 'lehman2004'],
  safety: { cautions: ['Shoulder pain on the bottom side: skip.'], regressions: ['Side plank on the knees with the row.', 'Side plank hold.'], progressions: ['Heavier dumbbell.', 'Straight-arm side plank row.'] },
  camera: 'front', cameraOver: { front: { yaw: 90, pitch: 14, label: 'Front' }, threeQuarter: { yaw: 50, pitch: 20, label: '3/4' } },
  guides: [{ id: 'elbowPath', kind: 'path', joint: 'elbow_l', from: 2.2, to: 3.2, label: 'Elbow back along the trunk' }],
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
const rowAt = (p0, f) => {
  const p = clone(p0); p.ch.sc_l = { protract: r1(8 - 22 * f), elevate: r1(-2 * f) };
  const { S, u, lat, fr } = frame(p);
  const e0 = V.norm(V.add(V.scale(down, 0.75), V.scale(fr, 0.66))), e1 = V.norm(V.add(V.add(V.scale(u, 0.55), V.scale(lat, 0.75)), V.scale(fr, -0.1)));
  const d0 = V.norm(V.add(V.scale(down, 0.72), V.scale(fr, 0.7))), d1 = V.norm(V.add(V.scale(down, 0.45), V.scale(fr, 0.9)));
  const E = V.add(S, V.scale(slerp(e0, e1, f), UA - 0.1)), Wt = V.add(E, V.scale(slerp(d0, d1, f), FA - 0.4));
  const q = H.armToL(p, { wrist: Wt, elbow: E, wElbow: 1.5, palm: V.scale(fr, -1), thumb: V.scale(u, -1), wPalm: 2, wThumb: 2, noSeeds: NOSEED }, g);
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
  'Elbow flexion': [`≈${Math.round(elb(Wh))}° (arm hanging)`, `≈${Math.round(elb(Wt))}° at the top of the row`],
  Tempo: ['On the side 1 s, lift 1.2 s', 'Two rows of 0.8 s up, 0.2 s hold, 0.9 s down; lower 1.2 s'],
});
H.finish(ex, m, { pad: 3, extra: { clear: rep.clear, dbFloor: rep.dbFloor, jump: rep.jump, armErr: r1(armErr) }, fails: rep.clear.d < -0.5 || rep.dbFloor < 0 || armErr > 1.5 ? ['dumbbell clearance or arm solve'] : [] });
if (process.env.DBG) for (const [k, p] of Object.entries(poses)) { const W = L.fk(p, contacts); console.log(k, r1(B.dbMinY(W, 'l', 'handle')), JSON.stringify(B.dbClear(W, 'l', 'handle', ['pelvis', 'abdomen', 'ribcage', 'chest', 'thigh', 'buttock'])), r1(W.shoulder_l.p[1]), JSON.stringify(p.ch.elbow_l)); }
