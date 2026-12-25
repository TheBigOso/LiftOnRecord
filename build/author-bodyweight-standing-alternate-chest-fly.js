// Bodyweight Standing Alternate Chest Fly (GymVisual #15565, page not readable; movement from the name and standard
// coaching): standing tall, feet hip width (planted leg contacts), both arms out to the sides at shoulder height, elbows
// soft, palms forward. The right arm sweeps forward in a wide arc (a fly) until the hand is in front of the chest at the
// midline, squeezes, and opens back out; then the left arm does the same while the other arm holds out to the side.
// Bilateral, alternating: each arm is solved on its own from the same right-arm solver (the left spec is z-mirrored), with
// the wrist on a shoulder-height arc, palm and finger directions set (family b7-25.js).
const L = require('./lib');
const { V, r1 } = L;
const S = require('./families/b7-25');

const ID = 'bodyweight-standing-alternate-chest-fly';
const meta = S.spec({
  id: ID, name: 'Bodyweight Standing Alternate Chest Fly', url: 'https://gymvisual.com/videos/15565-bodyweight-standing-alternate-chest-fly-male.html',
  aliases: ['Standing alternating air fly', 'Single-arm bodyweight fly', 'Alternating arm hug'], secondary: ['Shoulders'], plane: 'Transverse', laterality: 'Bilateral, alternating',
  mechanics: 'Isolation (horizontal shoulder adduction, one arm at a time)',
  muscles: { target: ['pec*'], synergist: ['ant_deltoid*'], stabilizer: ['lat_deltoid*', 'post_deltoid*', 'core'] },
  notes: { pec: 'Main target: sweeps the straight arm across the front of the body.', ant_deltoid: 'Helps bring the arm forward and holds it up.', lat_deltoid: 'Holds the arms at shoulder height.', post_deltoid: 'Controls the arm on the way back out.', core: 'Keeps the trunk from turning.' },
  breathing: ['Breathe out as each arm sweeps in, breathe in as it opens.', 'About 1 s in, 1 s out per arm'],
  rx: ['2-3', '10-15 per arm', '1-0.5-1-0', '3-5 times a week', 'Slower sweeps with a squeeze, then light dumbbells or bands'],
  phases: [
    ['setup', 'Arms out to the sides', 0, 0.6, 'natural', 0.25, 'Stand tall; both arms out at shoulder height, elbows soft, palms forward.'],
    ['right', 'Right arm sweeps in', 0.6, 1.6, 'exhale', 0.8, 'Sweep the right arm forward until the hand is in front of the chest; squeeze.'],
    ['rightOut', 'Right arm opens', 1.6, 2.6, 'inhale', 0.4, 'Open the right arm back out to the side under control.'],
    ['left', 'Left arm sweeps in', 2.6, 3.6, 'exhale', 0.8, 'Now sweep the left arm in; keep the trunk facing forward.'],
    ['leftOut', 'Left arm opens', 3.6, 4.6, 'inhale', 0.4, 'Open the left arm back out.'],
    ['reset', 'Reset', 4.6, 5.0, 'natural', 0.25, 'Reset and go again.'],
  ],
  mistakes: [['Turning the trunk', 'Keep the chest facing forward; only the arm moves.'], ['Arms dropping', 'Keep both arms at shoulder height.'], ['Locking the elbows', 'Keep them soft.'], ['Shrugging', 'Keep the shoulders down.']],
  kin: [['Horizontal adduction', 'From out to the side to the midline (clinical opinion)'], ['Arm height', 'Shoulder height throughout (clinical opinion)']],
  safety: { regressions: ['Smaller arc.'], progressions: ['Light dumbbells.', 'Band fly.'] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 1.6, label: 'Right arm sweeps in' }],
});

const { base, contacts } = S.standBase();
const W0 = L.fk(base, contacts), Sh = W0.shoulder_r.p, D2R = Math.PI / 180, RCH = L.reach(14);
const PHI_OUT = -6, PHI_IN = 90 + Math.asin((Sh[2] - 4) / RCH) / D2R;
const arm = (u) => {   // right arm spec, u 0 = out to the side, 1 = in front of the chest
  const phi = (PHI_OUT + (PHI_IN - PHI_OUT) * u) * D2R, dir = [Math.sin(phi), -0.08, Math.cos(phi)];
  return { at: V.add(Sh, V.scale(V.norm(dir), RCH)), wAt: 2, fing: dir, palm: [Math.cos(phi), 0, -Math.sin(phi)], wF: 1.5, wN: 2 };
};
const left = (u) => { const a = arm(u); return Object.assign(a, { at: S.mz(a.at), fing: S.mz(a.fing), palm: S.mz(a.palm) }); };
const sc = (u) => ({ protract: r1(-4 + 12 * u), elevate: 2 });
const keys = { out: { sc: sc(0), r: arm(0), l: 'mirror' } };
for (const [n, u] of [['r1', 0.3], ['r2', 0.6], ['r3', 0.85], ['rIn', 1], ['rHold', 0.98]]) keys[n] = { sc: sc(u), scL: sc(0), r: arm(u), l: left(0) };
for (const [n, u] of [['l1', 0.3], ['l2', 0.6], ['l3', 0.85], ['lIn', 1], ['lHold', 0.98]]) keys[n] = { sc: sc(0), scL: sc(u), r: arm(0), l: left(u) };
const { poses, errs } = S.solveKeys(base, keys, contacts);
const P = meta.timeline.phases.map((p) => p.end), D = meta.timeline.duration, at = (a, b, f) => a + (b - a) * f;
const sweep = (t0, t1, s) => [[at(t0, t1, 0.25), `${s}1`], [at(t0, t1, 0.45), `${s}2`], [at(t0, t1, 0.62), `${s}3`], [t1 - 0.25, `${s}In`], [t1, `${s}Hold`]];
const back = (t0, t1, s) => [[at(t0, t1, 0.22), `${s}3`], [at(t0, t1, 0.45), `${s}2`], [at(t0, t1, 0.7), `${s}1`], [t1, 'out']];
const frames = [[0, 'out'], [P[0], 'out'], ...sweep(P[0], P[1], 'r'), ...back(P[1], P[2], 'r'), ...sweep(P[2], P[3], 'l'), ...back(P[3], P[4], 'l'), [D, 'out']];
const { ex, sw, clr } = S.standingModule(meta, contacts, poses, S.kf(frames));
const Wo = L.fk(poses.out, contacts), Wi = L.fk(poses.rIn, contacts), set = require('./families/hips').setKin(ex);
set('Horizontal adduction', 'setup', `Hands ${r1(Wo.wrist_r.p[2] - Wo.wrist_l.p[2])} cm apart, out to the sides`); set('Horizontal adduction', 'peak', `Working hand ${r1(Wi.wrist_r.p[2])} cm from the midline, ${r1(Wi.wrist_r.p[0] - Wi.shoulder_r.p[0])} cm in front of the shoulder`);
set('Arm height', 'setup', `Wrists ${r1(Wo.wrist_r.p[1] - Wo.shoulder_r.p[1])} cm from shoulder height`); set('Arm height', 'peak', `${r1(Wi.wrist_r.p[1] - Wi.shoulder_r.p[1])} cm`);
S.finish(ex, ID, sw, clr, `errs ${JSON.stringify(errs)}`);
