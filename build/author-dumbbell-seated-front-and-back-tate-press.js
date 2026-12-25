// Dumbbell Seated Front and Back Tate Press.
// Seated tall on the end of a flat bench (no back support), feet planted. Front tate press: arms straight in
// front at shoulder height, overhand grip, the dumbbells in a line with their inner ends close together; the elbows flare
// out and bend so the inner ends come back toward the chest, then the arms straighten again. Back tate press: arms
// straight overhead, the elbows flare out and bend so the dumbbells lower behind the head, inner ends first, then press
// back up. One front rep, then one back rep. Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const B = require('./families/b8-43');
const { F, S, DB } = B;

const meta = B.meta({
  id: 'dumbbell-seated-front-and-back-tate-press', name: 'Dumbbell Seated Front and Back Tate Press', url: '',
  aliases: ['Seated front and overhead tate press', 'Seated tate press, front and back'],
  bodyPart: 'Upper arms (triceps)', secondary: ['Shoulders (deltoids)', 'Core'], equipment: ['Dumbbell', 'Flat bench'],
  difficulty: 'Intermediate', mechanics: 'Isolation (elbow extension with the elbows flared)', plane: 'Multiplanar', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['triceps*'], synergist: ['ant_deltoid*', 'lat_deltoid*'], stabilizer: ['upper_traps*', 'serratus*', 'infraspinatus*', 'core'] },
  notes: { 'triceps*': 'Straightens the elbows in both halves; flared-elbow extensions bias the lateral and medial heads (clinical opinion; triceps EMG in Boehler 2011).',
    'ant_deltoid*': 'Holds the arms up in front at shoulder height in the front half.', 'lat_deltoid*': 'Holds the elbows out and up in both halves.',
    'upper_traps*': 'Hold the shoulder blades up for the overhead half.', 'serratus*': 'Upward rotation for the overhead half.', 'infraspinatus*': 'Rotator cuff: steadies the flared, raised arm.', core: 'Keeps the trunk tall on the bench.' },
  breathing: ['Breathe in as the elbows bend, breathe out as the arms straighten.', 'About 1.4 s in, 1.2 s out for each half'],
  rx: ['3', '8-12 (front + back = one rep)', 'Controlled, about 1.5 s in and 1.5 s out', '1-2 times a week', 'Add reps, then weight; light dumbbells'],
  phases: [['setup', 'Arms in front', 0, 0.6, 'inhale', 0.4, 'Sit tall on the end of the bench, feet flat. Arms straight in front at shoulder height, palms down, dumbbell ends close together.'],
    ['frontIn', 'Front: elbows out, ends to the chest', 0.6, 2.0, 'inhale', 0.7, 'Flare the elbows out and bend them so the inner ends of the dumbbells come back toward the chest.'],
    ['frontOut', 'Front: straighten', 2.0, 3.2, 'exhale', 1, 'Straighten the arms forward again, squeezing the backs of the arms.'],
    ['up', 'Arms overhead', 3.2, 4.3, 'natural', 0.5, 'Raise both arms straight overhead, palms forward, dumbbell ends close together.'],
    ['backIn', 'Back: lower behind the head', 4.3, 5.7, 'inhale', 0.7, 'Flare the elbows out and lower the dumbbells behind the head, inner ends first.'],
    ['backOut', 'Back: press up', 5.7, 6.9, 'exhale', 1, 'Straighten the arms overhead again.'],
    ['down', 'Arms back in front', 6.9, 8.0, 'natural', 0.5, 'Lower the arms in front to shoulder height and repeat.']],
  mistakes: [['Letting the elbows drop toward the sides', 'Keep the elbows up and flared through both halves.'], ['Arching the back overhead', 'Ribs down, sit tall; lighter dumbbells.'], ['Banging the dumbbells together', 'Move slowly; the inner ends only come close.']],
  kin: [['Elbow flexion', 'From nearly straight to deeply bent with the elbows flared (clinical opinion)'], ['Shoulder (front half)', 'Upper arms about shoulder height (clinical opinion)'], ['Shoulder (back half)', 'Upper arms high, elbows out (clinical opinion)']],
  sources: ['boehler2011'],
  safety: { cautions: ['Use light dumbbells: the dumbbells move close to the chest and behind the head.', 'Elbow or shoulder pain with the elbows flared is a reason to stop.'], modify: ['Front half only.'], regressions: ['Lying tate press on a bench.', 'Seated overhead triceps extension.'], progressions: ['Slower lowering.', 'Pause 1 s with the elbows bent.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'],
});
const base = S.benchEnd();
const E = (Sh, d) => V.add(Sh, V.scale(V.norm(d), L.UA));
const FA = L.FA;
const frontOut = (W, Sh) => ({ wrist: V.add(Sh, [L.reach(8) - 1, -4, 1]), hint: [0, -1, 0.3], palm: [0, -1, 0], thumb: [0, 0, -1], wThumb: 4 });
const frontIn = (f) => (W, Sh) => {
  const e = E(Sh, B.arc([1, -0.06, 0.02], [0.6, -0.02, 0.8], f)), fa = B.arc([1, -0.06, 0.02], [0.68, 0, -0.72], f);
  return { wrist: V.add(e, V.scale(fa, FA)), elbow: e, wElbow: 2, palm: [0, -1, 0], thumb: B.arc([0, 0, -1], [-0.78, 0, -0.62], f), wThumb: 4 };
};
const backOut = (W, Sh) => ({ wrist: V.add(Sh, [2, L.reach(8) - 2.5, 5]), hint: [0, 0, 1], palm: [1, 0, 0], thumb: [0, 0, -1], wThumb: 4 });
const backIn = (f) => (W, Sh) => {
  const e = E(Sh, B.arc([0.05, 1, 0.12], [-0.15, 0.68, 0.72], f)), fa = B.arc([0.05, 1, 0.08], [-0.72, 0.2, -0.5], f);
  return { wrist: V.add(e, V.scale(fa, FA)), elbow: e, wElbow: 2, palm: B.arc([1, 0, 0], [0, 1, 0], f), thumb: B.arc([0, 0, -1], [-0.72, 0, -0.69], f), wThumb: 4 };
};
const mid = (W, Sh) => ({ wrist: V.add(Sh, [26, 30, 1]), hint: [0.3, 0, 1], palm: [0.5, -0.8, 0], thumb: [0, 0, -1], wThumb: 4 });
const list = [['f0', frontOut], ['f33', frontIn(0.33)], ['f66', frontIn(0.66)], ['f100', frontIn(1)], ['up50', mid], ['b0', backOut], ['b33', backIn(0.33)], ['b66', backIn(0.66)], ['b100', backIn(1)]];
const sc = { protract: 4, elevate: 4 };
const { P, err, maxErr } = B.armSeq(base.pose, list.map(([n, w]) => [n, w, n.startsWith('b') ? { protract: 2, elevate: 14 } : sc]), { plane: 85, elev: 85, axial: -80, flex: 8, pron: 170 });
const poses = {}; for (const [n] of list) poses[n] = B.bi(base.pose, P[n]);
const keyframes = B.kf([[0, 'f0'], [0.6, 'f0'], ...B.run(['f33', 'f66', 'f100'], 0.6, 2.0), ...B.run(['f66', 'f33', 'f0'], 2.0, 3.2), ...B.run(['up50', 'b0'], 3.2, 4.3), ...B.run(['b33', 'b66', 'b100'], 4.3, 5.7),
  ...B.run(['b66', 'b33', 'b0'], 5.7, 6.9), ...B.run(['up50', 'f0'], 6.9, 8.0)]);
const W = (n) => L.fk(poses[n], base.contacts);
B.finish(meta, base, poses, keyframes, {
  props: [base.bench.prop, ...F.DUMBBELLS], box: { center: base.bench.prop.center, size: base.bench.prop.size }, measure: 'rootTravel', measurePad: 1, info: { maxErr, err: Object.fromEntries(Object.entries(err).map(([k, v]) => [k, v.wrist])) },
  kin: (set) => {
    set('Elbow flexion', 'setup', `≈${Math.round(S.elbowAng(W('f0')))}° arms in front`); set('Elbow flexion', 'peak', `≈${Math.round(S.elbowAng(W('f100')))}° front, ≈${Math.round(S.elbowAng(W('b100')))}° behind the head`);
    set('Shoulder (front half)', 'setup', `≈${Math.round(S.humElev(W('f0')))}° from the trunk`); set('Shoulder (front half)', 'peak', `≈${Math.round(S.humElev(W('f100')))}°, elbows flared`);
    set('Shoulder (back half)', 'setup', `≈${Math.round(S.humElev(W('b0')))}° overhead`); set('Shoulder (back half)', 'peak', `≈${Math.round(S.humElev(W('b100')))}°, elbows out`);
  },
});
