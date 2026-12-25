// Dumbbell Single Arm Alternate Decline Bench Press:
// lying on a decline bench (about 25 degrees, head low, feet
// hooked under the roller) with a dumbbell in each hand pressed up over the lower chest, palms toward the feet. One arm at a
// time: the right dumbbell lowers to the side of the lower chest (elbow about 50 degrees from the body, forearm vertical) and
// presses back up while the left arm holds straight; then the left. Bilateral (both sides authored). Built on the g3-benches
// decline set-up (gear-pack decline_bench, feet under the roller) and its two-arm solve (declineArms) for the press path;
// the alternating loop combines one arm's press keys with the other arm held at the top.
const L = require('./lib');
const { V, R, r1, clone } = L;
const G = require('./families/b8-42');
const GB = require('./families/g3-benches');
const H = require('./families/hips');

const A = { setup: 0.6, lower: 1.6, bottom: 0.3, press: 1.2 };
const rows = [['setup', 'Both dumbbells up over the lower chest', A.setup]];
let t = A.setup;
for (const [s, side] of [['R', 'Right'], ['L', 'Left']]) rows.push([`lower${s}`, `${side} dumbbell lowers`, r1((t += A.lower)), 'inhale'], [`bottom${s}`, `${side} dumbbell beside the lower chest`, r1((t += A.bottom)), 'hold'], [`press${s}`, `${side} dumbbell presses up`, r1((t += A.press)), 'exhale']);
rows.push(['reset', 'Both arms straight', r1(t + 0.6)]);
const tl = G.timeline(rows, { cueOf: (i) => `c${[1, 2, 3, 4, 5, 5, 5, 6][i]}` });
const TT = [0, ...tl.phases.map((p) => p.end)];
const on = (lo, bo, pr) => [lo, bo, pr], hold = (v) => [v, v, v];
const act = (base, r, l, end) => [base, base, ...r, ...l, end ?? base];
const meta = G.mkMeta('dumbbell-decline-fly', {
  id: 'dumbbell-single-arm-alternate-decline-bench-press', name: 'Dumbbell Single Arm Alternate Decline Bench Press', url: '',
  aliases: ['Alternating decline dumbbell press', 'Decline dumbbell press, one arm at a time', 'Alternate decline dumbbell bench press'],
  exercise: { equipment: ['Decline bench', 'Dumbbells'], mechanics: 'Compound (press)', laterality: 'Alternating', authoredSide: 'bilateral', difficulty: 'Intermediate',
    muscles: { target: ['pec_r', 'pec_l'], synergist: ['triceps_r', 'triceps_l', 'ant_deltoid_r', 'ant_deltoid_l'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'serratus_r', 'serratus_l', 'biceps_r', 'biceps_l', 'forearm_flexors_r', 'forearm_flexors_l'], lengthened: ['pec_r', 'pec_l'] } },
  timeline: tl,
  cues: [
    { phase: 'setup', text: 'Lie on the decline bench with the feet hooked under the roller; press both dumbbells up over the lower chest, palms toward the feet, shoulder blades drawn back.' },
    { phase: 'lowerR', text: 'Breathe in and lower the right dumbbell to the side of the lower chest, elbow about 45-60 degrees from the body, forearm vertical; the left arm stays straight.' },
    { phase: 'bottomR', text: 'Brief pause at the bottom without bouncing; keep the hips and shoulders square on the bench.' },
    { phase: 'pressR', text: 'Breathe out and press it back up over the lower chest.' },
    { phase: 'lowerL', text: 'Now the left arm: lower, pause and press while the right arm holds straight.' },
    { phase: 'reset', text: 'Both arms straight over the lower chest; repeat, alternating sides.' },
  ],
  mistakes: [
    ['Trunk twisting toward the working arm', 'Brace and keep both shoulder blades on the bench; use lighter dumbbells.'],
    ['Holding arm drifting down', 'Keep the resting arm straight over the chest while the other works.'],
    ['Elbows flaring to 90 degrees', 'Keep the elbow about 45-60 degrees from the body.'],
    ['Feet slipping out of the roller', 'Hook the feet firmly before you lie back.'],
    ['Bouncing the dumbbell at the bottom', 'Pause briefly beside the chest, then press.'],
  ],
  safety: { cautions: ['Get into and out of the decline with control: sit up with the dumbbells held on the chest, or have a partner hand them over and take them back.', 'The head-down position raises head pressure: avoid with uncontrolled high blood pressure or eye conditions such as glaucoma (clinical opinion).', 'Shoulder pain: shorten the range at the bottom (clinical opinion).', 'Stop if sharp pain, dizziness, numbness or tingling occurs.'], regressions: ['Flat dumbbell bench press, alternating.', 'Decline push-up.'], progressions: ['Both arms together, heavier dumbbells.', 'Slower lowering (3 s).', 'Single-arm decline press (one dumbbell only).'] },
  activation: G.actCurves(TT, {
    pec_r: act(0.3, on(0.55, 0.65, 0.95), hold(0.3)), pec_l: act(0.3, hold(0.3), on(0.55, 0.65, 0.95)),
    triceps_r: act(0.25, on(0.35, 0.35, 0.8), hold(0.25)), triceps_l: act(0.25, hold(0.25), on(0.35, 0.35, 0.8)),
    ant_deltoid_r: act(0.2, on(0.4, 0.45, 0.7), hold(0.2)), ant_deltoid_l: act(0.2, hold(0.2), on(0.4, 0.45, 0.7)),
    serratus_r: act(0.2, on(0.25, 0.25, 0.45), hold(0.2)), serratus_l: act(0.2, hold(0.2), on(0.25, 0.25, 0.45)),
    biceps_r: act(0.1, on(0.2, 0.2, 0.15), hold(0.1)), biceps_l: act(0.1, hold(0.1), on(0.2, 0.2, 0.15)),
    forearm_flexors_r: act(0.3, on(0.35, 0.35, 0.4), hold(0.3)), forearm_flexors_l: act(0.3, hold(0.3), on(0.35, 0.35, 0.4)),
    core: act(0.3, on(0.4, 0.45, 0.5), on(0.4, 0.45, 0.5)), obliques_r: act(0.2, on(0.25, 0.3, 0.35), on(0.35, 0.4, 0.45)), obliques_l: act(0.2, on(0.35, 0.4, 0.45), on(0.25, 0.3, 0.35)),
  }),
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: TT[3], to: TT[4], label: 'Right dumbbell presses up over the lower chest' }, { id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [80, 110], label: 'Elbow about 90 at the bottom' }],
  kinematics: [
    { measure: 'Decline', setup: '', peak: '', norm: 'About 15-30 degrees head down (common coaching)', sources: [] },
    { measure: 'Elbow flexion', setup: '', peak: '', norm: 'About 90 degrees or a little more at the bottom (common coaching)', sources: [] },
    { measure: 'Elbow flare', setup: '', peak: '', norm: 'About 45-60 degrees from the trunk (common coaching)', sources: [] },
    { measure: 'Tempo', setup: '', peak: '', norm: 'Controlled, about 1.5 s down and 1 s up (clinical opinion)', sources: [] },
  ],
});
// press keys, k0 = top ... k5 = bottom: the elbow swings from straight up to 50 degrees of flare and 15 below the shoulder
// line (slerp), the forearm kept vertical, palms toward the feet (handle across the body, thumbs to the midline)
const FS = [0, 0.2, 0.4, 0.6, 0.8, 1], names = FS.map((f, i) => `k${i}`), FLARE = 50, DIP = 15, TOPFLEX = 10;
const keys = (c) => {
  const out = {}, feet = V.scale(c.head, -1), up = [0, 1, 0];
  const fl = FLARE * R.DEG, dp = DIP * R.DEG, d0 = V.norm(V.add(V.add(V.scale(c.Z, Math.cos(fl) * Math.cos(dp)), V.scale(feet, Math.sin(fl) * Math.cos(dp))), V.scale(c.n, -Math.sin(dp))));
  const rf = c.gripReach(0) - L.UA, top = c.gripReach(TOPFLEX);
  const slerp = (a, b, f) => { const w = Math.acos(Math.max(-1, Math.min(1, V.dot(a, b)))); if (w < 1e-4) return a; return V.norm(V.add(V.scale(a, Math.sin((1 - f) * w) / Math.sin(w)), V.scale(b, Math.sin(f * w) / Math.sin(w)))); };
  const topDir = V.norm(V.add(up, V.scale(feet, 0.12)));
  FS.forEach((f, i) => {
    let g, E;
    if (f === 0) g = V.add(c.S, V.scale(topDir, top));
    else { const d = slerp(topDir, d0, f); E = V.add(c.S, V.scale(d, L.UA)); g = V.add(E, V.scale(up, rf)); }
    out[names[i]] = { g, thumb: [0, 0, -1], palm: V.norm(V.add(feet, V.scale(up, 0.6 * f))), elbow: E, wElbow: E ? 1.5 : 0.5 };
  });
  return out;
};
const symKf = [[names[0], 0], ...names.map((n, i) => [n, 0.6 + 0.4 * i]), ...names.slice(0, -1).reverse().map((n, i) => [n, 3.0 + 0.4 * (i + 1)]), [names[0], 5.6]];
const sym = G.capture(() => GB.declineArms(Object.assign(clone(meta), { timeline: { duration: 5.6, fps: 60, loop: true, interpolation: 'monotoneCubic', phases: [{ id: 'setup', label: 'x', start: 0, end: 5.6, breath: 'natural', cue: 'c1' }] } }), { item: 'dumbbells', keys, kf: symKf }));
if (process.exitCode) console.error('  (symmetric press check above)');
// alternating loop: one arm from the press keys, the other held at the top (k0)
const ex = clone(sym);
const P = sym.poses, top = P.k0, N = names.length - 1;
const withArms = (rk, lk) => { const q = clone(top); for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) { if (P[rk].ch[`${j}_r`]) q.ch[`${j}_r`] = clone(P[rk].ch[`${j}_r`]); if (P[lk].ch[`${j}_l`]) q.ch[`${j}_l`] = clone(P[lk].ch[`${j}_l`]); } return q; };
const poses = { both: withArms('k0', 'k0') }, keyframes = [{ t: 0, pose: 'both' }];
const ph = Object.fromEntries(tl.phases.map((p) => [p.id, p]));
for (const s of ['R', 'L']) {
  const lo = ph[`lower${s}`], bo = ph[`bottom${s}`], pr = ph[`press${s}`];
  for (let i = 1; i <= N; i++) { const nm = `${s}${i}`; poses[nm] = s === 'R' ? withArms(`k${i}`, 'k0') : withArms('k0', `k${i}`); }
  keyframes.push({ t: lo.start, pose: 'both' });
  for (let i = 1; i <= N; i++) keyframes.push({ t: +(lo.start + (lo.end - lo.start) * (i / N)).toFixed(3), pose: `${s}${i}` });
  keyframes.push({ t: bo.end, pose: `${s}${N}` });
  for (let i = N - 1; i >= 1; i--) keyframes.push({ t: +(pr.start + (pr.end - pr.start) * ((N - i) / N)).toFixed(3), pose: `${s}${i}` });
  keyframes.push({ t: pr.end, pose: 'both' });
}
keyframes.push({ t: tl.duration, pose: 'both' });
ex.poses = poses; ex.keyframes = keyframes;
G.rebase(ex, meta);
const W = (k) => L.fk(poses[k], ex.contacts), Wt = W('both'), Wb = W(`R${N}`);
const el = (Wx) => 180 - V.angle(V.sub(Wx.shoulder_r.p, Wx.elbow_r.p), V.sub(Wx.wrist_r.p, Wx.elbow_r.p));
const set = H.setKin(ex);
set('Decline', 'setup', '25° decline, head low, feet hooked under the roller'); set('Decline', 'peak', 'Body still on the board');
set('Elbow flexion', 'setup', `${G.deg(el(Wt))} (arms straight over the lower chest)`); set('Elbow flexion', 'peak', `${G.deg(el(Wb))} at the bottom, the other arm straight`);
set('Elbow flare', 'setup', 'Arms vertical'); set('Elbow flare', 'peak', `≈${FLARE}° from the trunk, upper arm ≈${DIP}° below the shoulder line`);
set('Tempo', 'setup', `Arms up ${A.setup} s`); set('Tempo', 'peak', `Per arm: ${A.lower} s down, ${A.bottom} s pause, ${A.press} s up`);
G.measureRange(ex, meta, { name: 'trunkFlexion', pad: 3 });
const rep = G.check(ex, { planted: ['leg_r', 'leg_l'] });
G.finish(ex, rep, 'Dumbbell Single Arm Alternate Decline Bench Press');
