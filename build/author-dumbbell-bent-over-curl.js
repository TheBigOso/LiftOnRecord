// Dumbbell Bent Over Curl: feet hip width, knees soft, hinged forward at the
// hips to about 45 degrees with a neutral spine, a dumbbell in each hand hanging straight down from the shoulders, palms
// facing forward (supinated). Curl both dumbbells toward the shoulders keeping the upper arms hanging vertical, squeeze,
// lower slowly. Both feet planted. Bilateral. Hinge and balance from build/families/b3-back.js hinge() (as in the
// bent-over row and Romanian deadlift); arms solved with the b7-15 armTo (upper arm vertical, forearm swinging forward).
const L = require('./lib');
const { V, rig, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const B = require('./families/b3-back');
const C = require('./families/b3-curls');
const K = require('./families/b4-squats2');
const H = require('./families/b7-15');

const m = H.meta({
  id: 'dumbbell-bent-over-curl', name: 'Dumbbell Bent Over Curl', url: '',
  aliases: ['Bent-over dumbbell biceps curl', 'Hinged dumbbell curl', 'Hanging-arm dumbbell curl'],
  bodyPart: 'Upper arms (biceps)', secondary: ['Forearms', 'Lower back (isometric)', 'Hamstrings (isometric)'], equipment: ['Dumbbell (two)'], difficulty: 'Intermediate',
  mechanics: 'Isolation (elbow flexion)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['biceps*'], synergist: ['forearm_extensors*', 'forearm_flexors*'], stabilizer: ['spinal_extensors*', 'hamstrings*', 'glute_max*', 'core', 'post_deltoid*', 'rhomboids_midtrap*'] },
  notes: { biceps: 'Elbow flexion with the shoulder flexed so the upper arm hangs vertical; the curl is hardest near the top (Oliveira 2009 on shoulder position in curls).', forearm_extensors: 'Brachioradialis assists the curl (Marcolin 2018).',
    spinal_extensors: 'Hold the hinged trunk (clinical opinion).', hamstrings: 'Hold the hinge isometrically (clinical opinion).' },
  breathing: ['Breathe out as you curl, in as you lower; keep the trunk braced throughout.', 'About 1.2 s up, 2 s down'],
  rx: ['3', '10-12', '1-1-2-0', '2 times a week', 'Heavier dumbbells or a slower lowering. The hinge limits the load; keep the back flat.'],
  phases: [['setup', 'Hinge, arms hanging', 0, 0.6, 'natural', 0.2, 'Hinge to about 45 degrees with a flat back, knees soft, dumbbells hanging, palms forward.'],
    ['lift', 'Curl', 0.6, 1.8, 'exhale', 0.85, 'Keep the upper arms still and curl the dumbbells toward the shoulders.'],
    ['top', 'Squeeze', 1.8, 2.1, 'hold', 1, 'Squeeze the biceps at the top.'],
    ['lower', 'Lower', 2.1, 4.1, 'inhale', 0.55, 'Lower slowly to straight arms.'],
    ['reset', 'Reset', 4.1, 4.8, 'natural', 0.2, 'Arms long, back flat, brace.']],
  mistakes: [['Rounding the back', 'Keep the chest long and the spine neutral; hinge less if needed.'], ['Swinging the upper arms', 'Keep the elbows pointing at the floor; only the forearms move.'],
    ['Standing up as you curl', 'Hold the hinge angle throughout the set.'], ['Dropping the dumbbells', 'Lower over about 2 s.']],
  kin: [['Hip hinge', 'Trunk about 45 degrees from vertical, knees soft (clinical opinion)', []], ['Elbow flexion (forearm to upper arm)', 'Full range, about 120-130 degrees (Marcolin 2018)', ['marcolin2018']],
    ['Upper arm', 'Hanging vertical; a shoulder-flexed curl changes the biceps length-tension (Oliveira 2009)', ['oliveira2009']], ['Tempo', 'About 1 s up, 2 s down (clinical opinion)', []]],
  sources: ['marcolin2018', 'oliveira2009', 'coratella2023'],
  safety: { cautions: ['Low back pain: do the curl seated with the chest on an incline bench instead.'], regressions: ['Standing dumbbell curl.', 'Chest-supported (spider) curl.'], progressions: ['Heavier dumbbells.', 'Slower lowering.'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 6, label: 'Side' }, threeQuarter: { yaw: 40, pitch: 16, label: '3/4' } },
  guides: [{ id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [110, 135], label: 'Elbow about 125 at the top' }],
  planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], measure: 'trunkFlexion',
});

