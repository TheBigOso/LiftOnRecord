// Arm Leg Lift to Split Squat:
// a standing "bird dog" into a split squat. Standing on the right foot, the right arm reaches forward
// and up while the straight-ish left leg lifts back behind the body (trunk tipping slightly forward); hold briefly, then
// lower the arm and set the left foot down far behind onto its ball and drop into a split squat (front knee about 90
// degrees, back knee just above the floor); drive back up, swing the left leg back up into the arm-and-leg lift, and
// repeat. Lunge family keys as in author-bodyweight-rear-lunge.js (right foot planted the whole loop, left foot a
// swinging foot between touches); the arms are set per key (right arm raise, left arm relaxed). Authored right leg in
// front; the player mirrors.
const L = require('./lib');
const { r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const H = require('./families/hips');
const M = require('./families/b8-54');
const ID = 'arm-leg-lift-to-split-squat';
const meta = M.meta({
  id: ID, name: 'Arm Leg Lift to Split Squat', url: '',
  aliases: ['Standing bird dog to split squat', 'Arm and leg raise to reverse lunge', 'Balance reach to split squat'], bodyPart: 'Thighs', secondary: ['Hips', 'Shoulders', 'Waist'], side: 'right',
  difficulty: 'Intermediate', mechanics: 'Compound (single-leg balance with hip extension, then a split squat)', laterality: 'Unilateral (right leg in front; switch sides)', camera: 'threeQuarter',
  muscles: { target: ['quads_r', 'glute_max*'], synergist: ['hamstrings*', 'adductors_r', 'calves_r', 'ant_deltoid_r'], stabilizer: ['glute_med_r', 'core', 'spinal_extensors*', 'obliques*', 'upper_traps_r'] },
  notes: { quads_r: 'Main mover of the split squat on the front leg.', glute_max: 'The left glute lifts the leg back; the right glute drives up out of the split squat.', glute_med_r: 'Keeps the pelvis level while balancing on the right foot.', ant_deltoid_r: 'Raises the reaching arm forward and up.', spinal_extensors: 'Hold the trunk long as it tips forward.' },
  breathing: ['Breathe out on the reach, breathe in as you lower into the split squat, out as you drive up.', 'About 5 s per repetition'],
  rx: ['2-3', '6-10 per side', 'Controlled; 1 s hold in the reach', '2-3 times a week', 'Longer holds, then hold a light dumbbell in the reaching hand'],
  phases: [
    ['setup', 'Stand', 0, 0.6, 'natural', 0.3, 'Stand tall on both feet, arms relaxed.'],
    ['lift', 'Arm and leg lift', 0.6, 1.9, 'exhale', 0.7, 'Shift onto the right foot; reach the right arm forward and up while the left leg lifts back, trunk tipping slightly forward; hold.'],
    ['step', 'Step down', 1.9, 2.6, 'inhale', 0.5, 'Lower the arm and set the left foot down far behind you on its ball.'],
    ['split', 'Split squat', 2.6, 4.6, 'inhale', 0.9, 'Drop straight down until the front knee is about 90 degrees and the back knee is just above the floor, then drive up.'],
    ['return', 'Back to the lift', 4.6, 5.6, 'exhale', 0.6, 'Push off the back foot and swing the left leg back up into the arm and leg lift.'],
    ['reset', 'Stand', 5.6, 6.4, 'natural', 0.3, 'Set the foot down beside the right; repeat.'],
  ],
  mistakes: [['Pelvis rotating open as the leg lifts', 'Keep both hip bones facing forward; lift the leg only as high as the pelvis stays square.'], ['Arching the low back', 'Lift from the glute, ribs down.'], ['Front knee caving in', 'Keep it over the 2nd-3rd toe.'], ['Short step into the split squat', 'Step far enough back for both knees to reach about 90 degrees.']],
  kin: [['Hip extension (lifted leg)', 'A modest lift behind the body with the pelvis level (clinical opinion)', []], ['Arm raise', 'Reaching arm forward and up, about 150 degrees of shoulder flexion (clinical opinion)', []], ['Front knee', 'About 90 degrees at the bottom of the split squat (clinical opinion)', []], ['Step length', 'Long enough for both knees to reach about 90 degrees (clinical opinion)', []], ['Tempo', 'About 1 s reach and hold, 2 s split squat, 1 s back to the lift (clinical opinion)', []]],
  sources: [],
  safety: { cautions: ['Balance first: stand near a wall or support.', 'Knee pain: make the split squat shallower.'], regressions: ['Split squat without the lift.', 'Bird dog on all fours.'], progressions: ['Light dumbbell in the reaching hand.', 'Longer hold in the lift.'] },
  planted: ['leg_r'], still: ['ankle_r', 'toe_r'], measure: 'kneeFlexion',
});
const F = makeFamily({ toe: 6, half: 9 });
const BACK = -80;
const S = F.split('r', 0, BACK);
// arms: right arm raised forward-up by fraction fr; left arm relaxed by the side
const arms = (fr) => (p) => {
  p.ch.shoulder_r = { plane: 82, elev: r1(12 + 138 * fr), axial: 0 }; p.ch.elbow_r = { flex: r1(14 - 8 * fr) }; p.ch.wrist_r = { pron: r1(90 * fr), flex: 0, dev: 0 };
  p.ch.shoulder_l = { plane: 60, elev: 10, axial: 0 }; p.ch.elbow_l = { flex: 14 }; p.ch.wrist_l = { pron: 0, flex: 0, dev: 0 };
  p.ch.sc_r = { protract: r1(2 + 6 * fr), elevate: r1(2 + 12 * fr) }; p.ch.sc_l = { protract: 2, elevate: 2 };
  return p;
};
const standFeet = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const stand = F.stand(standFeet, { knee: 4 });
const swing = (lf, x, knee, z = 1.5, pitch = -4) => F.rootY({ root: [x, 85, z], pitch, spine: { l5: -1, t12: 0, t6: 0 }, feet: { r: { c: 'flat', x: 0 }, l: lf } }, knee, 'r');
const P = (s, fr) => F.pose(Object.assign(clone(s), { arms: arms(fr) }));
const poses = {
  stand: P(stand, 0),
  shift: P(swing({ c: 'flat', x: -8, lift: 4, w: 0 }, 1, 8, 2.5, -5), 0.3),
  lift: P(swing({ c: 'flat', x: -54, lift: 34, w: 0, pitch: 40 }, 8, 10, 3, -22), 1),
  liftHold: P(swing({ c: 'flat', x: -56, lift: 35, w: 0, pitch: 40 }, 8, 10, 3, -23), 1),
  reach: P(swing({ c: 'ball', x: -60, lift: 8, w: 0 }, r1(S.top.root[0] * 0.6), 14, 1, -10), 0.35),
  touch: P(Object.assign(clone(S.top), { feet: { r: { c: 'flat', x: 0 }, l: { c: 'ball', x: BACK, w: 0 } } }), 0.1),
  top: P(S.top, 0), d33: P(S.at(0.33), 0), d66: P(S.at(0.66), 0), bottom: P(S.bottom, 0), settle: P(S.at(0.99), 0), r50: P(S.at(0.5), 0),
  unload: P(Object.assign(clone(S.top), { root: [r1(S.top.root[0] + 4), S.top.root[1], 0], feet: { r: { c: 'flat', x: 0 }, l: { c: 'ball', x: BACK + 2, lift: 2, w: 0 } } }), 0.1),
  preLand: P(swing({ c: 'flat', x: 0, lift: 0.8, w: 0 }, -1, 6), 0),
};
const keyframes = [[0, 'stand'], [0.6, 'stand'], [0.95, 'shift'], [1.4, 'lift'], [1.9, 'liftHold'], [2.25, 'reach'], [2.45, 'touch'], [2.6, 'top'], [3.0, 'd33'], [3.35, 'd66'], [3.7, 'bottom'],
  [3.85, 'settle'], [4.0, 'bottom'], [4.35, 'r50'], [4.6, 'top'], [4.8, 'unload'], [5.05, 'reach'], [5.6, 'lift'], [5.85, 'shift'], [6.15, 'preLand'], [6.4, 'stand']].map(([t, pose]) => ({ t, pose }));
const ex = { schemaVersion: '1.0.0', rig: { ref: L.rigDef.rigId }, exercise: clone(meta.exercise), camera: meta.camera, props: meta.props, contacts: F.contacts,
  timeline: meta.timeline, poses, keyframes, activation: meta.activation, guides: meta.guides, checks: meta.checks };
const rep = F.report(ex);
const Wl = F.fk(poses.lift), Wb = F.fk(poses.bottom);
const set = H.setKin(ex);
set('Hip extension (lifted leg)', 'setup', 'Feet together'); set('Hip extension (lifted leg)', 'peak', `Left hip ${r1(poses.lift.ch.hip_l.flex)}°, foot ${r1(H.bottomOf(Wl, 'foot_l'))} cm off the floor`);
set('Arm raise', 'setup', 'Arm by the side'); set('Arm raise', 'peak', `Shoulder elevation ${poses.lift.ch.shoulder_r.elev}°`);
set('Front knee', 'setup', '–'); set('Front knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'r'))}°; back knee ${r1(Wb.knee_l.p[1])} cm above the floor`);
set('Step length', 'setup', 'Feet together (hip width)'); set('Step length', 'peak', `${-BACK} cm back between ankle centres`);
set('Tempo', 'setup', 'Stand 0.6 s'); set('Tempo', 'peak', '1.3 s reach and hold, 0.7 s step down, 2 s split squat, 1 s back to the lift');
const kneePk = Math.max(...Object.values(poses).map((p) => F.kneeOf(F.fk(p), 'r')));
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(kneePk - 6), max: Math.ceil(kneePk + 6) };
const lim = require('./families/core-a').scan(ex).limits;
const clr = require('./families/b7-25').armClear(Wl, ['r']);
console.log(`${ID}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep).slice(0, 300)} kneePk ${kneePk.toFixed(1)} liftHip ${poses.lift.ch.hip_l.flex} footY ${H.bottomOf(Wl, 'foot_l').toFixed(1)} clr ${clr.toFixed(1)} lim ${lim.slice(0, 3)}`);
if (rep.slide > 0.05 || lim.length || rep.floor < -0.5) { console.error(`FAIL ${ID}`); process.exitCode = 1; }
