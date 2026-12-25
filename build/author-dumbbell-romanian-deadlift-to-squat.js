// Dumbbell Romanian Deadlift to Squat: feet hip width, a dumbbell in each hand
// hanging at the sides (neutral grip). One Romanian deadlift (soft knees, hips back, neutral spine, dumbbells to about
// mid-shin beside the legs), stand tall, then one squat to about parallel with the dumbbells hanging beside the legs,
// stand. Both feet planted. Bilateral. Hinge and balance from build/families/b3-back.js hinge() (as in
// author-dumbbell-romanian-deadlift.js) with the side-hanging arms of hangToLegs('side').
const L = require('./lib');
const { r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const B = require('./families/b3-back');
const DBH = require('./families/dumbbell');
const H = require('./families/b7-15');

const m = H.meta({
  id: 'dumbbell-romanian-deadlift-to-squat', name: 'Dumbbell Romanian Deadlift to Squat', url: '',
  aliases: ['RDL to squat', 'Dumbbell hinge and squat combo', 'Romanian deadlift squat complex'],
  bodyPart: 'Thighs (hamstrings, quadriceps)', secondary: ['Hips (glutes)', 'Lower back', 'Forearms (grip)'], equipment: ['Dumbbell (two)'], difficulty: 'Intermediate',
  mechanics: 'Compound (hip hinge plus squat)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['hamstrings*', 'glute_max*', 'quads*'], synergist: ['adductors*', 'spinal_extensors*', 'calves*'], stabilizer: ['core', 'forearm_flexors*', 'upper_traps*', 'lats*', 'rhomboids_midtrap*'], lengthened: ['hamstrings*'] },
  notes: { hamstrings: 'Lengthen and work hardest in the Romanian deadlift (Lee 2018).', glute_max: 'Hip extensor in both the hinge and the squat (Lee 2018; clinical opinion).', quads: 'Mostly worked in the squat half (clinical opinion).',
    spinal_extensors: 'Hold the spine neutral in the hinge (Lee 2018).', lats: 'Keep the dumbbells close to the legs (clinical opinion).' },
  breathing: ['Breathe in and brace before each half, breathe out as you stand.', 'About 2 s down and 1.2 s up for each half'],
  rx: ['3', '6-10 (one hinge plus one squat each)', '2-0-1-0', '2 times a week', 'Heavier dumbbells, or a pause at the bottom of each half. Pick a load you can hinge with a neutral spine.'],
  phases: [['setup', 'Stand tall, dumbbells at the sides', 0, 0.6, 'natural', 0.15, 'Feet hip width, a dumbbell in each hand at the sides, palms in, shoulders down.'],
    ['hinge', 'Romanian deadlift down', 0.6, 2.6, 'inhale', 0.7, 'Soften the knees and push the hips back; the dumbbells slide down beside the legs, back flat.'],
    ['hingeBottom', 'Bottom of the hinge', 2.6, 2.9, 'hold', 0.75, 'Dumbbells about mid-shin, hamstrings loaded, spine neutral.'],
    ['hingeUp', 'Stand up from the hinge', 2.9, 4.1, 'exhale', 0.9, 'Drive the hips forward and stand tall.'],
    ['squat', 'Squat down', 4.1, 5.9, 'inhale', 0.65, 'Brace and sit straight down between the heels, knees over the toes, chest up.'],
    ['squatBottom', 'Bottom of the squat', 5.9, 6.2, 'hold', 0.7, 'Thighs about parallel, heels down.'],
    ['squatUp', 'Stand up', 6.2, 7.4, 'exhale', 0.95, 'Drive the floor away and stand tall.'],
    ['reset', 'Reset', 7.4, 8.0, 'natural', 0.15, 'Stand tall and reset the brace.']],
  mistakes: [['Rounding the back in the hinge', 'Stop the hinge where the spine starts to round; keep the chest long.'], ['Squatting the hinge (too much knee bend)', 'In the Romanian deadlift the knees stay softly bent while the hips go back.'],
    ['Hinging the squat (chest dropping)', 'In the squat the hips go down, not back; keep the chest up.'], ['Dumbbells swinging away from the legs', 'Keep them close, sliding beside the legs.']],
  kin: [['Hip flexion', 'Romanian deadlift to about 90-100 degrees of hip flexion with the knees nearly straight (Lee 2018 compared conventional and Romanian deadlifts)', ['lee2018']],
    ['Knee flexion', 'About 15-25 degrees in the hinge; about 90-110 degrees in the squat (clinical opinion; Straub 2024)', ['straub2024']], ['Trunk inclination', 'Near horizontal at the bottom of the hinge; fairly upright in the squat (clinical opinion)', []],
    ['Tempo', 'About 2 s down and 1 s up for each half (clinical opinion)', []]],
  sources: ['lee2018', 'straub2024'],
  safety: { cautions: ['Low back pain: shorten the hinge or skip it.'], modify: ['Tight hamstrings: hinge only to the knees.'], regressions: ['Bodyweight hip hinge, then bodyweight squat.'], progressions: ['Heavier dumbbells.', 'Pause at the bottom of each half.'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 6, label: 'Side' }, threeQuarter: { yaw: 50, pitch: 14, label: '3/4' } },
  guides: [{ id: 'hipPath', kind: 'path', joint: 'pelvis', from: 0.6, to: 2.6, label: 'Hips back in the hinge' }],
  planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], measure: 'hipFlexion',
});

