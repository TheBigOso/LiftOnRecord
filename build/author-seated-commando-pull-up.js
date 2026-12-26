// Seated Commando Pull up: the
// commando pull-up done with the legs held in a seated position (hips and knees bent about 90 degrees, thighs level, as if
// sitting on a chair), which makes the abdominals and hip flexors work through every rep. The pull-up bar runs front to
// back over the head (prop rotY 90); neutral grip with the hands close and staggered (right hand in front). Pull up and
// bring the head past the right side of the bar until the chin is above it, lower to the centre hang, repeat with the
// head to the left. Both sides in one loop (alternating). Hands planted (b6-15 hang, as author-commando-pull-up.js, legs
// held seated).
const L = require('./lib');
const H = require('./families/hips');
const F = require('./families/b7-22');
const { B, PULL } = F;

const ID = 'seated-commando-pull-up';
const meta = F.meta({
  id: ID, name: 'Seated Commando Pull up', url: '',
  aliases: ['Seated commando pull-up', 'Tuck-sit commando pull-up', 'Commando pull-up with seated legs'], bodyPart: 'Back (lats), arms (biceps) and abdominals', secondary: ['Arms (biceps, brachialis, forearms)', 'Abdominals and hip flexors', 'Obliques'],
  equipment: ['Pull-up bar'], difficulty: 'Advanced', mechanics: 'Compound (shoulder extension, elbow flexion, isometric hip flexion)', plane: 'Multiplanar', side: 'bilateral', cam: 'threeQuarter',
  muscles: { target: [...F.both('lats', 'biceps', 'hip_flexors'), 'core'], synergist: F.both('rhomboids_midtrap', 'post_deltoid', 'pec', 'forearm_flexors', 'obliques'), stabilizer: F.both('triceps', 'infraspinatus', 'serratus', 'quads'), lengthened: [] },
  notes: Object.assign({}, PULL.notes, F.notes2({ hip_flexors: 'Hold the thighs level in the seated position (clinical opinion).', core: 'Holds the pelvis tucked and stops the swing (Youdas 2010).', obliques: 'Control the turn toward each side of the bar (clinical opinion).', quads: 'Hold the knee angle (clinical opinion).' })),
  breathing: { pattern: 'Breathe out as you pull to each side, breathe in on the way down.', cadence: 'About 1.3 s up, 1.8 s down each side' },
  rx: { sets: '3-4', reps: '3-6 each side', tempo: '1-1-2-0', rest: '2 min', load: 'Bodyweight', progression: 'More reps, then straighten the legs (L-sit)' },
  phases: [
    { id: 'hang', label: 'Seated hang', end: 0.8, cue: 'Hang under the bar, hands staggered, thighs lifted level as if seated.', w: 0.3 },
    { id: 'set', label: 'Set the shoulders', end: 1.1, cue: 'Pull the shoulder blades down, keep the legs up.', w: 0.5 },
    { id: 'right', label: 'Pull to the right', end: 2.8, breath: 'exhale', cue: 'Pull up and take the head past the right side of the bar.', w: 1 },
    { id: 'lower_r', label: 'Lower', end: 4.85, breath: 'inhale', cue: 'Lower to the centre hang, legs still up.', w: 0.5 },
    { id: 'left', label: 'Pull to the left', end: 6.8, breath: 'exhale', cue: 'Pull up with the head to the left side.', w: 1 },
    { id: 'lower_l', label: 'Lower', end: 9.2, breath: 'inhale', cue: 'Lower to the seated hang.', w: 0.4 },
  ],
  mistakes: [['Legs dropping', 'Keep the thighs level the whole set.'], ['Twisting hard at the hips', 'Turn the chest a little; the hips stay quiet.'], ['Kicking to get up', 'Pull with the arms only.'], ['Half reps', 'Straight arms in the centre hang between sides.']],
  kin: [['Elbow flexion', 'About 10 degrees in the hang to 140-150 degrees on the near arm at the top (Youdas 2010)', ['youdas2010']], ['Grip', 'Neutral, hands close and staggered along the bar (clinical opinion)', []], ['Hip flexion', 'Held at about 90 degrees with the knees bent (clinical opinion)', []], ['Chin height', 'Chin clears the bar on each side (clinical opinion)', []], ['Tempo', 'About 1.3 s up, 1.8 s down each side (clinical opinion)', []]],
  safety: Object.assign(PULL.safety(['Low-back or hip flexor pain: let the legs hang (commando pull-up) (clinical opinion).']), { modify: ['Commando pull-up with the legs hanging.'], regressions: ['Neutral-grip chin-up with tucked legs.'], progressions: ['L-sit commando pull-up.'] }),
  act: F.act2({ lats: [0.15, 0.85], biceps: [0.1, 0.8], rhomboids_midtrap: [0.15, 0.6], post_deltoid: [0.1, 0.45], pec: [0.05, 0.35], forearm_flexors: [0.4, 0.75], hip_flexors: [0.45, 0.6], core: [0.4, 0.65], obliques: [0.2, 0.45], quads: [0.2, 0.25], triceps: [0.1, 0.2], infraspinatus: [0.15, 0.3], serratus: [0.15, 0.3] }),
  cite: ['youdas2010'],
  guides: [{ id: 'path', kind: 'path', joint: 'neck_c7', from: 1.1, to: 2.8, label: 'Head beside the bar' }],
  checks: { plantedContacts: ['arm_r', 'arm_l'] },
});

