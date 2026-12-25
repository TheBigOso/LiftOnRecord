// Dumbbell Face Down Lying Shoulder Press: adjustable bench with
// the back pad at 45 degrees; straddle the seat and lie chest-down on the pad, chin just over the top, balls of the feet
// planted behind. Dumbbells beside the shoulders: upper arms out to the sides about level with the back, elbows bent with
// the forearms pointing along the trunk toward the head, palms toward the floor. Press both dumbbells out past the head in
// line with the trunk to straight arms in a narrow Y (an overhead press relative to the trunk, against gravity because the
// trunk is inclined); pause; bring them back beside the shoulders. The chest stays on the pad. Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const B = require('./families/b7-14');
const meta = require('./meta/dumbbell-face-down-lying-shoulder-press.json');
const ID = meta.exercise.id;

const P = B.prone45();
const { t, nb, side } = P;
const comb = (a, b, c) => V.norm(V.add(V.add(V.scale(t, a), V.scale(side, b)), V.scale(nb, c)));
const ABD = +(process.env.ABD || 80) * B.D2R, YA = +(process.env.YA || 18) * B.D2R;
const UA0 = comb(-Math.cos(ABD), Math.sin(ABD), +(process.env.UL || 0.15)), FA0 = comb(0.97, 0.12, 0.1), TOP = comb(Math.cos(YA), Math.sin(YA), 0.08);
const lerp = (a, b, f) => a + (b - a) * f;
const N = 5;
const keys = B.fsOf(N).map((f, i) => ({
  name: `k${i}`, palm: V.scale(nb, -1), hint: V.add(side, V.scale(nb, 0.3)),
  wrist: (S) => { const Wb = V.add(V.add(S, V.scale(UA0, L.UA)), V.scale(FA0, L.FA)), Wt = V.add(S, V.scale(TOP, L.reach(8) * 0.999)); const u = B.ease(f) * 0.6 + f * 0.4; return V.lerp(Wb, Wt, u); },
  sc: { protract: r1(lerp(-6, 4, f)), elevate: r1(lerp(0, 12, f * f)) },
}));
const { poses, err } = B.chain(P.body, P.contacts, keys, { guess: { plane: 20, elev: 90, axial: -70, flex: 95, pron: 90 } });
const ex = H.module_(meta, P.contacts, poses, B.raiseFrames(meta, N));
ex.props = [P.bench.prop, B.dbProp('r'), B.dbProp('l')];
const W0 = L.fk(poses.k0, P.contacts), W1 = L.fk(poses[`k${N}`], P.contacts);
B.kin(ex, {
  'Shoulder elevation': [`${B.deg(B.humElev(W0))} relative to the trunk (elbows out beside the shoulders)`, `${B.deg(B.humElev(W1))} relative to the trunk (arms past the head)`],
  'Elbow flexion': [B.deg(B.elbowAng(W0)), B.deg(B.elbowAng(W1))],
  'Bench angle': ['45° back pad (80 cm), seat 45 cm', `Trunk ${B.deg(V.angle(t, [0, 1, 0]))} from vertical, along the pad`],
  'Chest on the pad': ['Chest on the pad', 'Unchanged (the trunk does not move)'],
  Tempo: ['Pause 0.6 s at the shoulders', '1.5 s press, 0.4 s at full reach, 2.0 s back'],
});
B.fitMeasure(ex);
B.proneFinish(ID, ex, P, { held: ['r', 'l'].map((side) => ({ side, grip: 'handle', size: { length: 32, diameter: 12 } })), log: { err } });
