// Sitting Leg Hold: long sitting on
// the mat, chest tall and nearly upright, hands planted beside the hips (fingers forward). Both straight legs lift a hand's
// height off the mat (toes pointed) and are held there for about 5 s with steady breathing, then lowered. An isometric
// hip-flexor and abdominal hold (an L-sit preparation, with the seat staying on the mat). Hands: arm contacts (constant
// targets, weight 1), arm channels fitted to the IK; legs FK (core-a setLeg by the angle from the floor), seat from
// b7-38 seat() (as author-siting-floor-leg-raise.js, here with the hands beside the hips and a long hold).
const F = require('./families/b7-38');
const { L, V, Q, r1, clone, CB, CA, H } = F;
const F8 = require('./families/b8-63');

const ID = 'sitting-leg-hold';
const meta = F8.spec({
  id: ID, name: 'Sitting Leg Hold', url: '', camera: 'side',
  aliases: ['Seated straight-leg lift hold', 'Seated leg raise hold', 'L-sit prep hold (seat down)'], bodyPart: 'Waist (abdominals)', secondary: ['Hips (hip flexors)', 'Thighs (quadriceps)'],
  equipment: ['Body weight', 'Exercise mat'], difficulty: 'Intermediate', mechanics: 'Isometric (hip flexion hold with straight legs)',
  muscles: { target: ['hip_flexors*', 'core'], synergist: ['quads*', 'obliques*'], stabilizer: ['triceps*', 'lats*', 'serratus*', 'adductors*'] },
  level: { hip_flexors: 0.8, core: 0.6, quads: 0.5 },
  notes: { hip_flexors: 'Hold the straight legs up against gravity, with almost no lean back to help.', core: 'Holds the pelvis and trunk tall while the legs pull on it.', quads: 'Keep the knees locked straight (the rectus femoris also flexes the hip).', obliques: 'Help hold the trunk.', triceps: 'Press the hands into the mat.', lats: 'Press the shoulders down.', serratus: 'Steady the shoulder blades.', adductors: 'Keep the legs together.' },
  breathing: ['Keep breathing slowly through the hold; breathe out as the legs lift.', '5 s hold'],
  rx: ['3', '4-6 holds of 5-10 s', 'Lift, hold, lower', '2-3 times a week', 'Longer holds, then lift higher, then an L-sit'],
  phases: [
    ['setup', 'Sit tall', 0, 0.8, 'natural', 0.2, 'Sit tall with the legs straight and together, hands flat beside the hips.'],
    ['lift', 'Lift the legs', 0.8, 1.8, 'exhale', 0.8, 'Press the hands down, brace and lift both straight legs a hand height off the mat.'],
    ['hold', 'Hold', 1.8, 6.8, 'natural', 1.0, 'Hold the legs up, knees straight, toes pointed, chest tall; breathe.'],
    ['lower', 'Lower', 6.8, 8.0, 'inhale', 0.4, 'Lower the heels to the mat under control.'],
    ['rest', 'Rest', 8.0, 8.6, 'natural', 0.2, 'Rest briefly, then repeat.'],
  ],
  kin: [['Trunk lean', 'Nearly upright, only a small lean back (clinical opinion)'], ['Leg raise', 'Heels a hand height off the mat (clinical opinion)'], ['Knees', 'Straight (from the exercise name)'], ['Tempo', 'About 5-10 s holds (clinical opinion)']],
  mistakes: [['Leaning far back', 'Sit tall; lift only as high as you can without leaning.'], ['Bending the knees', 'Lock the knees straight; lift lower if needed.'], ['Shrugging', 'Press the hands down and the shoulders away from the ears.'], ['Holding the breath', 'Breathe slowly through the hold.']],
  sources: [], planted: ['arm_r', 'arm_l'], measure: 'hipFlexion',
  safety: { cautions: ['Low back pain: lift one leg at a time.', 'Hip flexor cramps: shorter holds.'], regressions: ['One leg at a time.', 'Knees slightly bent.'], progressions: ['Longer holds.', 'L-sit on the hands.'] },
});
const S = F.seat({ lean: 10, knee: 100 });
const ph = F.phaseEnds(meta);
const LEAN0 = 8, LEAN1 = 13, RAISE = 13;
const straight = (p, o) => { let q = p; for (const s of ['r', 'l']) q = CA.setLeg(q, s, Object.assign({ knee: 2, dorsi: -30, abd: -1 }, o)); return q; };
let base = straight(S.setLean(S.base, LEAN0), { heel: 0.3, dorsi: -20 }); delete base.ik;
const W0 = L.fk(base);
const contacts = ['r', 'l'].map((s) => Object.assign(L.handContact(s), { pole: [-1, 0.2, s === 'r' ? 0.3 : -0.3] }));
const T = {};
// hands beside the hips: wrist straight below the shoulder line, a little behind the hip joint, outside the thigh
for (const s of ['r', 'l']) { const Sh = W0[`shoulder_${s}`].p, sg = s === 'r' ? 1 : -1, z = sg * 23, dy = Sh[1] - F.P.PALM, d = L.reach(10); const dx = Math.sqrt(Math.max(1, d * d - dy * dy - (z - Sh[2]) ** 2)); T[s] = [r1(Sh[0] - dx), F.P.PALM, z]; }
const ARMG = (s) => [{ [`shoulder_${s}`]: { plane: -40, elev: 30, axial: 0 }, [`elbow_${s}`]: { flex: 10 } }, { [`shoulder_${s}`]: { plane: 10, elev: 20, axial: 60 }, [`elbow_${s}`]: { flex: 10 } }];
function plant(p) { let q = clone(p); q.ik = { arm_r: { target: T.r, weight: 1 }, arm_l: { target: T.l, weight: 1 } }; for (const s of ['r', 'l']) { q = H.fitArm(q, s, contacts.find((c) => c.id === `arm_${s}`), T[s], ARMG(s)); delete q.__cost; } return q; }
function key(f, hold = 0) {
  const lean = LEAN0 + (LEAN1 - LEAN0) * f;
  let p = S.setLean(base, lean + hold * 0.5);
  p = f > 0 ? straight(p, { deg: RAISE * f + hold }) : straight(p, { heel: 0.3, dorsi: -20 });
  p.ch.sc_r = { protract: 0, elevate: r1(-4 * f) }; p.ch.sc_l = clone(p.ch.sc_r);
  return plant(p);
}
const sitK = key(0), k1 = key(0.4), k2 = key(0.75), top = key(1), topH = key(1, 1.2), topL = key(1, -1);
const list = [[0, 'sit', sitK], [ph.setup, 'sit'], [ph.setup + (ph.lift - ph.setup) * 0.4, 'k1', k1], [ph.setup + (ph.lift - ph.setup) * 0.75, 'k2', k2], [ph.lift, 'top', top],
  [ph.lift + 1.2, 'topH', topH], [ph.lift + 2.5, 'top'], [ph.lift + 3.8, 'topL', topL], [ph.hold, 'top'], [ph.hold + (ph.lower - ph.hold) * 0.35, 'k2'], [ph.hold + (ph.lower - ph.hold) * 0.7, 'k1'], [ph.lower, 'sit'], [ph.rest, 'sit']];