const GX = 7, SEAT = B.legs(88, 92, -15);
const Hh = B.hang({ barH: 212, alongX: true, grip: { r: [GX, 0], l: [-GX, 0] }, rot: B.GRIPS.neutral(0), pole: { r: [0.2, -0.2, 1], l: [0.2, -0.2, -1] }, plane: [30, 60], x0: 0 });
const KEY = {
  hang: { side: 'both', flex: 12, sc: { protract: 4, elevate: 22 }, pitch: -4, spine: [2, 2, 0], neck: [0, 0], legs: SEAT, x: 0 },
  scap: { side: 'both', flex: 14, sc: { protract: 0, elevate: 8 }, pitch: -3, spine: [1, 0, -2], neck: [-2, -2], legs: SEAT, x: 0 },
};
const STEPS = [['1', 60, 3, -8, { protract: -6, elevate: 2 }], ['2', 105, 9, -14, { protract: -12, elevate: -2 }], ['3', 128, 15, -20, { protract: -13, elevate: -4 }], ['t', 150, 17, -25, { protract: -14, elevate: -6 }]];
for (const s of ['r', 'l']) {
  const sg = s === 'r' ? 1 : -1;
  const LX = { 1: 0, 2: -2, 3: -3, t: -4 }, LYAW = { t: 20 }, LP = { t: 6 };
  for (const [n, f, z, yaw, sc] of STEPS) KEY[`${s}${n}`] = { side: sg > 0 ? 'l' : 'r', flex: f, x: sg > 0 ? 0 : LX[n], z: sg * z, yaw: sg > 0 ? yaw : LYAW[n] ?? -yaw, sc, pitch: sg > 0 ? -2 : LP[n] ?? -2, spine: [1, -2, -4], neck: [-3, -3], neckRot: [sg * -4, sg * -6], legs: SEAT, clear: { dir: [0, sg * 0.5], min: 4 } };
}
const poses = {}; for (const [n, k] of Object.entries(KEY)) poses[n] = Hh.solveKey(k);
const keyframes = F.kf([['hang', 0], ['hang', 0.8], ['scap', 1.1], ['r1', 1.55], ['r2', 1.9], ['r3', 2.15], ['rt', 2.4], ['rt', 2.8], ['r3', 3.05], ['r2', 3.35], ['r1', 3.95], ['scap', 4.4], ['hang', 4.6], ['hang', 4.85], ['scap', 5.1], ['l1', 5.55], ['l2', 5.9], ['l3', 6.15], ['lt', 6.4], ['lt', 6.8], ['l3', 7.05], ['l2', 7.35], ['l1', 7.95], ['scap', 8.4], ['hang', 8.6], ['hang', 9.2]]);
const ex = H.module_(meta, Hh.contacts, poses, keyframes);
ex.props = [Hh.PB.prop];
Hh.pin(ex);
const rep = B.hangCheck(ex, Hh);
const Wh = L.fk(poses.hang, Hh.contacts), Wt = L.fk(poses.rt, Hh.contacts), Wl = L.fk(poses.lt, Hh.contacts);
const chin = H.bottomOf(Wt, 'jaw') - Hh.barH, chinL = H.bottomOf(Wl, 'jaw') - Hh.barH;
const travel = F.setRootTravel(ex);
const set = H.setKin(ex);
set('Elbow flexion', 'setup', `${F.deg(B.elbowOf(Wh, 'r'))} / ${F.deg(B.elbowOf(Wh, 'l'))} in the hang`); set('Elbow flexion', 'peak', `Head to the right: left elbow ${F.deg(B.elbowOf(Wt, 'l'))}, right ${F.deg(B.elbowOf(Wt, 'r'))}`);
set('Grip', 'setup', `Neutral, right hand in front, grip points ${2 * GX} cm apart along the bar`); set('Grip', 'peak', 'Unchanged (hands planted on the bar)');
set('Hip flexion', 'setup', `${SEAT.hip}° hips, ${SEAT.knee}° knees (seated)`); set('Hip flexion', 'peak', 'Held through every rep');
set('Chin height', 'setup', `Chin ${Math.round(Hh.barH - H.bottomOf(Wh, 'jaw'))} cm below the bar in the hang`); set('Chin height', 'peak', `Chin ${chin.toFixed(1)} cm (right) and ${chinL.toFixed(1)} cm (left) above the bar; body rises ${Math.round(travel)} cm`);
set('Tempo', 'setup', 'Hang 0.8 s, set 0.3 s'); set('Tempo', 'peak', 'About 1.3 s up, 0.4 s hold, 1.8 s down each side');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  chin ${chin.toFixed(1)} / ${chinL.toFixed(1)} travel ${travel.toFixed(1)} ${JSON.stringify(rep)}`);
B.hangGate(rep);
if (chin < 0 || chinL < 0) { console.error('FAIL: chin does not clear the bar'); process.exitCode = 1; }
