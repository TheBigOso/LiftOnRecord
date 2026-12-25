// Dumbbell Seated Single Arm Front Raise.
// Seated tall on the end of a flat bench (no back support), thighs on the seat, feet flat (planted leg
// contacts), left hand resting on the left thigh. The right dumbbell hangs beside the bench, palm in, elbow soft; the arm
// rises forward, coming in to in front of the right shoulder as it rises with the palm turning down, to shoulder height:
// 1.8 s up, 0.4 s pause, 2 s down. Same seat and arm path as the seated front raise (author-seated-dumbbell-front-raise.js)
// with one arm. Authored right (the player mirrors), handle grip.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const S = require('./families/b4-shoulders2');
const M = require('./families/b7-13');

const meta = M.meta({
  id: 'dumbbell-seated-single-arm-front-raise', name: 'Dumbbell Seated Single Arm Front Raise', url: '',
  aliases: ['Seated one-arm dumbbell front raise', 'Seated single-arm forward raise'],
  bodyPart: 'Shoulders (anterior deltoid)', secondary: ['Chest (upper)', 'Core'], equipment: ['Dumbbell', 'Flat bench'],
  difficulty: 'Beginner', mechanics: 'Isolation (shoulder)', plane: 'Sagittal', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['ant_deltoid_r'], synergist: ['pec_r', 'lat_deltoid_r', 'serratus_r', 'upper_traps_r'], stabilizer: ['infraspinatus_r', 'obliques*', 'spinal_extensors*', 'core'] },
  notes: {
    ant_deltoid_r: 'Main mover: shoulder flexion. The frontal raise gave the highest anterior deltoid activity in the lifting phase among the raises tested (Coratella 2020; standing).',
    pec_r: 'The clavicular head helps flex the shoulder; it was most active in the frontal raise (Coratella 2020).',
    lat_deltoid_r: 'Helps hold the arm up; medial deltoid activity was lower in the frontal raise than in lateral raises (Coratella 2020).',
    serratus_r: 'Upward rotation of the shoulder blade as the arm rises.', upper_traps_r: 'Supports the shoulder blade near the top.',
    infraspinatus_r: 'Rotator cuff: keeps the ball of the shoulder centred.', 'obliques*': 'Stop the trunk twisting or leaning with the one-sided load (clinical opinion).',
    'spinal_extensors*': 'Keep the spine tall against the load in front.', core: 'Holds the trunk still; no rocking back on the seat.',
  },
  breathing: ['Breathe out as you raise, breathe in as you lower.', 'About 2 s up, short pause, about 2 s down (Coratella 2020 used 2-0.5-2)'],
  rx: ['2-4 per arm', '10-15', '2-0.5-2 (up-pause-down, seconds; Coratella 2020)', '1-2 times a week', 'Add reps, then 1-2 kg; standing single-arm front raise'],
  phases: [['setup', 'Dumbbell at the side', 0, 0.6, 'natural', 0.15, 'Sit tall on the end of the bench, feet flat, left hand on the left thigh. Dumbbell beside the bench in the right hand, palm in, elbow soft.'],
    ['raise', 'Raise forward', 0.6, 2.4, 'exhale', 1, 'Breathe out and raise the arm forward, palm turning down, to in front of the shoulder.'],
    ['top', 'Shoulder height', 2.4, 2.8, 'hold', 0.85, 'Stop at shoulder height; trunk tall, no leaning back.'],
    ['lower', 'Lower slowly', 2.8, 4.8, 'inhale', 0.7, 'Lower slowly in about 2 s.'],
    ['reset', 'Pause at the side', 4.8, 5.4, 'natural', 0.15, 'Brief pause beside the bench and repeat; switch arms after the set.']],
  mistakes: [['Rocking back to swing the dumbbell up', 'Sit tall, brace, use a lighter dumbbell.'],
    ['Twisting the trunk toward the working arm', 'Keep both shoulders square to the front.'],
    ['Raising far above shoulder height', 'Stop at shoulder height; the front delt does most of its work below it.']],
  kin: [['Shoulder flexion', 'From the side to about 90 degrees (the range tested by Coratella 2020)', ['coratella2020']],
    ['Elbow flexion', 'Elbow soft, about 10-15 degrees (clinical opinion)'],
    ['Grip', 'Palm in at the start, palm down at shoulder height (clinical opinion)'],
    ['Seat', 'Upright on the end of a flat bench, feet flat (clinical opinion)'],
    ['Tempo', '2 s up, 0.5 s pause, 2 s down in Coratella 2020', ['coratella2020']]],
  sources: ['coratella2020', 'campos2020'],
  safety: { cautions: ['A pinching feeling in the front of the shoulder is a reason to lower the range or stop.'],
    modify: ['Shoulder discomfort: raise with the palm in (thumb up).'], regressions: ['Lighter dumbbell.', 'Seated front raise with both arms and a light load.'],
    progressions: ['Standing single-arm front raise.', 'Slower lowering (3 s).'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'],
  guides: [{ id: 'dbPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 2.4, label: 'Forward to shoulder height' }],
});

const base0 = S.benchEnd({ footAhead: -8 });
// left hand rests on the left thigh, a hand length behind the knee, palm down
const W0 = L.fk(base0.pose, base0.contacts);
const onThigh = V.add(V.add(V.scale(W0.knee_l.p, 0.62), V.scale(W0.hip_l.p, 0.38)), [-2, 9.5, 0]);
const pL = M.armTo(base0.pose, 'l', { wrist: onThigh, palm: [0.25, -1, 0], wPalm: 3, guess: { plane: 40, elev: 25, axial: 0, flex: 60, pron: 90 }, contacts: base0.contacts });
const errL = pL.__err; delete pL.__err;
const sm = (x) => x * x * (3 - 2 * x), E0 = 22, P0 = 18, P1 = 84;
const key = (name, f) => {
  const elev = E0 + (88 - E0) * f, w = sm(Math.min(1, f / 0.6)), plane = P0 + (P1 - P0) * w;
  return { name, plane, elev, axial: -20 - 40 * w, flex: 12 - 2 * f, pron: 90 + 70 * w, palm: S.palmDown(elev, plane), sc: { protract: r1(2 + 4 * f), elevate: r1(4 * f * f) } };
};
const { poses: raw, err } = F.armKeys(pL, [key('r0', 0), key('r1', 0.25), key('r2', 0.5), key('r3', 0.75), key('r4', 1)], base0.contacts);
const poses = Object.fromEntries(Object.entries(raw).map(([k, p]) => [k, M.copyArm(clone(p), pL, 'l')]));
const T = M.phaseT(meta);
const keyframes = M.upDown(['r0', 'r1', 'r2', 'r3', 'r4'], { u0: T.raise.start, u1: T.raise.end, d0: T.lower.start, d1: T.lower.end, D: meta.timeline.duration });
const ex = H.module_(meta, base0.contacts, poses, keyframes);
ex.props = [base0.bench.prop, ...S.handProps(['r'])];
const box = { center: base0.bench.prop.center, size: base0.bench.prop.size };
const rep = S.scan(ex, { sides: ['r'], box });
F.gate(meta.exercise.id, rep, { minClear: 0.5 });
const Wb = L.fk(poses.r0, base0.contacts), Wt = L.fk(poses.r4, base0.contacts), set = H.setKin(ex);
const tf = V.angle(V.sub(Wb.neck_c7.p, Wb.pelvis.p), [0, 1, 0]);
M.setMeasure(ex, 'trunkFlexion', 3);
set('Shoulder flexion', 'setup', `≈${Math.round(S.humElev(Wb))}° (dumbbell beside the bench)`); set('Shoulder flexion', 'peak', `≈${Math.round(S.humElev(Wt))}° (hand ${Math.round(Wt.wrist_r.p[1] - Wt.shoulder_r.p[1])} cm vs the shoulder joint)`);
set('Elbow flexion', 'setup', `≈${Math.round(S.elbowAng(Wb))}°`); set('Elbow flexion', 'peak', `≈${Math.round(S.elbowAng(Wt))}°`);
set('Grip', 'setup', 'palm in'); set('Grip', 'peak', 'palm down');
set('Seat', 'setup', `bench end, seat 45 cm; trunk ≈${Math.round(tf)}° from vertical, left hand on the thigh`); set('Seat', 'peak', 'unchanged');
set('Tempo', 'setup', 'Pause 0.6 s at the bottom'); set('Tempo', 'peak', '1.8 s up, 0.4 s at the top, 2.0 s down');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ errL, err, ...rep })}`);
