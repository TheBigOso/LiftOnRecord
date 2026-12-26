// Dumbbell Bent Over Single Arm Lateral Raise.
// Feet hip width (planted leg contacts), knees soft, hip hinge with a flat back until the trunk is about 20
// degrees above horizontal; the left hand rests on the left thigh just above the knee. The right dumbbell hangs under the
// shoulder, palm in; the arm sweeps out to the side with a soft, fixed elbow until the upper arm is about level with the
// back, palm turning down, shoulder blade drawing in; pause; lower slowly. Arm path as the bilateral rear delt fly
// (author-dumbbell-rear-delt-fly.js). Authored right (the player mirrors), handle grip.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const S = require('./families/b4-shoulders2');
const M = require('./families/b7-13');

const meta = M.meta({
  id: 'dumbbell-bent-over-single-arm-lateral-raise', name: 'Dumbbell Bent Over Single Arm Lateral Raise', url: '',
  aliases: ['One-arm bent-over rear delt raise', 'Single-arm bent-over reverse fly'],
  bodyPart: 'Shoulders (posterior deltoid)', secondary: ['Upper back (rhomboids, middle trapezius)'], equipment: ['Dumbbell'],
  difficulty: 'Beginner', mechanics: 'Isolation (shoulder)', plane: 'Transverse', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['post_deltoid_r'], synergist: ['rhomboids_midtrap_r', 'infraspinatus_r', 'lat_deltoid_r'], stabilizer: ['spinal_extensors*', 'hamstrings*', 'glute_max*', 'core'] },
  notes: {
    post_deltoid_r: 'Main mover: horizontal abduction of the arm. A neutral (palm in) start gave high posterior deltoid activity in the bent-over raise (Schoenfeld 2013).',
    rhomboids_midtrap_r: 'Draw the shoulder blade in at the top (Schoenfeld 2013).', infraspinatus_r: 'Rotator cuff: helps move the arm back and keeps the shoulder centred.',
    lat_deltoid_r: 'Helps lift the arm out to the side.', 'spinal_extensors*': 'Hold the flat back in the hinge.', 'hamstrings*': 'Hold the hip hinge.',
    'glute_max*': 'Hold the hip hinge.', core: 'Keeps the trunk from twisting toward the working arm.',
  },
  breathing: ['Breathe out as you raise, breathe in as you lower.', 'About 1.5 s up, short squeeze, about 2 s down'],
  rx: ['2-4 per arm', '10-15', '1.5-0.5-2 (up-squeeze-down, seconds)', '1-3 times a week', 'Add reps, then 1-2 kg; slower lowering'],
  phases: [['setup', 'Hinge, arm hanging', 0, 0.8, 'inhale', 0.25, 'Hinge at the hips with a flat back, knees soft, left hand on the left thigh. Dumbbell under the right shoulder, palm in, elbow soft.'],
    ['raise', 'Sweep out to the side', 0.8, 2.3, 'exhale', 1, 'Breathe out and sweep the arm out to the side, elbow soft and fixed.'],
    ['squeeze', 'Squeeze', 2.3, 2.8, 'hold', 0.9, 'Upper arm about level with the back, palm down; squeeze the shoulder blade in.'],
    ['lower', 'Lower slowly', 2.8, 4.8, 'inhale', 0.7, 'Lower slowly in about 2 s; the trunk stays still.'],
    ['reset', 'Pause at the bottom', 4.8, 5.6, 'natural', 0.25, 'Pause with the arm hanging and repeat; switch arms after the set.']],
  mistakes: [['Twisting the trunk open to lift the weight', 'Keep both shoulders square to the floor; lighter dumbbell.'],
    ['Rowing (bending the elbow more) instead of raising', 'Fix the elbow bend; move only at the shoulder.'],
    ['Rounding the back', 'Hinge from the hips, chest long; hand on the thigh for support.']],
  kin: [['Trunk inclination', 'About 15-25 degrees above horizontal, back flat (clinical opinion)'],
    ['Horizontal abduction', 'From hanging to about level with the back (clinical opinion)'],
    ['Elbow flexion', 'Soft and fixed, about 15-20 degrees (clinical opinion)'],
    ['Grip', 'Neutral at the start; a neutral grip gave high posterior deltoid activity', ['schoenfeld2013']],
    ['Tempo', 'Controlled, about 1.5 s up and 2 s down (clinical opinion)']],
  sources: ['schoenfeld2013', 'campos2020'],
  safety: { cautions: ['Low back discomfort in the hinge: support the chest on an incline bench instead.'],
    modify: ['Chest-supported version on an incline bench.'], regressions: ['Lighter dumbbell.', 'Band pull-apart.'], progressions: ['Bilateral bent-over rear delt fly.', 'Slower lowering (3 s).'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'],
  guides: [{ id: 'dbPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 2.3, label: 'Out to the side' }],
});

const TRUNK = 20;
const hb = F.hinge({ stance: 13, knee: 26, trunk: TRUNK });
// left hand on the left thigh just above the knee, fingers forward and down, palm on the thigh
const W0 = L.fk(hb.pose, hb.contacts);
const thighPt = V.add(V.add(V.scale(W0.knee_l.p, 0.8), V.scale(W0.hip_l.p, 0.2)), [Number(process.env.HX ?? 4), Number(process.env.HY ?? 8.5), 1]);
const pL = M.armTo(hb.pose, 'l', { wrist: thighPt, palm: V.norm([-0.35, -1, 0.1]), wPalm: 3, guess: { plane: 70, elev: 40, axial: 0, flex: 20, pron: 60 }, contacts: hb.contacts });
const errL = pL.__err; delete pL.__err;
const PLANE0 = 86, PLANE1 = -4, ELEV0 = 90 - TRUNK - 2, ELEV1 = 78;
const bottom = F.armKeys(pL, [{ name: 'bottom', plane: PLANE0, elev: ELEV0, axial: -PLANE0, flex: 16, pron: 0, palm: [0, 0, -1], sc: { protract: 6, elevate: 0 } }], hb.contacts);
const B = M.copyArm(clone(bottom.poses.bottom), pL, 'l');
const AX = B.ch.shoulder_r.axial, PRON = B.ch.wrist_r.pron, P0 = B.ch.shoulder_r.plane, E0 = B.ch.shoulder_r.elev;
const poses = { r0: B };
[0.25, 0.5, 0.75, 1].forEach((f, i) => {
  const p = clone(B), k = f * f * (3 - 2 * f) * 0.3 + f * 0.7;
  p.ch.shoulder_r = { plane: r1(P0 + (PLANE1 - P0) * f), elev: r1(E0 + (ELEV1 - E0) * k), axial: AX };
  p.ch.elbow_r = { flex: r1(16 + 4 * f) }; p.ch.wrist_r = { pron: PRON, flex: 0, dev: 0 };
  p.ch.sc_r = { protract: r1(6 - 20 * f), elevate: 0 };
  poses[`r${i + 1}`] = p;
});
poses.sq = clone(poses.r4); poses.sq.ch.sc_r.protract = r1(poses.r4.ch.sc_r.protract - 2);
const T = M.phaseT(meta);
const keyframes = M.upDown(['r0', 'r1', 'r2', 'r3', 'r4'], { u0: T.raise.start, u1: T.raise.end, d0: T.lower.start, d1: T.lower.end, D: meta.timeline.duration });
keyframes.splice(keyframes.findIndex((k) => k.t === T.lower.start), 0, { t: +((T.squeeze.start + T.squeeze.end) / 2).toFixed(3), pose: 'sq' });
const ex = H.module_(meta, hb.contacts, poses, keyframes);
ex.props = S.handProps(['r']);
const rep = S.scan(ex, { sides: ['r'] });
F.gate(meta.exercise.id, rep);
M.setMeasure(ex, 'trunkFlexion', 3);
const Wb = L.fk(poses.r0, hb.contacts), Wt = L.fk(poses.r4, hb.contacts);
const trunkUp = (W) => Math.atan2(W.neck_c7.p[1] - W.pelvis.p[1], W.neck_c7.p[0] - W.pelvis.p[0]) * 180 / Math.PI;
const fromDown = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), [0, -1, 0]);
const set = H.setKin(ex);
set('Trunk inclination', 'setup', `≈${Math.round(trunkUp(Wb))}° above horizontal, left hand on the thigh`); set('Trunk inclination', 'peak', 'unchanged (no twist)');
set('Horizontal abduction', 'setup', `arm hanging (upper arm ≈${Math.round(fromDown(Wb))}° from vertical)`); set('Horizontal abduction', 'peak', `upper arm ≈${Math.round(fromDown(Wt))}° from vertical, about level with the back`);
set('Elbow flexion', 'setup', `≈${Math.round(S.elbowAng(Wb))}°`); set('Elbow flexion', 'peak', `≈${Math.round(S.elbowAng(Wt))}°`);
set('Grip', 'setup', 'neutral, palm in'); set('Grip', 'peak', 'palm down, thumb toward the head');
set('Tempo', 'setup', 'Hold the hinge 0.8 s'); set('Tempo', 'peak', '1.5 s up, 0.5 s squeeze, 2.0 s down');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ errL, err: bottom.err, ...rep })}`);
