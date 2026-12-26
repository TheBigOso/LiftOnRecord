// Criss Cross Arms Prayer Push:
// standing tall, feet hip width (planted leg contacts), palms pressed together
// in front of the chest (prayer). Push the joined hands straight forward to arm length, open the arms a little and scissor
// them across each other at chest height (right over, then left over), bring the palms back together in front and draw them
// back to the chest. Bilateral: the prayer keys are solved on the right arm and copied; in the crosses each arm is solved on
// its own from the same right-arm solver with a z-mirrored left spec (family b7-25.js).
const L = require('./lib');
const { V, r1 } = L;
const S = require('./families/b7-25');

const ID = 'criss-cross-arms-prayer-push';
const meta = S.spec({
  id: ID, name: 'Criss Cross Arms Prayer Push', url: '',
  aliases: ['Prayer push with arm scissors', 'Scissor arms palm press', 'Criss-cross prayer press'], secondary: ['Shoulders', 'Upper Arms'], plane: 'Multiplanar',
  mechanics: 'Compound (palm squeeze press, then horizontal adduction crosses)',
  muscles: { target: ['pec*'], synergist: ['ant_deltoid*', 'triceps*'], stabilizer: ['serratus*', 'lat_deltoid*', 'core', 'forearm_flexors*'] },
  notes: { pec: 'Main target: squeezes the palms together and crosses the arms over each other.', ant_deltoid: 'Pushes the hands forward and holds the arms up.', triceps: 'Straightens the elbows in the push.', serratus: 'Lets the shoulder blades follow the push.', lat_deltoid: 'Holds the arms up as they open.', core: 'Holds the trunk still.', forearm_flexors: 'Keep the palms firm against each other.' },
  breathing: ['Breathe out on the push and the crosses, breathe in as the hands come back to the chest.', 'About 1 s per movement'],
  rx: ['2-3', '8-12', 'Controlled', '3-5 times a week', 'More crosses per push, then a plate squeeze press'],
  phases: [
    ['setup', 'Palms together at the chest', 0, 0.6, 'natural', 0.3, 'Stand tall; palms pressed together in front of the chest, fingers up, elbows out.'],
    ['push', 'Push forward', 0.6, 1.8, 'exhale', 0.75, 'Squeeze the palms and push the hands straight forward.'],
    ['cross', 'Criss-cross', 1.8, 4.2, 'exhale', 0.8, 'Open the arms a little and scissor them across each other: right over, then left over.'],
    ['return', 'Palms back to the chest', 4.2, 5.6, 'inhale', 0.5, 'Bring the palms together and draw them back to the chest.'],
    ['reset', 'Reset', 5.6, 6.0, 'natural', 0.3, 'Reset and go again.'],
  ],
  mistakes: [['Arms dropping in the crosses', 'Keep the hands at chest height.'], ['Losing the squeeze in the push', 'Press the palms together firmly.'], ['Shrugging', 'Keep the shoulders down.'], ['Rocking the trunk', 'Brace; only the arms move.']],
  kin: [['Palm squeeze', 'Palms pressed together in the push (clinical opinion)'], ['Crossing', 'Arms cross at the wrists at chest height (clinical opinion)']],
  safety: { modify: ['Wrist discomfort: point the fingers forward in the push.'], regressions: ['Prayer push without the crosses.'], progressions: ['More crosses.', 'Light wrist weights.'] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 1.8, label: 'Hands push forward' }],
});

const { base, contacts } = S.standBase();
const PK = S.prayerKeys(base, contacts, { fingTilt: 88, elbow: 12 });
const Sh = PK.Sh, RCH = L.reach(12), D2R = Math.PI / 180, TH = 84;
const arm = (z, off) => {
  const t = TH * D2R, d = [Math.sin(t), -Math.cos(t), 0], up = [Math.cos(t), Math.sin(t), 0], rs = Math.sqrt(RCH * RCH - (Sh[2] - z) ** 2), w = [Sh[0] + rs * d[0], Sh[1] + rs * d[1], z];
  return { at: V.add(w, V.scale(up, off)), wAt: 2, fing: V.norm(V.sub(w, Sh)), palm: V.scale(up, -1), wF: 1.2, wN: 1.5, axialKeep: 0.02 };
};
const mir = (a) => Object.assign({}, a, { at: S.mz(a.at), fing: S.mz(a.fing), palm: S.mz(a.palm) });
const sc = { protract: 8, elevate: 2 };
const keys = { chest: PK.key(0), p1: PK.key(0.3), p2: PK.key(0.6), p3: PK.key(0.85), out: PK.key(1), open: { sc, r: arm(15, 0), l: 'mirror' }, a: { sc, r: arm(-5, 3), l: mir(arm(-5, -3)) }, open2: { sc, r: arm(15, 0), l: 'mirror' }, b: { sc, r: arm(-5, -3), l: mir(arm(-5, 3)) } };
const { poses, errs } = S.solveKeys(base, keys, contacts);
S.unwrap(poses, Object.keys(keys));
const P = meta.timeline.phases.map((p) => p.end), D = meta.timeline.duration, at = (a, b, f) => a + (b - a) * f;
const c = (P[2] - P[1]) / 6;
const frames = [[0, 'chest'], [P[0], 'chest'], [at(P[0], P[1], 0.3), 'p1'], [at(P[0], P[1], 0.55), 'p2'], [at(P[0], P[1], 0.78), 'p3'], [P[1], 'out'],
  [P[1] + c, 'open'], [P[1] + 2 * c, 'a'], [P[1] + 3 * c, 'open2'], [P[1] + 4 * c, 'b'], [P[1] + 5 * c, 'open'], [P[2], 'out'],
  [at(P[2], P[3], 0.22), 'p3'], [at(P[2], P[3], 0.45), 'p2'], [at(P[2], P[3], 0.7), 'p1'], [P[3], 'chest'], [D, 'chest']];
let gap = [99, -99];
const { ex, sw, clr } = S.standingModule(meta, contacts, poses, S.kf(frames), { probe: (W, pz, t) => { if (t < P[1] || t > P[2]) { const g = S.handGap(W); gap = [Math.min(gap[0], g), Math.max(gap[1], g)]; } } });
const Wa = L.fk(poses.a, contacts), Wo = L.fk(poses.out, contacts), set = require('./families/hips').setKin(ex);
set('Palm squeeze', 'setup', `Palms together at the chest (hand gap ${gap[0].toFixed(1)} cm at the closest)`); set('Palm squeeze', 'peak', `Pushed out to ${r1(Wo.wrist_r.p[0] - Wo.shoulder_r.p[0])} cm in front of the shoulders`);
set('Crossing', 'setup', 'Arms open to about shoulder width'); set('Crossing', 'peak', `Right wrist ${r1(-Wa.wrist_r.p[2])} cm past the midline, ${r1(Wa.wrist_r.p[1] - Wa.wrist_l.p[1])} cm above the left`);
S.finish(ex, ID, sw, clr, `errs ${JSON.stringify(errs)} gap ${gap.map((v) => v.toFixed(2))}`);
if (gap[0] < -0.8) { console.error('FAIL: hands pass through each other'); process.exitCode = 1; }
