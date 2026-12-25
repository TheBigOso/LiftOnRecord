// Single Leg Deadlift with Knee Lift.
// Bodyweight, hands on the hips: balanced on the left leg (stance knee soft), hinge forward with a flat back
// while the free right leg reaches back in line with the trunk until the trunk is near horizontal; drive the stance hip
// forward to stand tall and keep going straight into a knee lift, the right knee driven up to hip height; pause, then
// reach the leg back into the next hinge. The left foot stays planted all loop. Authored right leg free (left leg works;
// the player mirrors). Built on the lunge family (build/families/lunge.js) through b8-59 hingeSpec.
const L = require('./lib');
const { r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const H = require('./families/b8-59');

const m = H.meta({
  id: 'single-leg-deadlift-with-knee-lift', name: 'Single Leg Deadlift with Knee Lift', url: '',
  aliases: ['Single-leg RDL to knee drive', 'Single-leg hinge with high knee', 'Bodyweight single-leg deadlift knee-up'],
  bodyPart: 'Hips (glutes, hamstrings)', secondary: ['Thighs (hamstrings)', 'Hip flexors', 'Core (balance)'], equipment: ['Body weight'], difficulty: 'Intermediate',
  mechanics: 'Compound (single-leg hip hinge plus hip flexion)', plane: 'Sagittal', laterality: 'Unilateral (one leg at a time)', side: 'right',
  muscles: { target: ['glute_max_l', 'hamstrings_l'], synergist: ['spinal_extensors*', 'adductors_l', 'hip_flexors_r', 'glute_max_r'], stabilizer: ['glute_med_l', 'core', 'calves_l', 'tibialis_l', 'quads_l'], lengthened: ['hamstrings_l'] },
  notes: { glute_max_l: 'Extends the stance hip out of the hinge (single-leg deadlift prime mover).', hamstrings_l: 'Lengthen under load in the hinge and extend the hip (clinical opinion).', spinal_extensors: 'Hold the back flat while the trunk tips forward (clinical opinion).',
    hip_flexors_r: 'Drive the free knee up to hip height and hold it there.', glute_max_r: 'Holds the free leg back in line with the trunk in the hinge.', glute_med_l: 'Keeps the pelvis level on the single stance leg (clinical opinion).' },
  breathing: ['Inhale as you hinge, exhale as you stand and drive the knee up.', 'About 1.6 s down, 1.4 s up into the knee lift, short pause'],
  rx: ['2-3', '8-10 each leg', '2-0-1-1', '2-3 times a week', 'Slower hinge, then hold a dumbbell or kettlebell in the opposite hand.'],
  phases: [['setup', 'Stand tall', 0, 0.8, 'natural', 0.15, 'Stand tall, hands on the hips, weight on the left foot.'],
    ['shift', 'Free foot lifts', 0.8, 1.2, 'natural', 0.3, 'Lift the right foot just off the floor; stance knee soft.'],
    ['hinge', 'Hinge', 1.2, 2.8, 'inhale', 0.85, 'Hinge at the hip with a flat back; the right leg reaches back in line with the trunk.'],
    ['bottom', 'Bottom', 2.8, 3.1, 'hold', 1, 'Trunk near horizontal, hips square to the floor.'],
    ['drive', 'Stand into the knee lift', 3.1, 4.5, 'exhale', 0.9, 'Drive the left hip forward to stand and bring the right knee up to hip height.'],
    ['hold', 'Knee lift', 4.5, 4.9, 'hold', 0.6, 'Pause tall on one leg, knee at hip height.'],
    ['reset', 'Foot down', 4.9, 6.0, 'natural', 0.15, 'Lower the foot back beside the left and reset; repeat, then switch legs.']],
  mistakes: [['Rounding the back in the hinge', 'Hinge only as far as the back stays flat.'], ['Hips opening to the side', 'Point the free toes at the floor; hips square.'],
    ['Leaning back in the knee lift', 'Stand tall and brace; the knee only goes to hip height.'], ['Locking the stance knee', 'Keep a soft knee throughout.']],
  kin: [['Trunk', 'Hinge to near horizontal with a neutral spine (standard technique)', []], ['Free leg', 'Extends back in line with the trunk, then flexes to hip height (standard technique)', []],
    ['Stance knee', 'Soft, about 10-20 degrees (standard technique)', []], ['Tempo', 'Controlled hinge, crisp knee lift (clinical opinion)', []]],
  sources: [],
  safety: { cautions: ['Hamstring or low-back pain: shorten the hinge.'], modify: ['Touch the free toes down between reps for balance.', 'Hold a wall or rail with one hand.'], regressions: ['Kickstand (B-stance) Romanian deadlift.', 'Standing knee lift alone.'], progressions: ['Hold a dumbbell in the opposite hand.', 'Add a small hop at the top.'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 6, label: 'Side' }, threeQuarter: { yaw: 40, pitch: 14, label: '3/4' } },
  guides: [{ id: 'trunkPath', kind: 'path', joint: 'neck_c7', from: 1.2, to: 2.8, label: 'Hinge' }],
  planted: ['leg_l'], still: ['ankle_l', 'toe_l'], measure: 'hipFlexion',
});

const F = makeFamily({ toe: 6, half: 9 });
const LEFT = { c: 'flat', x: 0, z: -9 };
const P = (s) => F.pose(Object.assign(clone(s), { arms: H.capNeck(F.handsOnHips) }));
const hg = (o) => H.hingeSpec(F, Object.assign({ left: LEFT }, o));
const stand = F.stand({ r: { c: 'flat', x: 0, z: 9 }, l: LEFT }, { knee: 4, side: 'l' });
const hinge = (f) => hg({ hinge: 78 * f, knee: 8 + 10 * f, leg: 4 + 76 * f, freeKnee: r1(8 + 30 * (1 - f) ** 2), footPitch: r1(12 + 55 * f), spine: { l5: -1, t12: 1 * f, t6: 1 * f } });
// free leg by thigh angle a (deg forward of vertical) and knee flexion k: ankle point from the hip
const legAt = (a, k, o = {}) => hg(Object.assign({ hinge: 2, knee: 8, freeKnee: k, foot: (W) => H.footFromHip(W.hip_r.p, a, k, 9) }, o));
const poses = {
  stand: P(stand), lift: P(hinge(0.04)),
  h25: P(hinge(0.25)), h50: P(hinge(0.5)), h75: P(hinge(0.75)), bottom: P(hinge(1)), settle: P(hinge(0.985)),
  u60: P(hinge(0.6)), u25: P(hinge(0.25)), pass: P(legAt(5, 45, { footPitch: 10 })), k50: P(legAt(50, 80, { footPitch: 20 })), knee: P(legAt(88, 90, { footPitch: 25 })), kneeHold: P(legAt(90, 90, { footPitch: 25 })), k40: P(legAt(40, 70, { footPitch: 15 })),
  preLand: P(hg({ hinge: 0, knee: 5, freeKnee: 6, leg: 0, footPitch: 0, foot: () => [0, F.ANK_FLAT + 1.6, 9] })),
};
const keyframes = [['stand', 0], ['stand', 0.8], ['lift', 1.2], ['h25', 1.6], ['h50', 2.0], ['h75', 2.4], ['bottom', 2.8], ['settle', 2.95], ['bottom', 3.1],
  ['u60', 3.45], ['u25', 3.75], ['pass', 3.95], ['k50', 4.2], ['knee', 4.5], ['kneeHold', 4.9], ['k40', 5.3], ['preLand', 5.65], ['stand', 5.8], ['stand', 6.0]].map(([pose, t]) => ({ t, pose }));
const ex = H.assemble(m, { contacts: F.contacts, poses, keyframes, props: [] });
const rep = F.report(ex), Wb = F.fk(poses.bottom), Wk = F.fk(poses.knee), Ws = F.fk(poses.stand);
H.kin(ex, {
  Trunk: [`≈${Math.round(F.trunkLean(Ws))}° from vertical`, `≈${Math.round(F.trunkLean(Wb))}° forward at the bottom`],
  'Free leg': ['Beside the stance leg', `Hip ${Math.round(poses.bottom.ch.hip_r.flex)}° in the hinge (in line with the trunk); ${Math.round(poses.knee.ch.hip_r.flex)}° hip, ≈${Math.round(F.kneeOf(Wk, 'r'))}° knee in the knee lift`],
  'Stance knee': [`≈${Math.round(F.kneeOf(Ws, 'l'))}°`, `≈${Math.round(F.kneeOf(Wb, 'l'))}° at the bottom`],
  Tempo: ['Stand 0.8 s', '1.6 s hinge, 0.3 s pause, 1.4 s up into the knee lift, 0.4 s hold, 1.1 s down'],
});
H.finish(ex, m, { extra: rep });
for (const k of ['bottom', 'knee']) { const W = F.fk(poses[k]); console.log(k, JSON.stringify(poses[k].ch.hip_r), JSON.stringify(poses[k].ch.hip_l), 'kneeR', Math.round(F.kneeOf(W, 'r')), 'ankleR', W.ankle_r.p.map(r1), 'root', poses[k].root.pos); }
