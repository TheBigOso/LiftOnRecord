// Dumbbell Standing Bent Over Two Arm Triceps Extension.
// Standing bent over: feet hip width (planted), knees soft, hip hinge with a flat back until the
// trunk is about 30 degrees above horizontal. Both upper arms are held along the trunk close to the ribs (still), forearms
// hanging at about 90 degrees with a neutral grip. Both elbows straighten together until the arms are straight back
// along the body, squeeze, then bend slowly back to 90 (a two-arm kickback). Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const B = require('./families/b8-43');
const { F, S } = B;

const meta = B.meta({
  id: 'dumbbell-standing-bent-over-two-arm-triceps-extension', name: 'Dumbbell Standing Bent Over Two Arm Triceps Extension', url: '',
  aliases: ['Two-arm dumbbell kickback', 'Bent-over double triceps kickback', 'Standing bent-over triceps extension'],
  bodyPart: 'Upper arms (triceps)', secondary: ['Shoulders (rear deltoid)', 'Back (erectors)', 'Hips (hamstrings, isometric)'], equipment: ['Dumbbell'],
  difficulty: 'Beginner', mechanics: 'Isolation (elbow extension)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['triceps*'], synergist: ['post_deltoid*'], stabilizer: ['lats*', 'rhomboids_midtrap*', 'spinal_extensors*', 'hamstrings*', 'glute_max*', 'core'] },
  notes: { 'triceps*': 'Straighten the elbows against the dumbbells; kickbacks gave high triceps activity among the triceps exercises tested (Boehler 2011).', 'post_deltoid*': 'Holds the upper arm back along the trunk.',
    'lats*': 'Keep the upper arms still beside the ribs.', 'rhomboids_midtrap*': 'Hold the shoulder blades back.', 'spinal_extensors*': 'Hold the flat-back hinge (isometric).',
    'hamstrings*': 'Hold the hip hinge (isometric).', 'glute_max*': 'Hold the hip hinge (isometric).', core: 'Braces the trunk in the hinge.' },
  breathing: ['Breathe out as the arms straighten, breathe in as they bend.', 'About 1 s back, 0.3 s squeeze, about 1.6 s forward'],
  rx: ['3', '10-15', 'Controlled, about 1 s out, 2 s back', '1-2 times a week', 'Add reps, then weight'],
  phases: [['setup', 'Hinge, elbows at 90', 0, 0.6, 'inhale', 0.3, 'Hinge forward with a flat back, knees soft. Upper arms along the ribs, forearms hanging, palms facing in.'],
    ['extend', 'Straighten', 0.6, 1.6, 'exhale', 1, 'Breathe out and straighten both elbows until the arms point back along the body.'],
    ['squeeze', 'Squeeze', 1.6, 1.9, 'hold', 0.95, 'Squeeze the backs of the arms; upper arms stay still.'],
    ['return', 'Bend back', 1.9, 3.6, 'inhale', 0.5, 'Bend the elbows slowly back to 90 degrees.'],
    ['reset', 'Reset', 3.6, 4.2, 'hold', 0.3, 'Brief pause and repeat; keep the hinge.']],
  mistakes: [['Swinging the upper arms', 'Keep the elbows pinned beside the ribs; only the forearms move.'], ['Rounding the back', 'Hinge from the hips with a flat back; bend the knees a little more.'], ['Dropping the elbows', 'Keep the upper arms level with the trunk.']],
  kin: [['Elbow flexion', 'About 90 degrees to nearly straight (clinical opinion; Boehler 2011 kickback)', ['boehler2011']], ['Trunk', 'Flat back, about 30 degrees above horizontal (clinical opinion)'], ['Upper arm', 'Along the trunk, still (clinical opinion)']],
  sources: ['boehler2011', 'kholinne2018'],
  safety: { cautions: ['Low back discomfort in the hinge: support one hand on a bench and do one arm at a time.'], modify: ['One arm at a time with the other hand on a bench.'], regressions: ['Dumbbell kickback on a bench.', 'Band kickback.'], progressions: ['Pause 2 s with the arms straight.', 'Slower bending.'] },
  camera: 'side', planted: ['leg_r', 'leg_l'],
});
const base = F.hinge({ trunk: 26, knee: 24 });
const W0 = L.fk(base.pose);
const u = V.norm(V.sub(W0.neck_c7.p, W0.pelvis.p)); // trunk axis toward the head
const uaDir = V.norm(V.add(V.scale(u, -1), [0, 0.06, 0.5]));
const down = [0, -1, 0], perp = V.norm(V.sub(down, V.scale(uaDir, V.dot(down, uaDir))));
const wish = (a) => (W, Sh) => {
  const E = V.add(Sh, V.scale(uaDir, L.UA)), ar = a * Math.PI / 180;
  const fa = V.norm(V.add(V.scale(uaDir, Math.cos(ar)), V.scale(perp, Math.sin(ar))));
  return { wrist: V.add(E, V.scale(fa, L.FA)), elbow: E, wElbow: 3, palm: [0, 0, -1], wPalm: 3 };
};
const A = [['bent', 84], ['e25', 64], ['e50', 44], ['e75', 25], ['straight', 4]];
const sc = { protract: -4, elevate: 0 };
const { P, maxErr } = B.armSeq(base.pose, A.map(([n, a]) => [n, wish(a), sc]), { plane: -40, elev: 60, axial: 0, flex: 90, pron: 80 });
const poses = {}; for (const [n] of A) poses[n] = B.bi(base.pose, P[n]);
poses.squeeze = clone(poses.straight); poses.squeeze.ch.elbow_r.flex = poses.squeeze.ch.elbow_l.flex = r1(Math.max(0, poses.straight.ch.elbow_r.flex - 2));
const keyframes = B.kf([[0, 'bent'], [0.6, 'bent'], ...B.run(['e25', 'e50', 'e75', 'straight'], 0.6, 1.6), [1.75, 'squeeze'], [1.9, 'straight'], ...B.run(['e75', 'e50', 'e25', 'bent'], 1.9, 3.6), [4.2, 'bent']]);
const W = (n) => L.fk(poses[n], base.contacts);
B.finish(meta, base, poses, keyframes, {
  props: F.DUMBBELLS, measure: 'trunkFlexion', measurePad: 2, info: { maxErr },
  kin: (set) => {
    set('Elbow flexion', 'setup', `≈${Math.round(S.elbowAng(W('bent')))}°`); set('Elbow flexion', 'peak', `≈${Math.round(S.elbowAng(W('straight')))}°`);
    const Wb = W('bent'), d = V.sub(Wb.neck_c7.p, Wb.pelvis.p);
    set('Trunk', 'setup', `≈${Math.round(Math.atan2(d[1], d[0]) * 180 / Math.PI)}° above horizontal, knees ≈${Math.round(B.H.kneeOf(Wb, 'r'))}°`); set('Trunk', 'peak', 'unchanged');
    set('Upper arm', 'setup', `≈${Math.round(S.humElev(Wb))}° from the trunk axis (along the ribs)`); set('Upper arm', 'peak', 'unchanged');
  },
});
