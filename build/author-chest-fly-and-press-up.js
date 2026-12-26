// Chest Fly and Press-up:
// standing tall, feet hip width (planted leg contacts), arms out to the sides at
// shoulder height, palms forward. Fly: both straight arms sweep forward until the palms press together in front of the
// chest. Press up: keeping the palms pressed together, the straight arms rise overhead, then come back down to the front,
// and the arms open out to the sides again. "Press-up" is read here as pressing the joined hands up overhead (not a floor
// push-up); the reading is flagged as uncertain. Bilateral and symmetric: right arm solved, left copied (family b7-25.js).
const L = require('./lib');
const { V, r1 } = L;
const S = require('./families/b7-25');

const ID = 'chest-fly-and-press-up';
const meta = S.spec({
  id: ID, name: 'Chest Fly and Press-up', url: '',
  aliases: ['Standing fly to overhead palm press', 'Air fly and press up', 'Bodyweight fly and raise'], secondary: ['Shoulders'], plane: 'Multiplanar',
  mechanics: 'Compound (horizontal shoulder adduction, then shoulder flexion with a palm squeeze)',
  muscles: { target: ['pec*'], synergist: ['ant_deltoid*'], stabilizer: ['lat_deltoid*', 'serratus*', 'core'] },
  notes: { pec: 'Main target: sweeps the arms together and keeps the palms squeezed.', ant_deltoid: 'Raises the joined arms overhead.', lat_deltoid: 'Holds the arms up out to the sides.', serratus: 'Rotates the shoulder blades upward as the arms go overhead.', core: 'Keeps the ribs down when the arms are overhead.' },
  breathing: ['Breathe out as the arms sweep in and press up, breathe in as they come down and open.', 'About 1 s per movement'],
  rx: ['2-3', '8-12', '1-1-1-1', '3-5 times a week', 'Slower, with a harder palm squeeze; then light dumbbells for the fly'],
  phases: [
    ['setup', 'Arms out to the sides', 0, 0.6, 'natural', 0.25, 'Stand tall; arms out at shoulder height, elbows soft, palms forward.'],
    ['fly', 'Fly', 0.6, 1.6, 'exhale', 0.8, 'Sweep the arms forward until the palms press together in front of the chest.'],
    ['press', 'Press up', 1.6, 2.7, 'exhale', 0.75, 'Keep squeezing and raise the joined hands overhead.'],
    ['lower', 'Lower to the front', 2.7, 3.7, 'inhale', 0.55, 'Bring the joined hands back down to chest height.'],
    ['open', 'Open', 3.7, 4.7, 'inhale', 0.35, 'Open the arms out to the sides.'],
    ['reset', 'Reset', 4.7, 5.1, 'natural', 0.25, 'Reset and go again.'],
  ],
  mistakes: [['Arching the back overhead', 'Keep the ribs down; raise only as far as you can with a flat back.'], ['Letting the palms separate', 'Squeeze the palms together the whole way up and down.'], ['Shrugging', 'Keep the shoulders down.'], ['Bending the elbows a lot', 'Keep the arms long with soft elbows.']],
  kin: [['Horizontal adduction', 'Arms from out to the sides to together in front (clinical opinion)'], ['Shoulder flexion', 'Joined hands from chest height to overhead (clinical opinion)']],
  safety: { cautions: ['Shoulder pain overhead: stop the press at eye level.'], regressions: ['Fly only.'], progressions: ['Slower tempo.', 'Light dumbbells for the fly.'] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 1.6, to: 2.7, label: 'Joined hands press up' }],
});

