// Dumbbell Seated Bent Arm Lateral Raise to Triceps Extension to Biceps Curl.
// Seated tall on the end of a flat bench (no back support), feet planted,
// a dumbbell in each hand. One rep is three moves: (1) bent-arm lateral raise: elbows bent 90 at the sides, forearms
// forward, the upper arms rise out to shoulder height and lower; (2) overhead triceps extension: arms straight overhead,
// the elbows bend to lower the dumbbells behind the head and straighten again; (3) biceps curl: arms hanging beside the
// bench, curl the dumbbells to the shoulders (turning the palms up) and lower. Back to the bent-arm start. Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const B = require('./families/b8-43');
const { F, S } = B;

const meta = B.meta({
  id: 'dumbbell-seated-bent-arm-lateral-raise-to-triceps-extension-to-biceps-curl', name: 'Dumbbell Seated Bent Arm Lateral Raise to Triceps Extension to Biceps Curl',
  url: '',
  aliases: ['Seated three-way arm complex', 'Seated lateral raise, overhead extension and curl combo'],
  bodyPart: 'Shoulders (deltoids)', secondary: ['Upper arms (triceps, biceps)', 'Core'], equipment: ['Dumbbell', 'Flat bench'],
  difficulty: 'Intermediate', mechanics: 'Isolation complex (shoulder abduction, elbow extension, elbow flexion)', plane: 'Multiplanar', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['lat_deltoid*', 'triceps*', 'biceps*'], synergist: ['ant_deltoid*', 'upper_traps*', 'forearm_flexors*'], stabilizer: ['serratus*', 'infraspinatus*', 'core'] },
  notes: { 'lat_deltoid*': 'Lifts the bent arms out to shoulder height (Coratella 2020 lateral raise variations).', 'triceps*': 'Straightens the elbows overhead; the long head is stretched in the overhead position (Boehler 2011).',
    'biceps*': 'Curls the dumbbells with the palms turning up (Oliveira 2009).', 'ant_deltoid*': 'Helps lift the arms and holds them overhead.', 'upper_traps*': 'Upward rotation and slight shrug near shoulder height and overhead.',
    'forearm_flexors*': 'Grip and elbow flexion support in the curl.', 'serratus*': 'Upward rotation for the overhead position.', 'infraspinatus*': 'Rotator cuff: centres the shoulder through all three moves.', core: 'Keeps the trunk tall and still on the bench.' },
  breathing: ['Breathe out on each effort (raise, straighten, curl), breathe in on each return.', 'About 1.2-1.4 s each way per move'],
  rx: ['3', '6-10 (each rep = all three moves)', 'Controlled, about 1.5 s up and 1.5 s down per move', '1-2 times a week', 'Add reps, then weight; the lateral raise limits the load'],
  phases: [['setup', 'Elbows bent at the sides', 0, 0.6, 'inhale', 0.25, 'Sit tall on the end of the bench, feet flat. Elbows bent 90 at your sides, forearms forward, palms in.'],
    ['raise', 'Bent-arm lateral raise', 0.6, 1.9, 'exhale', 1, 'Lift the elbows out to shoulder height, forearms still pointing forward.'],
    ['lowerRaise', 'Lower', 1.9, 3.1, 'inhale', 0.4, 'Lower the elbows back to your sides.'],
    ['overhead', 'Arms overhead', 3.1, 4.3, 'natural', 0.5, 'Press both dumbbells straight overhead, palms facing in.'],
    ['bendBehind', 'Lower behind the head', 4.3, 5.6, 'inhale', 0.7, 'Keep the elbows pointing up and lower the dumbbells behind your head.'],
    ['extend', 'Straighten', 5.6, 6.8, 'exhale', 1, 'Straighten the elbows overhead.'],
    ['down', 'Arms down', 6.8, 8.1, 'natural', 0.3, 'Lower the arms to hang beside the bench.'],
    ['curl', 'Biceps curl', 8.1, 9.4, 'exhale', 1, 'Curl both dumbbells to the shoulders, turning the palms up, elbows by your sides.'],
    ['lowerCurl', 'Lower', 9.4, 10.7, 'inhale', 0.4, 'Lower slowly until the arms are straight.'],
    ['reset', 'Back to the start', 10.7, 11.6, 'natural', 0.25, 'Bend the elbows back to 90 at your sides and repeat.']],
  mistakes: [['Dropping the forearms in the lateral raise', 'Keep the forearms pointing forward as the elbows rise.'], ['Elbows flaring overhead', 'Point the elbows up beside the head when lowering behind it.'], ['Swinging the curl', 'Keep the elbows by your sides and the trunk still.']],
  kin: [['Shoulder abduction', 'Elbows to about shoulder height in the bent-arm raise (Coratella 2020)', ['coratella2020']], ['Elbow (overhead)', 'From straight to deeply bent behind the head (Boehler 2011)', ['boehler2011']], ['Elbow (curl)', 'From straight to fully bent (Oliveira 2009)', ['oliveira2009']]],
  sources: ['coratella2020', 'boehler2011', 'oliveira2009'],
  safety: { cautions: ['Use light dumbbells: the lateral raise is the weakest of the three moves.', 'Shoulder pain overhead: skip the triceps extension.'], modify: ['Do the three moves as separate sets.'], regressions: ['Seated bent-arm lateral raise.', 'Seated dumbbell curl.'], progressions: ['Slower lowering on each move.', 'Standing version.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'],
});
const base = S.benchEnd({ stance: 13, toe: 8 });
const nrm = V.norm, D = Math.PI / 180;
const at = (Sh, ue, fa) => { const e = V.add(Sh, V.scale(nrm(ue), L.UA)); return { e, w: V.add(e, V.scale(nrm(fa), L.FA)) }; };
// (1) bent-arm lateral raise: upper arm in the scapular plane (25 degrees), forearm forward, palm in -> down
const lat = (f) => (W, Sh) => { const { e, w } = at(Sh, B.sph(10 + 75 * f, 25), [1, 0, 0.06]); return { wrist: w, elbow: e, wElbow: 2, palm: B.arc([0, 0, -1], [0, -1, 0], f), wPalm: 3 }; };
// (2) overhead: arms straight up (palms in), then the elbows point up while the forearms fold back behind the head
const over = (W, Sh) => ({ wrist: V.add(Sh, [1, L.reach(10) - 1, 3]), hint: [0, 0, 1], palm: [0, 0, -1], thumb: [-1, 0, 0], wThumb: 2 });
const mid = (W, Sh) => ({ wrist: V.add(Sh, [26, 30, 4]), hint: [0, -0.4, 1], palm: [0, 0, -1], wPalm: 3 });
const ext = (f) => (W, Sh) => { const { e, w } = at(Sh, [0.12, 1, 0.12], B.arc([0.1, 1, 0.02], [-0.45, -0.88, 0.04], f * 0.88)); return { wrist: w, elbow: e, wElbow: 2, palm: [0, 0, -1], wPalm: 3 }; };
// (3) curl: elbow by the side, forearm from hanging to fully bent; thumb forward -> out (palm turns up)
const curl = (f) => (W, Sh) => {
  const a = (8 + 128 * B.ss(f)) * D, fa = nrm([Math.sin(a), -Math.cos(a), 0.06]);
  const { e, w } = at(Sh, [0.04, -1, 0.5], fa);
  let th = B.arc([1, 0, 0.05], [0.05, 0.1, 1], Math.min(1, Math.max(0, (f - 0.5) / 0.5))); th = nrm(V.sub(th, V.scale(fa, V.dot(th, fa))));
  return { wrist: w, elbow: e, wElbow: 2, thumb: th, wThumb: 4 };
};
const hammer = (f, out) => (W, Sh) => {
  const a = (8 + 128 * B.ss(f)) * D, fa = nrm([Math.sin(a), -Math.cos(a), 0.06]);
  const { e, w } = at(Sh, [0.04, -1, out], fa);
  let th = [0, 1, -0.05]; th = nrm(V.sub(th, V.scale(fa, V.dot(th, fa))));
  return { wrist: w, elbow: e, wElbow: 2, thumb: th, wThumb: 4 };
};
const list = [['l0', lat(0)], ['l33', lat(0.33)], ['l66', lat(0.66)], ['l100', lat(1)], ['mid', mid], ['o0', over], ['o33', ext(0.33)], ['o66', ext(0.66)], ['o100', ext(1)],
  ['c0', curl(0)], ['c33', curl(0.33)], ['c50', curl(0.5)], ['c58', curl(0.58)], ['c66', curl(0.66)], ['c75', curl(0.75)], ['c83', curl(0.83)], ['c100', curl(1)], ['h40', hammer(0.42, 0.46)], ['h60', hammer(0.62, 0.32)]];
