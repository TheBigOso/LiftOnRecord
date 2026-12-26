// Dumbbell Rear Lunge to Single Arm Shoulders Press: stand tall with one
// dumbbell at the right shoulder (palm forward, elbow under the wrist) and the left hand on the hip. Step the left foot
// back into a rear lunge (back knee just above the floor), drive up and step back in, then press the dumbbell overhead
// and lower it to the shoulder. The right foot stays planted. Authored right arm / right leg working (the player
// mirrors). Lunge from author-bodyweight-rear-lunge.js, press path from author-single-arm-dumbbell-shoulder-press.js
// (b4-shoulders2 pressKeys).
const L = require('./lib');
const { V, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const S2 = require('./families/b4-shoulders2');
const B = require('./families/b3-legs');
const K = require('./families/b4-squats2');
const H = require('./families/b7-15');

const m = H.meta({
  id: 'dumbbell-rear-lunge-to-single-arm-shoulders-press', name: 'Dumbbell Rear Lunge to Single Arm Shoulders Press', url: '',
  aliases: ['Reverse lunge to single-arm press', 'Rear lunge and press', 'Dumbbell reverse lunge press'],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)', 'Shoulders (deltoids)', 'Upper arms (triceps)', 'Core'], equipment: ['Dumbbell (one)'], difficulty: 'Intermediate',
  mechanics: 'Compound (lunge plus overhead press)', plane: 'Sagittal', laterality: 'Unilateral (switch sides)', side: 'right',
  muscles: { target: ['quads_r', 'glute_max_r', 'ant_deltoid_r', 'lat_deltoid_r'], synergist: ['hamstrings_r', 'adductors_r', 'calves_r', 'triceps_r', 'upper_traps_r', 'serratus_r'], stabilizer: ['glute_med_r', 'core', 'obliques*', 'spinal_extensors*', 'quads_l'], lengthened: ['hip_flexors_l'] },
  notes: { quads_r: 'Front-leg knee extensor in the lunge (lunge2015).', glute_max_r: 'Front-leg hip extensor (clinical opinion).', ant_deltoid_r: 'Main shoulder flexor in the standing press (Saeterbakken 2013).',
    lat_deltoid_r: 'Assists the press (Saeterbakken 2013).', triceps_r: 'Extends the elbow at the end of the press (clinical opinion).', obliques: 'Resist the side lean of a one-arm load (clinical opinion).' },
  breathing: ['Breathe in as you step back and lower, out as you drive up; breathe out on the press, in as you lower it.', 'Lunge about 3.7 s, press about 1.2 s up and 1.5 s down'],
  rx: ['3', '8-10 each side', '2-0-1-0', '2 times a week', 'Heavier dumbbell. The press limits the load; pick one you can press with no back arch.'],
  phases: [['setup', 'Stand, dumbbell at the shoulder', 0, 0.6, 'natural', 0.2, 'Stand tall, dumbbell at the right shoulder, palm forward, left hand on the hip.'],
    ['step', 'Step back', 0.6, 1.4, 'inhale', 0.35, 'Step the left foot straight back and land on its ball.'],
    ['lower', 'Lower', 1.4, 2.4, 'inhale', 0.7, 'Lower until the back knee is just above the floor; dumbbell stays at the shoulder.'],
    ['rise', 'Drive up and step in', 2.4, 4.3, 'exhale', 0.9, 'Drive through the front heel, stand and step the left foot back in.'],
    ['press', 'Press', 4.3, 5.5, 'exhale', 0.85, 'Brace and press the dumbbell overhead to a nearly straight arm.'],
    ['lowerPress', 'Lower to the shoulder', 5.5, 7.0, 'inhale', 0.45, 'Lower the dumbbell back to the shoulder under control.'],
    ['reset', 'Reset', 7.0, 7.6, 'natural', 0.2, 'Stand tall and reset.']],
  mistakes: [['Leaning to the side on the press', 'Brace the trunk and keep the ribs down; lighter dumbbell.'], ['Front heel lifting in the lunge', 'Step back far enough and keep the weight through the front heel.'],
    ['Arching the back to press', 'Squeeze the glutes and keep the ribs down.'], ['Dumbbell drifting away from the shoulder in the lunge', 'Keep the elbow under the wrist at the shoulder.']],
  kin: [['Step length', 'Long enough that the front shin stays near vertical (common coaching)', []], ['Front knee', 'About 90 degrees at the bottom (lunge2015)', ['lunge2015']], ['Back knee', 'Just above the floor (common coaching)', []],
    ['Shoulder elevation', 'Pressed to a nearly straight arm overhead (Saeterbakken 2013 standing press)', ['saeterbakken2013']], ['Tempo', 'Controlled lunge; press about 1 s up, 1.5-2 s down (clinical opinion)', []]],
  sources: ['lunge2015', 'saeterbakken2013', 'farrokhi2008'],
  safety: { modify: ['Shoulder pain: skip the press and hold the dumbbell at the side.'], regressions: ['Rear lunge, then a standing single-arm press.'], progressions: ['Heavier dumbbell.', 'Press at the bottom of the lunge.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 40, pitch: 14, label: '3/4' }, side: { yaw: 0, pitch: 6, label: 'Side' } },
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [85, 100], label: 'Front knee about 90' }],
  planted: ['leg_r'], still: ['ankle_r', 'toe_r'], measure: 'kneeFlexion',
});