const { base, contacts } = S.standBase();
const W0 = L.fk(base, contacts), Sh = W0.shoulder_r.p, D2R = Math.PI / 180, RCH = L.reach(14);
const PHI_OUT = -6, PHI_IN = 90 + Math.asin((Sh[2] - 3) / RCH) / D2R, RS = Math.sqrt(RCH * RCH - (Sh[2] - 3) ** 2);
const fly = (u) => {
  const phi = (PHI_OUT + (PHI_IN - PHI_OUT) * u) * D2R, dir = [Math.sin(phi), -0.08 * (1 - u), Math.cos(phi)];
  return { sc: { protract: r1(-4 + 8 * u), elevate: 2 }, r: { at: V.add(Sh, V.scale(V.norm(dir), RCH + 2 * u)), wAt: 2, fing: dir, palm: [Math.cos(phi), 0, -Math.sin(phi)], wF: 1.5, wN: 2, touch: u > 0.97 ? 0.7 : null, axialKeep: 0.02 }, l: 'mirror' };
};
const press = (u) => {   // u 0 = joined hands in front at chest height, 1 = overhead (about 150 degrees of shoulder flexion)
  const th = u * 95 * D2R, d = [Math.cos(th), Math.sin(th), 0];
  return { sc: { protract: r1(4 - 4 * u), elevate: r1(2 + 14 * u) }, r: { at: [Sh[0] + 4 + RS * d[0], Sh[1] + 3 * u + RS * d[1], 3], wAt: 2, fing: d, palm: [0, 0, -1], touch: 0.7, wF: 1.5, seedOnly: u > 0, iters: 800, axialKeep: 0.02, extra: (W, q) => [(q.ch.elbow_r.flex - 15) * 0.05] }, l: 'mirror' };
};
const keys = { out: fly(0), f1: fly(0.3), f2: fly(0.6), f3: fly(0.85), front: fly(1), p1: press(0.25), p2: press(0.5), p3: press(0.75), up: press(1) };
const { poses, errs } = S.solveKeys(base, keys, contacts);
S.unwrap(poses, Object.keys(keys));
const P = meta.timeline.phases.map((p) => p.end), D = meta.timeline.duration, at = (a, b, f) => a + (b - a) * f;
const frames = [[0, 'out'], [P[0], 'out'], [at(P[0], P[1], 0.3), 'f1'], [at(P[0], P[1], 0.55), 'f2'], [at(P[0], P[1], 0.78), 'f3'], [P[1], 'front'],
  [at(P[1], P[2], 0.28), 'p1'], [at(P[1], P[2], 0.52), 'p2'], [at(P[1], P[2], 0.76), 'p3'], [P[2], 'up'],
  [at(P[2], P[3], 0.24), 'p3'], [at(P[2], P[3], 0.48), 'p2'], [at(P[2], P[3], 0.72), 'p1'], [P[3], 'front'],
  [at(P[3], P[4], 0.22), 'f3'], [at(P[3], P[4], 0.45), 'f2'], [at(P[3], P[4], 0.7), 'f1'], [P[4], 'out'], [D, 'out']];
let gap = [99, -99];
const { ex, sw, clr } = S.standingModule(meta, contacts, poses, S.kf(frames), { probe: (W, pz, t) => { if (t > P[1] && t < P[3]) { const g = S.handGap(W); gap = [Math.min(gap[0], g), Math.max(gap[1], g)]; } } });
const Wo = L.fk(poses.out, contacts), Wf = L.fk(poses.front, contacts), Wu = L.fk(poses.up, contacts), set = require('./families/hips').setKin(ex);
set('Horizontal adduction', 'setup', `Hands ${r1(Wo.wrist_r.p[2] - Wo.wrist_l.p[2])} cm apart out to the sides`); set('Horizontal adduction', 'peak', `Palms together in front (hand gap ${gap[0].toFixed(1)} to ${gap[1].toFixed(1)} cm while joined)`);
set('Shoulder flexion', 'setup', `Joined hands ${r1(Wf.wrist_r.p[1] - Wf.shoulder_r.p[1])} cm from shoulder height`); set('Shoulder flexion', 'peak', `${r1(Wu.wrist_r.p[1] - Wu.shoulder_r.p[1])} cm above the shoulders`);
S.finish(ex, ID, sw, clr, `errs ${JSON.stringify(errs)} gap ${gap.map((v) => v.toFixed(2))}`);
if (gap[0] < -0.8) { console.error('FAIL: hands pass through each other'); process.exitCode = 1; }
