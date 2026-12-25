// Criss Cross Arms Lift: standing tall,
// feet hip width (planted leg contacts), straight arms reaching forward and down, palms down. The arms scissor across each
// other in front of the body (right over left, open, left over right, open...) while they rise steadily to above head
// height, then keep crossing on the way back down. Bilateral, alternating: each arm is solved on its own from the same
// right-arm solver (the left spec is z-mirrored); wrist on a straight-arm arc, palm and finger directions set (b7-25.js).
const L = require('./lib');
const { V, r1 } = L;
const S = require('./families/b7-25');

const ID = 'criss-cross-arms-lift';
const meta = S.spec({
  id: ID, name: 'Criss Cross Arms Lift', url: '',
  aliases: ['Scissor arms raise', 'Criss-cross arm raise', 'Arm scissors up and down'], secondary: ['Shoulders'], plane: 'Multiplanar', laterality: 'Bilateral, alternating',
  mechanics: 'Compound (horizontal shoulder adduction and abduction while the arms flex up and down)',
  muscles: { target: ['pec*'], synergist: ['ant_deltoid*'], stabilizer: ['lat_deltoid*', 'serratus*', 'core'] },
  notes: { pec: 'Main target: crosses the arms over each other (horizontal adduction) on every scissor.', ant_deltoid: 'Raises the straight arms in front and holds them up.', lat_deltoid: 'Holds the arms up as they open.', serratus: 'Rotates the shoulder blades up as the arms rise.', core: 'Keeps the ribs down as the arms rise.' },
  breathing: ['Breathe steadily: out on the way up, in on the way down.', 'About 0.5 s per cross'],
  rx: ['2-3', '20-30 s', 'Quick, controlled crosses', '3-5 times a week', 'Longer sets, then light wrist weights'],
  phases: [
    ['setup', 'Arms forward and down', 0, 0.5, 'natural', 0.25, 'Stand tall; arms straight forward and down, palms down.'],
    ['lift', 'Cross and lift', 0.5, 4.1, 'exhale', 0.75, 'Scissor the arms over each other as they rise to above head height.'],
    ['lower', 'Cross and lower', 4.1, 7.7, 'inhale', 0.6, 'Keep crossing as the arms come back down.'],
    ['reset', 'Reset', 7.7, 8.1, 'natural', 0.25, 'Reset and go again.'],
  ],
  mistakes: [['Bending the elbows', 'Keep the arms long.'], ['Arching the back as the arms rise', 'Keep the ribs down.'], ['Shrugging', 'Keep the shoulders down.'], ['Tiny crosses', 'Cross at the wrists each time.']],
  kin: [['Crossing', 'Arms cross at the wrists on every scissor (clinical opinion)'], ['Shoulder flexion', 'From below the shoulders to above the head (clinical opinion)']],
  safety: { cautions: ['Shoulder pain overhead: stop the lift at shoulder height.'], regressions: ['Cross at shoulder height only.'], progressions: ['Longer sets.', 'Light wrist weights.'] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 4.1, label: 'Arms scissor as they rise' }],
});

const { base, contacts } = S.standBase();
const W0 = L.fk(base, contacts), Sh = W0.shoulder_r.p, D2R = Math.PI / 180, RCH = L.reach(10);
// right arm: elevation th (deg from straight down), wrist |z| target, offset along the arm-up normal
const arm = (th, z, off) => {
  const t = th * D2R, d = [Math.sin(t), -Math.cos(t), 0], up = [Math.cos(t), Math.sin(t), 0], rs = Math.sqrt(RCH * RCH - (Sh[2] - z) ** 2);
  return { at: V.add([Sh[0] + rs * d[0], Sh[1] + rs * d[1], z], V.scale(up, off)), wAt: 2, fing: V.norm(V.sub([Sh[0] + rs * d[0], Sh[1] + rs * d[1], z], Sh)), palm: V.scale(up, -1), wF: 1.2, wN: 1.5, axialKeep: 0.02 };
};
const mir = (a) => Object.assign({}, a, { at: S.mz(a.at), fing: S.mz(a.fing), palm: S.mz(a.palm) });
const N = 6, TH0 = 40, TH1 = 140, keys = {}, order = [];
for (let i = 0; i <= N; i++) {
  const th = TH0 + ((TH1 - TH0) * i) / N, sc = { protract: 6, elevate: r1(2 + 12 * (i / N)) };
  keys[`o${i}`] = { sc, r: arm(th, 16, 0), l: 'mirror' };
  keys[`a${i}`] = { sc, r: arm(th, -5, 3), l: mir(arm(th, -5, -3)) };   // right over (higher)
  keys[`b${i}`] = { sc, r: arm(th, -5, -3), l: mir(arm(th, -5, 3)) };   // left over
  order.push(`o${i}`, `a${i}`, `b${i}`);
}
const { poses, errs } = S.solveKeys(base, keys, contacts);
S.unwrap(poses, order);
const P = meta.timeline.phases.map((p) => p.end), D = meta.timeline.duration;
// up: o0 a0 o1 b1 o2 a2 ... (cross at every step, alternating), down the same way back
const frames = [[0, 'o0'], [P[0], 'o0']], stepUp = (P[1] - P[0]) / (N + 0.5), stepDn = (P[2] - P[1]) / (N + 0.5);
for (let i = 0; i <= N; i++) { const t = P[0] + stepUp * i; frames.push([t + stepUp * 0.5, `${i % 2 ? 'b' : 'a'}${i}`]); if (i < N) frames.push([t + stepUp, `o${i + 1}`]); }
for (let i = N; i >= 0; i--) { const t = P[1] + stepDn * (N - i); frames.push([t + stepDn * 0.5, `o${i}`]); frames.push([t + stepDn, `${i % 2 ? 'a' : 'b'}${i}`]); }
frames.push([P[2], 'o0'], [D, 'o0']);
const fr = frames.filter((f, i) => i === 0 || f[0] > frames[i - 1][0] + 1e-3);
let wristZ = [99, -99];
const { ex, sw, clr } = S.standingModule(meta, contacts, poses, S.kf(fr), { probe: (W) => { wristZ = [Math.min(wristZ[0], W.wrist_r.p[2]), Math.max(wristZ[1], W.wrist_r.p[2])]; } });
const Wa = L.fk(poses.a0, contacts), Wt = L.fk(poses[`o${N}`], contacts), set = require('./families/hips').setKin(ex);
set('Crossing', 'setup', `Right wrist from ${r1(wristZ[1])} cm (open) to ${r1(wristZ[0])} cm (crossed past the midline)`); set('Crossing', 'peak', `${2 * N + 2} crosses per loop, wrists ${r1(Math.abs(Wa.wrist_r.p[1] - Wa.wrist_l.p[1]))} cm apart vertically where they cross`);
set('Shoulder flexion', 'setup', `Arms ${TH0}° from vertical`); set('Shoulder flexion', 'peak', `${TH1}° (hands ${r1(Wt.wrist_r.p[1] - Wt.head_c1.p[1])} cm above the top neck joint)`);
S.finish(ex, ID, sw, clr, `errs ${JSON.stringify(errs).slice(0, 400)}`);
const worst = Math.max(...Object.values(errs).flatMap((e) => Object.values(e)));
if (worst > 2) { console.error(`FAIL: arm target missed by ${worst} cm`); process.exitCode = 1; }