const scs = { l100: { protract: 2, elevate: 6 }, mid: { protract: 4, elevate: 8 }, o0: { protract: 2, elevate: 16 }, o33: { protract: 2, elevate: 16 }, o66: { protract: 2, elevate: 16 }, o100: { protract: 2, elevate: 16 } };
const { P, err, maxErr } = B.armSeq(base.pose, list.map(([n, w]) => [n, w, scs[n] || { protract: 2, elevate: 0 }]), { plane: 30, elev: 15, axial: 0, flex: 90, pron: 60 });
// forearm supination spread evenly over the upper half of the curl (the solver reaches the pronation limit early)
{ const p50 = P.c50.ch.wrist_r.pron; for (const [n, f] of [['c58', 0.58], ['c66', 0.66], ['c75', 0.75], ['c83', 0.83], ['c100', 1]]) P[n].ch.wrist_r.pron = r1(p50 + (-15 - p50) * B.ss((f - 0.5) / 0.42)); }
const poses = {}; for (const [n] of list) poses[n] = B.bi(base.pose, P[n]);
const keyframes = B.kf([[0, 'l0'], [0.6, 'l0'], ...B.run(['l33', 'l66', 'l100'], 0.6, 1.9), ...B.run(['l66', 'l33', 'l0'], 1.9, 3.1), ...B.run(['mid', 'o0'], 3.1, 4.3), ...B.run(['o33', 'o66', 'o100'], 4.3, 5.6),
  ...B.run(['o66', 'o33', 'o0'], 5.6, 6.8), ...B.run(['mid', 'c0'], 6.8, 8.1), ...B.run(['c33', 'c50', 'c58', 'c66', 'c75', 'c83', 'c100'], 8.1, 9.4), ...B.run(['c83', 'c75', 'c66', 'c58', 'c50', 'c33', 'c0'], 9.4, 10.7), ...B.run(['h40', 'h60', 'l0'], 10.7, 11.6)]);
const W = (n) => L.fk(poses[n], base.contacts);
B.finish(meta, base, poses, keyframes, {
  props: [base.bench.prop, ...F.DUMBBELLS], box: { center: base.bench.prop.center, size: base.bench.prop.size }, measure: 'rootTravel', measurePad: 1, info: { maxErr, err: Object.fromEntries(Object.entries(err).map(([k, v]) => [k, v.wrist])) },
  kin: (set) => {
    set('Shoulder abduction', 'setup', `≈${Math.round(S.humElev(W('l0')))}° elbows at the sides`); set('Shoulder abduction', 'peak', `≈${Math.round(S.humElev(W('l100')))}°, elbows ≈${Math.round(S.elbowAng(W('l100')))}°`);
    set('Elbow (overhead)', 'setup', `≈${Math.round(S.elbowAng(W('o0')))}° overhead`); set('Elbow (overhead)', 'peak', `≈${Math.round(S.elbowAng(W('o100')))}° behind the head`);
    set('Elbow (curl)', 'setup', `≈${Math.round(S.elbowAng(W('c0')))}°`); set('Elbow (curl)', 'peak', `≈${Math.round(S.elbowAng(W('c100')))}°`);
  },
});