const F = makeFamily({ toe: 8, half: 11 });
const SIZE = [32, 12, 12], DSZ = { length: SIZE[0], diameter: SIZE[1] };
const UA = V.len(rig.byId.elbow_r.offset), FA = V.len(rig.byId.wrist_r.offset);
const feet = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const OUT = 3, FWD = 3; // the elbow hangs a little out and forward of the shoulder
let g = { plane: 90, elev: 10, axial: 0, flex: 8, pron: 0 }, armErr = 0;
// right arm: upper arm hanging (world), forearm swung `flex` degrees forward/up, palm facing the way the forearm moves
const curlArm = (p, flex) => {
  const W = L.fk(p), S = W.shoulder_r.p, E = V.add(S, V.scale(V.norm([FWD, -UA, OUT]), UA));
  const a = flex * Math.PI / 180, d = [Math.sin(a), -Math.cos(a), 0];
  const q = H.armTo(p, { wrist: V.add(E, V.scale(d, FA)), elbow: E, wElbow: 1.5, palm: [Math.cos(a), Math.sin(a), 0], thumb: [0, 0, 1] }, g);
  armErr = Math.max(armErr, q.__err.wrist); g = H.guessOf(q);
  return H.mirrorRL(q);
};
const hinged = B.hinge(F, { pitch: -44, knee: 16, feet, spine: { l5: -2, t12: 0, t6: 1 }, sc: { protract: 4, elevate: -2 }, size: DSZ, kg: 10, midfoot: 5, arms: (p) => curlArm(p, 8) }).pose;
g = H.guessOf(hinged);
const poses = { bottom: hinged };
for (const [k, f] of [['c30', 35], ['c60', 70], ['c90', 100], ['top', 128], ['sq', 131], ['d90', 100], ['d60', 70], ['d30', 35]]) poses[k] = curlArm(clone(hinged), f);
const keyframes = [{ t: 0, pose: 'bottom' }, { t: 0.6, pose: 'bottom' }, { t: 0.9, pose: 'c30' }, { t: 1.2, pose: 'c60' }, { t: 1.5, pose: 'c90' }, { t: 1.8, pose: 'top' }, { t: 2.1, pose: 'sq' },
  { t: 2.6, pose: 'd90' }, { t: 3.1, pose: 'd60' }, { t: 3.6, pose: 'd30' }, { t: 4.1, pose: 'bottom' }, { t: 4.8, pose: 'bottom' }];
const props = [B.heldProp('r', 'handle', SIZE), B.heldProp('l', 'handle', SIZE)];
const ex = H.assemble(m, { contacts: F.contacts, poses, keyframes, props });
const rep = K.scan(ex, { holds: [{ side: 'r' }, { side: 'l' }], planted: ['leg_r', 'leg_l'] });
const Wb = F.fk(poses.bottom), Wt = F.fk(poses.sq);
H.kin(ex, {
  'Hip hinge': [`Trunk ≈${Math.round(B.trunkLean(Wb))}° from vertical, knees ≈${Math.round(B.kneeOf(Wb, 'r'))}°, hip ${poses.bottom.ch.hip_r.flex}° (joint channel)`, 'Held'],
  'Elbow flexion': [`≈${Math.round(C.elbowFlex(Wb, 'r'))}° (arms long)`, `≈${Math.round(C.elbowFlex(Wt, 'r'))}° at the top`],
  'Upper arm': ['Hanging straight down from the shoulder', 'Still hanging (elbows point at the floor)'],
  Tempo: ['Hinged 0.6 s', '1.2 s up, 0.3 s squeeze, 2.0 s down, 0.7 s reset'],
});
H.finish(ex, m, { pad: 5, extra: { clear: rep.clear, dbFloor: rep.dbFloor, jump: rep.jump, armErr: r1(armErr) }, fails: rep.clear.d < -0.5 || rep.dbFloor < 0 || armErr > 1.5 ? ['dumbbell clearance or arm solve'] : [] });