const F = makeFamily({ toe: 8, half: 11 });
const SIZE = [32, 12, 12], DSZ = { length: SIZE[0], diameter: SIZE[1] };
const feet = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
function at(pitch, knee, spine) {
  return B.hinge(F, {
    pitch, knee, feet, spine, sc: { protract: 0, elevate: -2 }, size: DSZ, kg: 10, midfoot: 5,
    arms: (p) => { const q = B.hangToLegs(p, F, { mode: 'side', size: DSZ, clear: 2.5 }); delete q.__handle; B.mirrorArm(q); q.ch.sc_l = clone(q.ch.sc_r); return q; },
  }).pose;
}
const lerp = (a, b, f) => r1(a + (b - a) * f);
const hingeAt = (f) => { const g = f * f * (3 - 2 * f) * 0.35 + f * 0.65; return at(r1(-76 * g), r1(6 + 16 * Math.min(1, f / 0.35)), { l5: r1(-3 * g), t12: 0, t6: r1(1 * g) }); };
const squatAt = (f) => { const g = 1 - (1 - f) ** 1.5; return at(r1(-34 * g), lerp(6, 102, f), { l5: r1(-4 * g), t12: r1(-2 * g), t6: r1(1 * g) }); };
const poses = { stand: hingeAt(0) };
[0.25, 0.5, 0.75, 1].forEach((f, i) => { poses[`h${i + 1}`] = hingeAt(f); poses[`s${i + 1}`] = squatAt(f); });
poses.hSettle = hingeAt(0.985); poses.sSettle = squatAt(0.99);
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.6, pose: 'stand' }, { t: 1.1, pose: 'h1' }, { t: 1.6, pose: 'h2' }, { t: 2.1, pose: 'h3' }, { t: 2.6, pose: 'h4' }, { t: 2.75, pose: 'hSettle' }, { t: 2.9, pose: 'h4' },
  { t: 3.2, pose: 'h3' }, { t: 3.5, pose: 'h2' }, { t: 3.8, pose: 'h1' }, { t: 4.1, pose: 'stand' }, { t: 4.55, pose: 's1' }, { t: 5.0, pose: 's2' }, { t: 5.45, pose: 's3' }, { t: 5.9, pose: 's4' },
  { t: 6.05, pose: 'sSettle' }, { t: 6.2, pose: 's4' }, { t: 6.5, pose: 's3' }, { t: 6.8, pose: 's2' }, { t: 7.1, pose: 's1' }, { t: 7.4, pose: 'stand' }, { t: 8.0, pose: 'stand' }];
const props = [B.heldProp('r', 'handle', SIZE), B.heldProp('l', 'handle', SIZE)];
const ex = H.assemble(m, { contacts: F.contacts, poses, keyframes, props });
const rep = B.sweep(ex, { held: ['r', 'l'].map((side) => ({ side, grip: 'handle', size: DSZ })), fixed: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'] });
const Wt = F.fk(poses.stand), Wh = F.fk(poses.h4), Ws = F.fk(poses.s4);
const dbH = DBH.dumbbellAt(Wh, 'r', 'handle', DSZ);
H.kin(ex, {
  'Hip flexion': [`≈${Math.round(poses.stand.ch.hip_r.flex)}°`, `≈${Math.round(poses.h4.ch.hip_r.flex)}° in the hinge, ≈${Math.round(poses.s4.ch.hip_r.flex)}° in the squat (joint channel)`],
  'Knee flexion': [`≈${Math.round(B.kneeOf(Wt, 'r'))}°`, `≈${Math.round(B.kneeOf(Wh, 'r'))}° in the hinge, ≈${Math.round(B.kneeOf(Ws, 'r'))}° in the squat`],
  'Trunk inclination': [`≈${Math.round(B.trunkLean(Wt))}°`, `≈${Math.round(B.trunkLean(Wh))}° in the hinge, ≈${Math.round(B.trunkLean(Ws))}° in the squat`],
  Tempo: ['Stand 0.6 s', `Hinge 2 s down (handles ${r1(dbH.c[1])} cm off the floor), 1.2 s up; squat 1.8 s down, 1.2 s up`],
});
H.finish(ex, m, { pad: 6, extra: rep, fails: rep.dbFloor < 0 || rep.dbBody < -0.5 ? ['dumbbell through the floor or body'] : [] });
