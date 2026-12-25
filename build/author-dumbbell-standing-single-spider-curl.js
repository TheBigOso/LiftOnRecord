// Dumbbell Standing Single Spider Curl: standing, feet hip width
// and planted, knees soft, hinged forward at the hips with a flat back until the trunk is about 65 degrees from vertical,
// the left hand braced on the left thigh just above the knee. One dumbbell in the right hand; the right arm hangs straight
// down from the shoulder, palm forward (the spider-curl arm position, upper arm vertical). Curl the dumbbell toward the
// shoulder keeping the upper arm hanging still, squeeze, lower slowly. Authored with the right arm (the player mirrors).
// Built as author-dumbbell-bent-over-curl.js (b3-back hinge, b7-15 armTo) with a deeper hinge and the left arm braced
// (b7-15 armToL).
const L = require('./lib');
const { V, rig, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const B = require('./families/b3-back');
const C = require('./families/b3-curls');
const K = require('./families/b4-squats2');
const H = require('./families/b7-15');

const m = H.meta({
  id: 'dumbbell-standing-single-spider-curl', name: 'Dumbbell Standing Single Spider Curl', url: '',
  aliases: ['Standing one-arm spider curl', 'Bent-over single-arm spider curl', 'Hinged one-arm hanging curl'],
  bodyPart: 'Upper arms (biceps)', secondary: ['Forearms', 'Lower back (isometric)', 'Hamstrings (isometric)'], equipment: ['Dumbbell'], difficulty: 'Intermediate',
  mechanics: 'Isolation (elbow flexion)', plane: 'Sagittal', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['biceps_r'], synergist: ['forearm_extensors_r', 'forearm_flexors_r'], stabilizer: ['spinal_extensors*', 'hamstrings*', 'glute_max*', 'core', 'obliques*', 'triceps_l'] },
  notes: { biceps: 'Elbow flexion with the shoulder flexed so the upper arm hangs vertical; the curl is hardest near the top (Oliveira 2009 on shoulder position in curls).', forearm_extensors: 'Brachioradialis assists the curl (Marcolin 2018).',
    spinal_extensors: 'Hold the hinged trunk (clinical opinion).', hamstrings: 'Hold the hinge isometrically (clinical opinion).', obliques: 'Keep the trunk square against the one-sided load (clinical opinion).', triceps: 'The braced left arm pushes into the thigh to support the trunk (clinical opinion).' },
  breathing: ['Breathe out as you curl, in as you lower; keep the trunk braced throughout.', 'About 1.2 s up, 2 s down'],
  rx: ['3', '10-12', '1-1-2-0', '2 times a week', 'Heavier dumbbells or a slower lowering. The hinge limits the load; keep the back flat.'],
  phases: [['setup', 'Hinge, arm hanging', 0, 0.6, 'natural', 0.2, 'Hinge forward with a flat back until the trunk is well past 45 degrees, knees soft, left hand on the left thigh. The right arm hangs straight down from the shoulder, palm forward.'],
    ['lift', 'Curl', 0.6, 1.8, 'exhale', 0.85, 'Keep the upper arm hanging still and curl the dumbbell toward the shoulder.'],
    ['top', 'Squeeze', 1.8, 2.1, 'hold', 1, 'Squeeze the biceps at the top.'],
    ['lower', 'Lower', 2.1, 4.1, 'inhale', 0.55, 'Lower slowly to straight arms.'],
    ['reset', 'Reset', 4.1, 4.8, 'natural', 0.2, 'Arm long, back flat, brace on the left hand.']],
  mistakes: [['Rounding the back', 'Keep the chest long and the spine neutral; hinge less if needed.'], ['Swinging the upper arm', 'Keep the elbow pointing at the floor; only the forearm moves.'],
    ['Twisting the trunk toward the dumbbell', 'Keep the shoulders square; brace through the left hand.'], ['Dropping the dumbbells', 'Lower over about 2 s.']],
  kin: [['Hip hinge', 'Trunk about 60-70 degrees from vertical, free hand on the thigh, knees soft (clinical opinion)', []], ['Elbow flexion (forearm to upper arm)', 'Full range, about 120-130 degrees (Marcolin 2018)', ['marcolin2018']],
    ['Upper arm', 'Hanging vertical; a shoulder-flexed curl changes the biceps length-tension (Oliveira 2009)', ['oliveira2009']], ['Tempo', 'About 1 s up, 2 s down (clinical opinion)', []]],
  sources: ['marcolin2018', 'oliveira2009', 'coratella2023'],
  safety: { cautions: ['Low back pain: do the spider curl with the chest on an incline bench instead.'], regressions: ['Chest-supported (bench) spider curl.', 'Concentration curl.'], progressions: ['Heavier dumbbells.', 'Slower lowering.'] },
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
const hinged0 = B.hinge(F, { pitch: -62, knee: 18, feet, spine: { l5: -2, t12: 0, t6: 1 }, sc: { protract: 4, elevate: -2 }, size: DSZ, kg: 10, midfoot: 5, arms: (p) => curlArm(p, 8) }).pose;
// left hand braced on the front of the left thigh, a little above the knee (b7-15 armToL)
const brace = (p) => { const W = F.fk(p), Kn = W.knee_l.p, Hp = W.hip_l.p, up = V.norm(V.sub(Hp, Kn)), fwd = V.norm([up[1], -up[0], 0]);
  const wr = V.add(V.add(Kn, V.scale(up, 13)), V.add(V.scale(fwd, 7), [0, 0, -1])); const q = H.armToL(p, { wrist: wr, palm: V.scale(fwd, -1), wPalm: 2 }, { plane: 90, elev: 50, axial: 0, flex: 30, pron: 90 }); braceErr = q.__err.wrist; delete q.__err; return q; };
let braceErr = 0;
const hinged = brace(hinged0);
g = H.guessOf(hinged);
const poses = { bottom: hinged };
for (const [k, f] of [['c30', 30], ['c60', 60], ['c90', 88], ['top', 112], ['sq', 115], ['d90', 88], ['d60', 60], ['d30', 30]]) { const q = curlArm(clone(hinged), f); for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) q.ch[`${j}_l`] = clone(hinged.ch[`${j}_l`]); poses[k] = q; }
const keyframes = [{ t: 0, pose: 'bottom' }, { t: 0.6, pose: 'bottom' }, { t: 0.9, pose: 'c30' }, { t: 1.2, pose: 'c60' }, { t: 1.5, pose: 'c90' }, { t: 1.8, pose: 'top' }, { t: 2.1, pose: 'sq' },
  { t: 2.6, pose: 'd90' }, { t: 3.1, pose: 'd60' }, { t: 3.6, pose: 'd30' }, { t: 4.1, pose: 'bottom' }, { t: 4.8, pose: 'bottom' }];
const props = [B.heldProp('r', 'handle', SIZE)];
const ex = H.assemble(m, { contacts: F.contacts, poses, keyframes, props });
const rep = K.scan(ex, { holds: [{ side: 'r' }], planted: ['leg_r', 'leg_l'] });
const Wb = F.fk(poses.bottom), Wt = F.fk(poses.sq);
H.kin(ex, {
  'Hip hinge': [`Trunk ≈${Math.round(B.trunkLean(Wb))}° from vertical, knees ≈${Math.round(B.kneeOf(Wb, 'r'))}°, hip ${poses.bottom.ch.hip_r.flex}° (joint channel)`, 'Held'],
  'Elbow flexion': [`≈${Math.round(C.elbowFlex(Wb, 'r'))}° (arms long)`, `≈${Math.round(C.elbowFlex(Wt, 'r'))}° at the top`],
  'Upper arm': ['Hanging straight down from the shoulder; left hand on the left thigh', 'Still hanging (elbow points at the floor)'],
  Tempo: ['Hinged 0.6 s', '1.2 s up, 0.3 s squeeze, 2.0 s down, 0.7 s reset'],
});
H.finish(ex, m, { pad: 5, extra: { clear: rep.clear, dbFloor: rep.dbFloor, jump: rep.jump, armErr: r1(armErr), braceErr: r1(braceErr) }, fails: rep.clear.d < -0.5 || rep.dbFloor < 0 || armErr > 1.5 || braceErr > 1.5 ? ['dumbbell clearance or arm solve'] : [] });