const F = makeFamily({ toe: 6, half: 9 });
const BACK = -80;
const S = F.split('r', 0, BACK);
const stand = F.stand({ r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } }, { knee: 4 });
// press keys on the standing pose; the rack (press bottom) arm rides with the trunk through the lunge
const standP = S2.leftOnHip(F.pose(clone(stand)));
const keys = S2.pressKeys(standP, { bottom: 0, p25: 0.25, p50: 0.5, p75: 0.75, top: 1 }, { plane: 30, elev0: 82 });
const leftHip = (p) => H.copyArm(p, standP, 'l');
const press = {}; for (const [k, p] of Object.entries(keys.poses)) press[k] = leftHip(clone(p));
const arms = (p) => leftHip(H.copyArm(clone(p), press.bottom, 'r'));
const P = (s) => F.pose(Object.assign(clone(s), { arms }));
const swing = (lf, x, knee, z = 1.5, pitch = -4) => F.rootY({ root: [x, 85, z], pitch, spine: { l5: -1, t12: 0, t6: 0 }, feet: { r: { c: 'flat', x: 0 }, l: lf } }, knee, 'r');
const poses = {
  stand: P(stand),
  lift: P(swing({ c: 'flat', x: -8, lift: 5, w: 0 }, -1, 8)),
  reach: P(swing({ c: 'ball', x: -55, lift: 6, w: 0 }, r1(S.top.root[0] * 0.6), 14, 1, -10)),
  touch: P(Object.assign(clone(S.top), { feet: { r: { c: 'flat', x: 0 }, l: { c: 'ball', x: BACK, w: 0 } } })),
  top: P(S.top), d33: P(S.at(0.33)), d66: P(S.at(0.66)), bottom: P(S.bottom), settle: P(S.at(0.99)), r50: P(S.at(0.5)),
  unload: P(Object.assign(clone(S.top), { root: [r1(S.top.root[0] + 4), S.top.root[1], 0], feet: { r: { c: 'flat', x: 0 }, l: { c: 'ball', x: BACK + 2, lift: 2, w: 0 } } })),
  swingIn: P(swing({ c: 'flat', x: -35, lift: 8, w: 0 }, -6, 12, 1.5, -8)),
  preLand: P(swing({ c: 'flat', x: 0, lift: 0.8, w: 0 }, -1, 6)),
};
// press poses: the standing legs with the press arm keys
for (const k of ['p25', 'p50', 'p75', 'top']) poses[`pr_${k}`] = H.withArms(poses.stand, { r: press[k] });
poses.pr_hold = clone(poses.pr_top); poses.pr_hold.ch.elbow_r.flex = r1(poses.pr_top.ch.elbow_r.flex + 2);
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.6, pose: 'stand' }, { t: 0.8, pose: 'lift' }, { t: 1.05, pose: 'reach' }, { t: 1.25, pose: 'touch' }, { t: 1.4, pose: 'top' },
  { t: 1.75, pose: 'd33' }, { t: 2.1, pose: 'd66' }, { t: 2.4, pose: 'bottom' }, { t: 2.55, pose: 'settle' }, { t: 2.7, pose: 'bottom' }, { t: 3.1, pose: 'r50' }, { t: 3.45, pose: 'top' },
  { t: 3.65, pose: 'unload' }, { t: 3.9, pose: 'swingIn' }, { t: 4.15, pose: 'preLand' }, { t: 4.3, pose: 'stand' },
  { t: 4.6, pose: 'pr_p25' }, { t: 4.9, pose: 'pr_p50' }, { t: 5.2, pose: 'pr_p75' }, { t: 5.5, pose: 'pr_top' }, { t: 5.75, pose: 'pr_hold' },
  { t: 6.1, pose: 'pr_p75' }, { t: 6.4, pose: 'pr_p50' }, { t: 6.7, pose: 'pr_p25' }, { t: 7.0, pose: 'stand' }, { t: 7.6, pose: 'stand' }];
const ex = H.assemble(m, { contacts: F.contacts, poses, keyframes, props: [B.heldProp('r')] });
const rep = K.scan(ex, { holds: [{ side: 'r' }], planted: ['leg_r'] });
const Wb = F.fk(poses.bottom), Ws = F.fk(poses.stand), Wp = F.fk(poses.pr_top);
H.kin(ex, {
  'Step length': ['Feet together (hip width)', `${-BACK} cm back between ankle centres`],
  'Front knee': [`≈${Math.round(F.kneeOf(Ws, 'r'))}° standing`, `≈${Math.round(F.kneeOf(Wb, 'r'))}°`],
  'Back knee': ['–', `≈${Math.round(F.kneeOf(Wb, 'l'))}°, ${r1(Wb.knee_l.p[1])} cm above the floor (knee joint centre)`],
  'Shoulder elevation': [`≈${Math.round(S2.humElev(Ws))}° at the shoulder`, `≈${Math.round(S2.humElev(Wp))}° at the top of the press`],
  Tempo: ['Stand 0.6 s', 'Lunge 3.7 s (step, lower, drive up, step in), press 1.2 s up, 0.25 s hold, 1.25 s down'],
});
H.finish(ex, m, { pad: 6, extra: { clear: rep.clear, dbFloor: rep.dbFloor, jump: rep.jump, pressErr: keys.err.top }, fails: rep.clear.d < -0.5 ? ['dumbbell clearance'] : [] });