const { poses, keyframes } = F.timeline(list);
const ex = F.H.module_(meta, contacts, poses, keyframes);
const W = (n) => L.fk(poses[n], contacts), Ws = W('sit'), Wt = W('top');
const set = F8.trySet(ex);
set('Trunk lean', 'setup', `${F.deg(CB.trunkFromVertical(Ws))} from vertical, hands ${r1(Ws.pelvis.p[0] - T.r[0])} cm behind the pelvis`); set('Trunk lean', 'peak', `${F.deg(CB.trunkFromVertical(Wt))} from vertical with the legs up`);
set('Leg raise', 'setup', 'Heels on the mat'); set('Leg raise', 'peak', `Legs ${F.deg(CA.legFromFloor(Wt, 'r'))} from the floor, heels ${r1(CA.minOf(Wt, ['foot_r', 'calf_r', 'shank_r']))} cm up`);
set('Knees', 'setup', `≈${Math.round(F.H.kneeOf(Ws, 'r'))}° (straight)`); set('Knees', 'peak', 'Unchanged');
set('Tempo', 'setup', `${ph.setup} s seated`); set('Tempo', 'peak', '1 s up, 5 s hold, 1.2 s down');
F.finish(ex, ID, { measure: 'hipFlexion', bad: (rep) => [] });
console.log('  T', JSON.stringify(T), 'elbow', F.P.elbowAngle(Ws, 'r').toFixed(0), F.P.elbowAngle(Wt, 'r').toFixed(0), 'heel', r1(CA.minOf(Wt, ['foot_r', 'calf_r', 'shank_r'])));
