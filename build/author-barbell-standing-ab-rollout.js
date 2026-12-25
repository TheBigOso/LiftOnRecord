// Barbell Standing Ab Rollout:
// an advanced rollout from the feet. Standing with the feet hip width and planted,
// knees soft, the hips folded so both hands hold a loaded barbell resting on its plates (45 cm) on the floor ahead of the
// feet (overhand grip about shoulder width, arms straight). Brace and roll the bar forward: the hips travel forward and
// down about the planted ankles, the knees straighten and the trunk lowers toward one line from the feet to the shoulders
// while the straight arms reach overhead in front; stop before the low back sags, then pull the bar back toward the feet
// with straight arms until the hips are folded again. The plates stay on the floor the whole loop (bar centre held at the
// plate radius), the feet stay planted (the hips move on the leg-length sphere about the ankles; leg IK targets constant).
// Arms solved onto the bar each key (b5-bbhinge barArms), as author-barbell-rollout.js from the knees. Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const BK = require('./families/b3-back');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');
const X = require('./families/b5-bbhinge');
const B = require('./families/b8-11');
const ENV = (k, d) => +(process.env[k] ?? d);
const meta = B.meta('barbell-rollout', {
  id: 'barbell-standing-ab-rollout', name: 'Barbell Standing Ab Rollout',
  aliases: ['Standing barbell rollout', 'Barbell rollout from the feet', 'Standing barbell ab wheel rollout'],
  exercise: { difficulty: 'Advanced', equipment: ['Barbell (loaded, round plates)'] },
  cues: ['Stand with the feet hip width, knees soft, fold at the hips and hold the bar on its plates ahead of the feet, overhand grip about shoulder width, arms straight. Brace.',
    'Roll the bar forward on its plates: the hips travel forward and down with the shoulders, knees straightening, arms reaching overhead.',
    'Stop just before the low back starts to sag; ribs down, glutes tight.',
    'Pull the bar back toward the feet with straight arms, abs braced, until the hips are folded high again.',
    'Breathe, re-brace, and go again.'],
  mistakes: [['Low back sagging at the far point', 'Shorten the range: stop while you can keep the ribs down.'], ['Bending the arms', 'Keep the elbows straight; pull with the abs and lats.'], ['Hips shooting up first on the way back', 'Pull the bar back with the hips and shoulders moving together.'], ['Going too far too soon', 'Build the range gradually; a wall in front can stop the bar.']],
  safety: { cautions: ['Very demanding on the abdominal wall and the low back: master the kneeling rollout first (clinical opinion).', 'Stop if the low back hurts or arches.'], modify: ['Roll toward a wall to limit the range.'], regressions: ['Barbell rollout from the knees.', 'Ab wheel rollout from the knees.'], progressions: ['Longer range.', 'Pause at the far point.'] },
});
const GW = 50, PLATE_D = 45, CY = PLATE_D / 2 + 0.2;
const P = require('./families/b4-power');
const F = P.makeFamily({ toe: 6, half: 10 });
const contacts = F.contacts;
const BALL = F.BALL_X - F.rollTarget('r', 1, F.BALL_X, 10)[0]; // ball point placing the ankle at x = 0 at pitch 1
const tgt = { r: F.st.pose.ik.leg_r.target.slice(), l: F.st.pose.ik.leg_l.target.slice() };
const TH = V.len(L.rig.byId.knee_r.offset), SH = V.len(L.rig.byId.ankle_r.offset);
const legD = (knee) => Math.sqrt(TH * TH + SH * SH + 2 * TH * SH * Math.cos(knee * Math.PI / 180));
// body: leg line th (deg forward of vertical, ankle to hip; sets the root x), trunk lean (deg from vertical), knee bend;
// past about 20 degrees of leg lean the heels rise and the feet roll about the balls (lunge.js roll feet, FK keys)
function body(th, lean, knee, g) {
  const SP = { l5: 2, t12: 1, t6: 1 }, fp = r1(Math.max(1, Math.min(ENV('FPMAX', 40), (th - ENV('FP0', 18)) * ENV('FPK', 0.9))));
  // feet always drawn rolling about the ball (pitch 1 = heels down): one consistent ball point, no flat-to-roll jump
  const feet = { r: { c: 'roll', pitch: fp, ballX: BALL }, l: { c: 'roll', pitch: fp, ballX: BALL } };
  const hipX = legD(knee) * Math.sin(th * Math.PI / 180);
  const spec0 = { root: [0, 88, 0], pitch: r1(-(lean - (SP.l5 + SP.t12 + SP.t6))), spine: SP, feet };
  const h0 = L.fk(F.build(spec0), contacts).hip_r.p, off = V.sub(h0, spec0.root);
  spec0.root[0] = r1(hipX - off[0]); spec0.root[1] = r1(8 + legD(knee) * Math.cos(th * Math.PI / 180) - off[1] + 6);
  const s2 = P.rootFor(F, spec0, knee);
  const p = F.pose(s2);
  p.ch.neck_c7 = { rot: 0, flex: r1(-6 - 8 * g) }; p.ch.head_c1 = { rot: 0, flex: r1(-6 - 10 * g) };
  p.ch.sc_r = { protract: r1(10 - 2 * g), elevate: r1(4 + 16 * g) }; p.ch.sc_l = clone(p.ch.sc_r);
  return BK.wrapPose(p);
}
const Rg = (p) => BB.reachG(p, 6) - 0.3;
function barFor(p) {
  const W = L.fk(p, contacts), S = W.shoulder_r.p, dy = S[1] - CY, dz = GW / 2 - S[2], r = Rg(p);
  return [S[0] + Math.sqrt(Math.max(0, r * r - dy * dy - dz * dz)), CY, 0];
}
const TH0 = ENV('T0', 2), TH1 = ENV('TE', 62), LE0 = ENV('L0', 118), LE1 = ENV('LE', 72), K0 = ENV('K0', 28), K1 = ENV('K1', 6);
const state = {};
function at(f) {
  const g = f * f * (3 - 2 * f) * 0.3 + f * 0.7;
  const p = body(TH0 + (TH1 - TH0) * g, LE0 + (LE1 - LE0) * g, K0 + (K1 - K0) * g, g), c = barFor(p);
  const q = X.barArms(p, c, GW, { palm: [0, -1, 0], thumb: [0, 0, -1], dirW: 0.6, wristW: 0.2, guesses: [[20, 40, 0, 5, 90], [0, 30, 0, 5, 0], [40, 60, -20, 5, 150], [60, 100, 0, 5, 90]], extra: [(W, qq) => [(qq.ch.elbow_r.flex - 5) * 0.3]] }, state);
  if (f === 0) state.keep = true;
  return BK.wrapPose(q);
}
const FS = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1], N = FS.length - 1, poses = {};
FS.forEach((f, i) => { poses[`o${i}`] = at(f); });
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]])), D = meta.timeline.duration;
const keyframes = [{ t: 0, pose: 'o0' }, ...X.eased('o', FS, ph.out[0], ph.out[1]), ...X.eased('o', FS, ph.back[0], ph.back[1], true), { t: D, pose: 'o0' }];
const ex = B.T.finishRef(B.T.modOf(meta, contacts, poses, keyframes, [BB.barbellProp({ plateD: PLATE_D })]));
ex.checks.stillJoints = [];
const sw = BB.sweep(ex, { fixed: [], probe: (W, pz, t, o) => { const my = EQ.barMinY(W, { grip: BB.GRIP, plateD: PLATE_D }); o.plateTop = Math.max(o.plateTop ?? -1e9, my); } });
const W0 = L.fk(poses.o0, contacts), We = L.fk(poses[`o${N}`], contacts), bE = EQ.barAt(We, BB.GRIP), b0 = EQ.barAt(W0, BB.GRIP);
const humElev = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
const set = B.T.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Trunk inclination', 'setup', `${d(BK.trunkLean(W0))} from vertical (hips folded, knees ≈${Math.round(H.kneeOf(W0, 'r'))}°)`); set('Trunk inclination', 'peak', `${d(BK.trunkLean(We))} from vertical at the far point, legs ${TH1}° forward of vertical`);
set('Hip flexion', 'setup', `${d(poses.o0.ch.hip_r.flex)} (joint channel)`); set('Hip flexion', 'peak', `${d(poses[`o${N}`].ch.hip_r.flex)} at the far point`);
set('Shoulder flexion', 'setup', `Upper arm ${d(humElev(W0))} from the trunk line`); set('Shoulder flexion', 'peak', `${d(humElev(We))} from the trunk line, elbows ${d(BK.elbowOf(We, 'r'))}`);
set('Bar path', 'setup', `Overhand ${GW} cm grip; bar ${r1(b0.c[0] - tgt.r[0])} cm in front of the ankles`); set('Bar path', 'peak', `Rolls ${r1(bE.c[0] - b0.c[0])} cm forward, plates on the floor the whole loop`);
set('Tempo', 'setup', `Set ${ph.setup[1]} s`); set('Tempo', 'peak', `${r1(ph.out[1] - ph.out[0])} s out, ${r1(ph.hold[1] - ph.hold[0])} s hold, ${r1(ph.back[1] - ph.back[0])} s back`);
const tf = Math.max(BK.trunkLean(W0), BK.trunkLean(We)); ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(tf - 8), max: Math.ceil(tf + 5) };
console.log(`  hip ${poses.o0.ch.hip_r.flex} -> ${poses[`o${N}`].ch.hip_r.flex}; bar x ${r1(b0.c[0])} -> ${r1(bE.c[0])}; err ${state.err}; sweep ${JSON.stringify(sw)}`);
// the balls of the feet stay put and on the floor: lowest foot point over the loop (FK legs)
let ballDrift = 0, footUp = 0; { const tl = L.R.buildTimeline(ex); let b0 = null; for (let i = 0; i <= 300; i++) { const W = L.R.evalPose(L.rig, tl.pose(D * i / 300), contacts); for (const s of ['r', 'l']) { const lp = H.lowPoint(W, `foot_${s}`); footUp = Math.max(footUp, lp[1]); } const lp = H.lowPoint(W, 'foot_r'); if (W.ankle_r.p[1] > 9) { if (!b0) b0 = lp; ballDrift = Math.max(ballDrift, Math.abs(lp[0] - b0[0])); } } }
const extra = [(sw.widthRange > 1.0 || state.err > 0.5) && 'hands off the bar', (sw.barFloor < -0.05 || sw.plateTop > 0.6) && 'plates leave the floor', sw.barBody < 0 && `bar into the body ${JSON.stringify(sw.barBodyAt)}`, ballDrift > 0.6 && `balls of the feet move ${r1(ballDrift)}`, footUp > 0.6 && `feet leave the floor ${r1(footUp)}`];
B.done(ex, 'Barbell Standing Ab Rollout', { planted: ['leg_r', 'leg_l'], extra });
if (process.env.DBG) for (const k in poses) { const W = L.fk(poses[k], contacts); console.log(k, 'toe', W.toe_r.p.map(r1), 'ankle', W.ankle_r.p.map(r1), 'low', H.lowPoint(W, 'foot_r').map(r1), 'knee', r1(H.kneeOf(W, 'r'))); }
