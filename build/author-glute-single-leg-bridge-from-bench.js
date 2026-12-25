// Glute Single Leg Bridge from Bench:
// lying on the back on the floor, the right heel on top of a flat bench (about 40 cm, toes pulled up a
// little), the left leg held straight up in line with the right thigh, arms on the floor by the sides (planted). Drive
// through the right heel and lift the pelvis until shoulders, hips and knee line up, squeeze, lower slowly. The b6-14
// makeBridge solve with the right ankle on the bench top and the left leg FK (lift option). Interpreted as the
// one-leg, feet-elevated version (the bodyweight bench hip thrust with the shoulders on the bench is already in the
// library as single-leg-hip-thrust). Authored on the right (the player mirrors).
const L = require('./lib');
const { r1 } = L;
const H = require('./families/hips');
const D = require('./families/dumbbell');
const X = require('./families/b6-14');
const Bf = require('./families/b4-floorpush');
const C = require('./families/b7-20');

const m = C.meta({
  id: 'glute-single-leg-bridge-from-bench', name: 'Glute Single Leg Bridge from Bench', url: '',
  aliases: ['Single-leg feet-elevated glute bridge', 'One-leg bench bridge (foot up)'], bodyPart: 'Hips (gluteus maximus)', secondary: ['Thighs (hamstrings)', 'Core'], equipment: ['Flat bench', 'Mat'],
  mechanics: 'Isolation (hip extension)', plane: 'Sagittal', side: 'right', cam: 'side', difficulty: 'Intermediate',
  muscles: { target: ['glute_max_r'], synergist: ['hamstrings_r'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'spinal_extensors_r', 'spinal_extensors_l', 'glute_med_r', 'hip_flexors_l', 'quads_l'], lengthened: ['hip_flexors_r'] },
  notes: { glute_max_r: 'Drives the hips up on one leg (Lehecka 2017 single-leg bridges).', hamstrings_r: 'Work hard with the foot raised (clinical opinion).', core: 'Stops the pelvis dropping or twisting.', obliques_r: 'Keep the pelvis level.', obliques_l: 'Keep the pelvis level.', spinal_extensors_r: 'Hold the top position.', spinal_extensors_l: 'Hold the top position.', glute_med_r: 'Keeps the pelvis level on one leg (Boren 2011).', hip_flexors_l: 'Hold the free leg up.', quads_l: 'Keep the free knee straight.', hip_flexors_r: 'Lengthen at the top.' },
  breathing: { pattern: 'Breathe out as the hips rise, breathe in as they lower.', cadence: 'About 1.5 s up, 1 s squeeze, 2 s down' },
  rx: { sets: '2-3', reps: '8-12 per leg', tempo: '1.5-1-2-0', progression: 'Longer squeeze, then a weight on the hips' },
  phases: [
    { id: 'setup', label: 'Feet on the bench', end: 0.8, cue: 'Lie on the back, right heel on a flat bench, left leg straight up, arms by the sides.', w: 0.1 },
    { id: 'up', label: 'Hips up', end: 2.3, breath: 'exhale', cue: 'Breathe out, press the right heel into the bench and lift the hips level until knee, hips and shoulders line up.', w: 1 },
    { id: 'hold', label: 'Squeeze', end: 3.3, cue: 'Squeeze the glute; keep the pelvis level, ribs down.', w: 1 },
    { id: 'down', label: 'Lower', end: 5.3, breath: 'inhale', cue: 'Breathe in and lower the hips slowly to the floor.', w: 0.2 },
    { id: 'reset', label: 'Reset', end: 6.0, cue: 'Touch down lightly; repeat, then switch legs.', w: 0.1 },
  ],
  mistakes: [['Pelvis dropping on the free-leg side', 'Keep both hip bones level; lift less high.'], ['Arching the low back at the top', 'Stop when the body is in a straight line.'], ['Pushing off the arms', 'Arms rest lightly on the floor.'], ['Hamstring cramp', 'Move the bench a little closer.']],
  kin: [['Hip extension', 'Hips rise to neutral on one leg (knee-hip-shoulder line straight) (Lehecka 2017)', ['lehecka2017', 'boren2011']], ['Knee flexion', 'About 90 degrees at the top (clinical opinion)', []], ['Hip height', 'Hips rise well above the floor (clinical opinion)', []], ['Tempo', 'Controlled up, squeeze, slow down (clinical opinion)', []]],
  safety: { cautions: ['Use a stable bench that cannot slide.', 'Neck: keep the weight on the upper back, not the neck.'], modify: ['Free leg bent instead of straight.'], regressions: ['Glute bridge two legs on bench.'], progressions: ['Weight on the hips.', 'Single leg hip thrust.'] },
  act: { glute_max_r: [0.1, 0.75], hamstrings_r: [0.08, 0.55], core: [0.12, 0.35], obliques_r: [0.08, 0.25], obliques_l: [0.08, 0.25], spinal_extensors_r: [0.08, 0.3], spinal_extensors_l: [0.08, 0.3], glute_med_r: [0.06, 0.35], hip_flexors_l: [0.2, 0.25], quads_l: [0.15, 0.2] },
  props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [180, 0.6, 70] }],
  guides: [{ id: 'hipPath', kind: 'path', joint: 'pelvis', from: 0.8, to: 2.3, label: 'Hips rise' }],
  checks: { plantedContacts: ['leg_r', 'arm_r', 'arm_l'] },
});

