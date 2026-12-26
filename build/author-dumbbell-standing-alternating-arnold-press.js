// Dumbbell Standing Alternating Arnold Press.
// Standing tall, feet about hip width (planted leg contacts), both dumbbells in front of the shoulders
// at chin height, palms facing you. The right arm opens, turns and presses overhead (palm forward) and comes back down while
// the left holds at the chin; then the left arm does the same. Arm keys shared with the standing Arnold press. Bilateral
// loop (one rep per arm), handle grip in both hands.
const L = require('./lib');
const { V, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const S = require('./families/b4-shoulders2');
const M = require('./families/b7-13');
const A = require('./author-dumbbell-standing-arnold-press');
const { base, P, err } = A;

const meta = M.meta({
  id: 'dumbbell-standing-alternating-arnold-press', name: 'Dumbbell Standing Alternating Arnold Press', url: '',
  aliases: ['Alternating standing Arnold press', 'Standing alternate Arnold press'],
  bodyPart: 'Shoulders (deltoids)', secondary: ['Upper arms (triceps)', 'Upper back (trapezius)', 'Core (obliques)'], equipment: ['Dumbbell'],
  difficulty: 'Intermediate', mechanics: 'Compound (shoulder and elbow, with forearm rotation)', plane: 'Multiplanar', laterality: 'Bilateral (alternating)', side: 'bilateral',
  muscles: { target: ['ant_deltoid*', 'lat_deltoid*'], synergist: ['triceps*', 'pec*', 'upper_traps*', 'serratus*'], stabilizer: ['infraspinatus*', 'post_deltoid*', 'obliques*', 'core'] },
  notes: {
    'ant_deltoid*': 'Works through the whole rep and most at the start, with the elbow in front. Pressing gave the highest anterior deltoid activity of the exercises tested (Campos 2020).',
    'lat_deltoid*': 'Takes over as the elbow opens out to the side during the turn and press (clinical opinion).',
    'triceps*': 'Straightens the elbow from the deeply bent start to the top.', 'pec*': 'The clavicular head helps at the start, with the elbow in front of the chest.',
    'upper_traps*': 'Upward rotation of the shoulder blade overhead.', 'serratus*': 'Upward rotation of the shoulder blade so the arm can finish overhead.',
    'infraspinatus*': 'Rotator cuff: controls the turn of the upper arm.', 'post_deltoid*': 'Steadies the shoulder as the arm rotates out.',
    'obliques*': 'Resist the sideways lean of a one-arm press: one-arm presses raise the trunk muscle demand (Saeterbakken 2012).', core: 'Holds the trunk upright and still while one side works.',
  },
  breathing: ['Breathe out as each arm turns and presses, breathe in as it comes down.', 'About 1.6 s up, short pause, about 2 s down per arm'],
  rx: ['3', '6-10 per arm', 'Controlled, about 2 s up and 2 s down', '1-2 times a week', 'Add reps, then weight; both arms together'],
  phases: [['setup', 'Palms toward you, chin height', 0, 0.7, 'inhale', 0.25, 'Stand tall, feet hip width, knees soft. Both dumbbells at chin height, palms facing you, elbows in front.'],
    ['pressR', 'Right arm: turn and press', 0.7, 2.3, 'exhale', 1, 'Breathe out, open the right elbow out and turn the palm forward as you press up; the left dumbbell stays at the chin.'],
    ['topR', 'Right arm overhead', 2.3, 2.6, 'hold', 0.8, 'Right arm nearly straight overhead, palm forward; trunk tall, no lean to the left.'],
    ['lowerR', 'Right arm down', 2.6, 4.6, 'inhale', 0.7, 'Lower and turn the right palm back toward you, elbow in front.'],
    ['pressL', 'Left arm: turn and press', 4.6, 6.2, 'exhale', 1, 'Now the left: open, turn and press while the right holds at the chin.'],
    ['topL', 'Left arm overhead', 6.2, 6.5, 'hold', 0.8, 'Left arm nearly straight overhead, palm forward.'],
    ['lowerL', 'Left arm down', 6.5, 8.5, 'inhale', 0.7, 'Lower and turn the left palm back toward you.'],
    ['reset', 'Both at the chin', 8.5, 9.1, 'hold', 0.25, 'Brief pause with both dumbbells at the chin and repeat.']],
  mistakes: [['Leaning away from the pressing arm', 'Brace the trunk and keep the shoulders level; lighten the load.'],
    ['Letting the holding arm drop', 'Keep the waiting dumbbell at chin height, palm toward you.'],
    ['Rotating first, then pressing', 'Blend the turn and the press into one smooth arc.']],
  kin: [['Shoulder elevation', 'Upper arm in front at about chest height to about 160-170 degrees overhead (clinical opinion)'],
    ['Elbow flexion', 'Deeply bent at the start to nearly straight at the top (clinical opinion)'],
    ['Forearm rotation', 'Palm toward the face at the start, palm forward at the top (clinical opinion)'],
    ['Opposite arm', 'Holds still at chin height (clinical opinion)'],
    ['Trunk', 'Upright, no lean away; one-arm and standing presses raise the trunk muscle demand', ['saeterbakken2012']],
    ['Tempo', 'Slow and continuous (clinical opinion)']],
  sources: ['campos2020', 'saeterbakken2012', 'saeterbakken2013'],
  safety: { cautions: ['A pinching feeling in the front or top of the shoulder during the turn is a reason to stop.', 'No study measured the Arnold press directly; the muscle roles are inferred from shoulder press EMG and anatomy.'],
    modify: ['Shoulder pain in the opening turn: press with the palm facing in.', 'Low back strain: do it seated with back support.'],
    regressions: ['Standing Arnold press (both arms).', 'Seated Arnold press.'], progressions: ['Single-arm Arnold press with no dumbbell in the other hand (more anti-lean work).', 'Slower lowering.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'],
  guides: [{ id: 'dbPath', kind: 'path', joint: 'wrist_r', from: 0.7, to: 2.3, label: 'Open, turn and press' }],
});
const poses = { both: S.combine(base.pose, P.start, P.start) };
const K = ['a20', 'a40', 'a60', 'a80', 'top', 'topHold'];
for (const k of K) { poses[`R_${k}`] = S.combine(base.pose, P[k], P.start); poses[`L_${k}`] = S.combine(base.pose, P.start, P[k]); }
const T = M.phaseT(meta);
const rep1 = (sd, s, h, l) => {
  const up = M.easeTimes([0.2, 0.4, 0.6, 0.8], T[s].start, T[s].end), dn = M.easeTimes([0.2, 0.4, 0.6, 0.8], T[l].start, T[l].end);
  return [{ t: T[s].start, pose: 'both' }, ...['a20', 'a40', 'a60', 'a80'].map((k, i) => ({ t: up[i], pose: `${sd}_${k}` })), { t: T[h].start, pose: `${sd}_top` },
    { t: T[h].end, pose: `${sd}_topHold` }, ...['a80', 'a60', 'a40', 'a20'].map((k, i) => ({ t: dn[i], pose: `${sd}_${k}` })), { t: T[l].end, pose: 'both' }];
};
const keyframes = [{ t: 0, pose: 'both' }, ...rep1('R', 'pressR', 'topR', 'lowerR'), ...rep1('L', 'pressL', 'topL', 'lowerL'), { t: meta.timeline.duration, pose: 'both' }]
  .map((k) => ({ t: +k.t.toFixed(3), pose: k.pose })).filter((k, i, a) => i === 0 || k.t > a[i - 1].t);
const ex = H.module_(meta, base.contacts, poses, keyframes);
ex.props = clone(F.DUMBBELLS);
const rep = S.scan(ex);
F.gate(meta.exercise.id, rep);
M.setMeasure(ex, 'kneeFlexion', 3);

const Wb = L.fk(poses.both, base.contacts), Wt = L.fk(poses.R_top, base.contacts), set = H.setKin(ex);
set('Shoulder elevation', 'setup', `≈${Math.round(S.humElev(Wb))}° (upper arm vs trunk)`); set('Shoulder elevation', 'peak', `≈${Math.round(S.humElev(Wt))}° (pressing arm)`);
set('Elbow flexion', 'setup', `≈${Math.round(S.elbowAng(Wb))}°`); set('Elbow flexion', 'peak', `≈${Math.round(S.elbowAng(Wt))}° (nearly straight)`);
set('Forearm rotation', 'setup', 'palms toward the face'); set('Forearm rotation', 'peak', 'pressing palm forward');
set('Opposite arm', 'setup', 'both dumbbells at chin height'); set('Opposite arm', 'peak', `holds at the chin (elbow ≈${Math.round(S.elbowAng(Wt, 'l'))}°)`);
set('Trunk', 'setup', `upright, knees ≈${Math.round(H.kneeOf(Wb, 'r'))}°`); set('Trunk', 'peak', 'unchanged');
set('Tempo', 'setup', 'Pause 0.7 s with both at the chin'); set('Tempo', 'peak', '1.6 s up, 0.3 s at the top, 2.0 s down per arm');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ ...rep })}`);
