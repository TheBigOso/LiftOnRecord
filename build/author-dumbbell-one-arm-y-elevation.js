// Dumbbell One Arm Y Elevation.
// Standing tall, one light dumbbell in the right hand at the side, thumb forward; the straight arm rises forward and out,
// about 45 degrees from the front, to a Y overhead (thumb up), then lowers slowly. The free arm hangs relaxed. A
// one-arm standing Y raise (lower and upper trapezius, deltoid). Authored on the right; the player mirrors.
const B = require('./families/b8-44');
const { C, M, L } = B;
const meta = B.meta({
  id: 'dumbbell-one-arm-y-elevation', name: 'Dumbbell One Arm Y Elevation', url: '',
  aliases: ['Single-arm dumbbell Y raise', 'One-arm standing Y raise', 'Unilateral Y elevation'],
  bodyPart: 'Shoulders (deltoid, lower trapezius)', secondary: ['Upper back (trapezius)', 'Serratus anterior'], equipment: ['Dumbbell'], difficulty: 'Beginner',
  mechanics: 'Isolation (shoulder elevation)', plane: 'Frontal',
  muscles: { target: ['ant_deltoid_r', 'lat_deltoid_r', 'upper_traps_r'], synergist: ['serratus_r', 'infraspinatus_r'], stabilizer: ['forearm_flexors_r', 'core', 'obliques_l', 'spinal_extensors_r', 'spinal_extensors_l'] },
  notes: { ant_deltoid_r: 'Raises the arm forward and up.', lat_deltoid_r: 'Raises the arm out and up.', upper_traps_r: 'The trapezius (upper and lower fibres) rotates the shoulder blade upward as the arm goes overhead; the Y position is a classic lower-trapezius exercise (Ekstrom 2003).', serratus_r: 'Rotates the shoulder blade upward round the rib cage.', infraspinatus_r: 'Rotator cuff: centres the shoulder as the arm goes overhead.', forearm_flexors_r: 'Grip the dumbbell.', core: 'Stops the low back arching as the arm goes up.', obliques_l: 'Stop the trunk leaning away from the raised arm.', spinal_extensors_r: 'Hold the trunk tall.' },
  breathing: ['Breathe out as the arm rises, breathe in as it lowers.', 'About 1.6 s up, short pause, about 2 s down'],
  rx: ['2-3 each arm', '10-15', '2-0.4-1.6-0.4 (down-pause-up-pause, seconds)', '1-3 times a week', 'Add reps, then the smallest weight step'],
  phases: [['setup', 'Arm at the side', 0, 0.6, 'natural', 0.2, 'Stand tall, feet hip width, a light dumbbell in the right hand at the side, palm facing in; the other arm relaxed.'],
    ['raise', 'Raise to a Y', 0.6, 2.2, 'exhale', 1, 'Breathe out and raise the straight arm forward and out, about halfway between the front and the side, thumb leading up.'],
    ['top', 'Y overhead', 2.2, 2.6, 'hold', 0.9, 'Arm high in a Y, thumb up, shoulder down away from the ear; ribs down.'],
    ['lower', 'Lower slowly', 2.6, 4.6, 'inhale', 0.5, 'Breathe in and lower the arm slowly along the same path.'],
    ['reset', 'Pause', 4.6, 5.0, 'natural', 0.2, 'Brief pause at the side; finish the set, then switch arms.']],
  mistakes: [['Arching the low back to get the arm higher', 'Ribs down; stop where the trunk stays still.'], ['Shrugging into the ear', 'Reach long and keep the shoulder down.'], ['Using a heavy dumbbell', 'Light weight; the long straight arm makes it hard.']],
  kin: [['Shoulder elevation', 'From the side to about 150-160 degrees overhead (clinical opinion; overhead elevation recruits the lower trapezius, Ekstrom 2003)', ['ekstrom2003']], ['Plane of elevation', 'About 45 degrees from the front, between the sagittal and frontal planes (clinical opinion)'], ['Elbow flexion', 'Arm straight, soft elbow (clinical opinion)'], ['Tempo', 'About 1.6 s up, 0.4 s pause, 2 s down (clinical opinion)']],
  sources: ['ekstrom2003', 'campos2020'],
  safety: { cautions: ['Shoulder pain overhead: stop at the highest pain-free point.', ...B.DB_ONE.cautions], modify: ['Pinching at the top: stop at shoulder height.'], regressions: ['No weight.', 'Prone Y raise on an incline bench.'], progressions: ['Slower 3 s lowering.', 'Pause 2 s at the top.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'],
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 2.2, label: 'Up and out to a Y' }],
});
const BOT = { plane: 40, elev: 8, twist: 40, flex: 8, pron: 90 }, TOP = { plane: 50, elev: 155, twist: 40, flex: 8, pron: 90 };
const at = (f) => C.mixArm(BOT, TOP, f), SQZ = { ...TOP, elev: 157 };
const T = M.phaseT(meta), D = meta.timeline.duration;
const fs = [0.25, 0.5, 0.75, 1], up = M.easeTimes(fs, T.raise.start, T.raise.end), dn = M.easeTimes(fs, T.lower.start, T.lower.end);
const { ex, rep } = B.standingOneArm(meta, { arms: { bottom: BOT, a25: at(0.25), a50: at(0.5), a75: at(0.75), top: TOP, squeeze: SQZ },
  keys: [[0, 'bottom'], [T.raise.start, 'bottom'], [up[0], 'a25'], [up[1], 'a50'], [up[2], 'a75'], [up[3], 'top'], [T.top.end, 'squeeze'], [dn[0], 'a75'], [dn[1], 'a50'], [dn[2], 'a25'], [dn[3], 'bottom'], [D, 'bottom']] });
const Wb = L.fk(ex.poses.bottom, ex.contacts), Wt = L.fk(ex.poses.squeeze, ex.contacts);
const elevOf = (W) => Math.round(L.V.angle(L.V.sub(W.elbow_r.p, W.shoulder_r.p), [0, -1, 0]));
C.setKin(ex, 'Shoulder elevation', 'setup', `≈${elevOf(Wb)}° (arm at the side)`); C.setKin(ex, 'Shoulder elevation', 'peak', `≈${elevOf(Wt)}° from vertical (Y overhead)`);
C.setKin(ex, 'Plane of elevation', 'setup', `${BOT.plane}°`); C.setKin(ex, 'Plane of elevation', 'peak', `${TOP.plane}° (halfway between front and side)`);
C.setKin(ex, 'Elbow flexion', 'setup', `${BOT.flex}°`); C.setKin(ex, 'Elbow flexion', 'peak', `${TOP.flex}° (straight)`);
C.setKin(ex, 'Tempo', 'setup', 'Arm down 0.6 s'); C.setKin(ex, 'Tempo', 'peak', '1.6 s up, 0.4 s pause, 2 s down');
B.report(ex, rep);