const BH = 40, PITCH = +(process.env.PITCH || -30);
const qR = H.footQ(PITCH, 0), rot = (s) => (s === 'r' ? qR : L.Q.mirrorZ(qR));
const ankleY = (s) => { const A = [0, 20, s === 'r' ? 10 : -10]; return +(BH + 20 - Bf.footMin(A, rot(s), s) + 0.03).toFixed(2); }; // heel on the bench top
const Bq = X.makeBridge({ kneeTop: +(process.env.KT || 90), footRot: rot, ankleY });
const one = (f) => { const q = Bq.poseAt(f); return Bq.poseAt(f, { lift: { s: 'l', ch: { hip: { flex: r1(q.ch.hip_r.flex + 4), abd: 2, rot: 0 }, knee: { flex: 4 }, ankle: { dorsi: 0 } } } }); };
const poses = Object.fromEntries(Object.entries({ lie: 0, u25: 0.25, u50: 0.5, u75: 0.75, top: 1, squeeze: 1.02, d75: 0.75, d50: 0.5, d25: 0.25, touch: 0.03 }).map(([k, f]) => [k, one(f)]));
const keyframes = [{ t: 0, pose: 'lie' }, { t: 0.8, pose: 'lie' }, { t: 1.2, pose: 'u25' }, { t: 1.6, pose: 'u50' }, { t: 1.95, pose: 'u75' }, { t: 2.3, pose: 'top' }, { t: 2.8, pose: 'squeeze' }, { t: 3.3, pose: 'top' },
  { t: 3.8, pose: 'd75' }, { t: 4.3, pose: 'd50' }, { t: 4.8, pose: 'd25' }, { t: 5.3, pose: 'touch' }, { t: 5.6, pose: 'lie' }, { t: 6.0, pose: 'lie' }];
// bench under the feet: pad from 10 cm behind the ankles (toward the head) running away from the athlete
const bench = D.bench({ x: r1(Bq.AX + 18), seat: 56, height: BH, width: 30, angle: 0, back: 50, side: 1 }).prop;
const pad = { id: 'pad', center: [r1(Bq.AX + 18 - 28 + 53), BH - 6, 0], size: [106, 6, 30] };
const Wl = L.fk(poses.lie, Bq.contacts), Wt = L.fk(poses.top, Bq.contacts);
C.finish({
  meta: m, contacts: Bq.contacts, poses, keyframes, props: [bench], planted: ['leg_r', 'arm_r', 'arm_l'], measure: 'rootTravel', pad: 2, label: 'glute-single-leg-bridge-from-bench',
  boxes: [{ box: pad, skip: /^(hand|thumb|foot)_/ }], kin: (set) => {
    set('Hip extension', 'setup', `Hip ≈${Math.round(poses.lie.ch.hip_r.flex)}° flexion (lying)`); set('Hip extension', 'peak', `≈${Math.round(poses.top.ch.hip_r.flex)}° (knee-hip-shoulder line ${Math.round(Bq.lineAt(Wt))}°)`);
    set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wl, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}° at the top; left leg straight, in line with the right thigh`);
    set('Hip height', 'setup', `Hip joint ${r1(Wl.hip_r.p[1])} cm above the floor; right heel on a ${BH} cm bench`); set('Hip height', 'peak', `${r1(Wt.hip_r.p[1])} cm (+${r1(Wt.hip_r.p[1] - Wl.hip_r.p[1])} cm)`);
    set('Tempo', 'setup', 'Lying 0.8 s'); set('Tempo', 'peak', '1.5 s up, 1.0 s squeeze, 2.0 s down, 0.7 s reset');
  },
});
console.log('  feet x', Bq.AX, 'roll', Bq.DP_TOP);
