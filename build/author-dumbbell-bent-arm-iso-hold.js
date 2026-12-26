// Dumbbell Bent Arm Iso Hold.
// Standing tall, feet hip width (planted), dumbbells hanging at the sides with the palms in. Curl both dumbbells up
// until the elbows are bent about 90 degrees (forearms level, the palms turning up on the way, elbows by the sides), then hold that position still
// for several seconds (isometric biceps hold), and lower under control. Bilateral.
const L = require('./lib');
const { r1 } = L;
const B = require('./families/b8-43');
const { F, S } = B;

const meta = B.meta({
  id: 'dumbbell-bent-arm-iso-hold', name: 'Dumbbell Bent Arm Iso Hold', url: '',
  aliases: ['Dumbbell isometric curl hold', '90-degree biceps hold', 'Dumbbell static curl hold'],
  bodyPart: 'Upper arms (biceps)', secondary: ['Forearms', 'Shoulders (front deltoid)', 'Core'], equipment: ['Dumbbell'],
  difficulty: 'Beginner', mechanics: 'Isolation (isometric elbow flexion)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['biceps*'], synergist: ['forearm_flexors*', 'ant_deltoid*'], stabilizer: ['upper_traps*', 'core', 'spinal_extensors*'] },
  notes: { 'biceps*': 'Holds the elbow at about 90 degrees, where the dumbbell lever arm is longest (clinical opinion; curl EMG in Oliveira 2009).', 'forearm_flexors*': 'Grip and elbow flexion support (brachioradialis; Marcolin 2018).',
    'ant_deltoid*': 'Keeps the upper arm from drifting back.', 'upper_traps*': 'Hold the shoulders level under the load.', core: 'Keeps the trunk tall, no leaning back.', 'spinal_extensors*': 'Upright trunk.' },
  breathing: ['Breathe out on the curl, then keep breathing slowly and evenly through the hold; do not hold your breath.', 'About 1.2 s up, 4 s hold, 1.6 s down'],
  rx: ['3', '3-5 holds of 10-30 s', 'Smooth curl, still hold, slow lowering', '1-2 times a week', 'Longer holds, then heavier dumbbells'],
  phases: [['setup', 'Arms long', 0, 0.6, 'inhale', 0.15, 'Stand tall, feet hip width, dumbbells at your sides, palms facing in.'],
    ['curl', 'Curl to 90 degrees', 0.6, 1.8, 'exhale', 0.8, 'Curl both dumbbells until the forearms are level, elbows by your sides.'],
    ['hold', 'Isometric hold', 1.8, 5.8, 'natural', 1, 'Hold still with the elbows at 90 degrees; breathe steadily, shoulders down.'],
    ['lower', 'Lower', 5.8, 7.4, 'inhale', 0.5, 'Lower slowly until the arms are straight.'],
    ['reset', 'Reset', 7.4, 8.0, 'hold', 0.15, 'Shake out briefly and repeat.']],
  mistakes: [['Elbows drifting forward', 'Keep the elbows by your sides under the shoulders.'], ['Leaning back', 'Brace the trunk and use a lighter dumbbell.'], ['Holding your breath', 'Breathe slowly and evenly through the hold.']],
  kin: [['Elbow flexion', 'About 90 degrees in the hold (clinical opinion)'], ['Upper arm', 'Vertical, by the sides (clinical opinion)'], ['Forearm', 'Palm up (supinated) (Oliveira 2009)', ['oliveira2009']]],
  sources: ['oliveira2009', 'marcolin2018'],
  safety: { cautions: ['Isometric holds raise blood pressure: breathe steadily and avoid them with uncontrolled high blood pressure unless cleared.'], modify: ['Shorter holds or lighter dumbbells.'], regressions: ['Dumbbell biceps curl.', 'One arm at a time.'], progressions: ['Longer holds.', 'Hold at several elbow angles.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'],
});
const base = F.standing({ stance: 12, knee: 6 });
const { V } = L;
const wish = (f) => (W, Sh) => {
  const E = V.add(Sh, V.scale(V.norm([0.1, -1, 0.2]), L.UA)), a = (8 + 84 * B.ss(f)) * Math.PI / 180;
  const fa = V.norm([Math.sin(a), -Math.cos(a), 0.12]), wrist = V.add(E, V.scale(fa, L.FA));
  let th = B.arc([1, 0, 0.05], [0.05, 0, 1], B.ss(f)); th = V.norm(V.sub(th, V.scale(fa, V.dot(th, fa))));
  return { wrist, elbow: E, thumb: th, wThumb: 5 };
};
const N = [['bottom', 0], ['c25', 0.25], ['c50', 0.5], ['c75', 0.75], ['top', 1]];
const { P } = B.armSeq(base.pose, N.map(([n, f]) => [n, wish(f), { protract: 2, elevate: r1(2 * f) }]), { plane: 30, elev: 12, axial: 0, flex: 10, pron: 60 });
const poses = {}; for (const [n] of N) poses[n] = B.bi(base.pose, P[n]);
poses.hold = JSON.parse(JSON.stringify(poses.top)); poses.hold.ch.elbow_r.flex = poses.hold.ch.elbow_l.flex = r1(poses.top.ch.elbow_r.flex - 1.5);
const keyframes = B.kf([[0, 'bottom'], [0.6, 'bottom'], ...B.run(['c25', 'c50', 'c75', 'top'], 0.6, 1.8), [3.8, 'hold'], [5.8, 'top'], ...B.run(['c75', 'c50', 'c25', 'bottom'], 5.8, 7.4), [8.0, 'bottom']]);
const W = (n) => L.fk(poses[n], base.contacts);
B.finish(meta, base, poses, keyframes, {
  props: F.DUMBBELLS, measure: 'kneeFlexion', measurePad: 3,
  kin: (set) => {
    set('Elbow flexion', 'setup', `≈${Math.round(S.elbowAng(W('bottom')))}°`); set('Elbow flexion', 'peak', `≈${Math.round(S.elbowAng(W('top')))}° held`);
    set('Upper arm', 'setup', `≈${Math.round(S.humElev(W('bottom')))}° from the trunk`); set('Upper arm', 'peak', `≈${Math.round(S.humElev(W('top')))}° from the trunk`);
    set('Forearm', 'setup', 'palms facing in'); set('Forearm', 'peak', 'palms up, forearms level');
  },
});
