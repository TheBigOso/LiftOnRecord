// Kettlebell Sumo High Pull:
// wide stance, toes turned out, one kettlebell held by the handle in both hands
// (overhand, palms toward the body, hands side by side; attach wrist_r with wrist_l). From a sumo squat with the bell just
// off the floor between the feet (flat back, knees out over the toes), stand up explosively, shrug and pull the bell up
// the body to the upper chest with the elbows high and out above the hands, then lower it along the same path back to
// just above the floor. Both feet flat and planted. Bilateral. Copied from author-dumbbell-sumo-deadlift-high-pull.js
// (b4-power chain): the hands are kept at a fixed width with the palms toward the body and the thumbs in (handle across),
// so both grip points stay on the kettlebell handle; the floor depth is found for the hanging bell (build/families/b8-11.js).
const L = require('./lib');
const { V, r1 } = L;
const P = require('./families/b4-power');
const B = require('./families/b8-11');
const EQ = B.EQ;
const meta = B.meta('dumbbell-sumo-deadlift-high-pull', {
  id: 'kettlebell-sumo-high-pull', name: 'Kettlebell Sumo High Pull',
  aliases: ['Kettlebell sumo deadlift high pull', 'KB SDHP', 'Kettlebell high pull (sumo stance)'],
  exercise: { equipment: ['Kettlebell'], bodyPart: 'Back (upper back and trapezius) and hips' }, swap: B.DB2KB,
  cues: ['Wide stance, toes out, one kettlebell held by the handle in both hands, hips down, chest up, arms long.', 'Drive the floor away, knees out, stand up fast.', 'Shrug and pull the bell up the body, elbows high and out above the hands.', 'Hands at the upper chest, elbows high; do not lean back.', 'Straighten the arms, then sit back down into the sumo squat with a flat back.', 'Bell just above the floor, brace, repeat.'],
});
const F = P.makeFamily({ toe: 28, half: 27 });
for (const c of F.contacts) c.pole = [1, 0, (c.id.endsWith('_r') ? 1 : -1) * 0.75];
const ZW = 4.5;
const flat = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const sc = (e, p) => ({ protract: p, elevate: e });
const PALM = [-1, 0, 0], TH = [0, 0, -1];
const hang = (fwd, flex = 5) => {
  const dir = (W) => { const S = W.shoulder_r.p, len = L.reach(flex), dz = ZW - S[2]; return [fwd, -Math.sqrt(len * len - dz * dz - fwd * fwd), dz]; };
  return { w: (W) => V.add(W.shoulder_r.p, dir(W)), elbow: (W) => V.add(W.shoulder_r.p, V.scale(V.norm(dir(W)), L.UA)), thumb: TH, palm: PALM, elbowW: 0.6, dirW: 3 };
};
const A = { bottom: hang(4), mid: hang(5), ext: hang(+(process.env.EXT ?? 22)),
  top: { w: (W) => [W.shoulder_r.p[0] + +(process.env.TX ?? 27), W.shoulder_r.p[1] - 15, ZW], elbow: (W) => V.add(W.shoulder_r.p, [16, -5, 14]), thumb: TH, palm: PALM, elbowW: 1, dirW: 3 } };
const KF = +(process.env.KF ?? 100), KBF = +(process.env.KBF ?? 3);
const botCfg = (pitch) => ({ feet: flat, knee: KF, pitch, shX: 6, spine: { l5: -3, t12: 0, t6: 1 }, sc: sc(-5, 6), neck: [-10, -8] });
let pa = 0, pb = -75;
for (let i = 0; i < 20; i++) { const pm = (pa + pb) / 2, q = P.mirror(P.handArm(P.body(F, botCfg(pm)), A.bottom, {})), W = L.fk(q, F.contacts); if (EQ.kettlebellMinY(W, 'r', { two: true }) > KBF && L.shapeMinY(W).y > -0.3) pa = pm; else pb = pm; }
const Bd = { bottom: botCfg(r1((pa + pb) / 2)),
  mid: { feet: flat, knee: 40, pitch: -22, shX: 5, spine: { l5: -2, t12: 0, t6: 1 }, sc: sc(-3, 5), neck: [-6, -5] },
  ext: { feet: flat, knee: 4, pitch: 3, sc: sc(6, 0) },
  top: { feet: flat, knee: 5, pitch: 2, sc: sc(16, 2) } };
const K = (name, t, n) => ({ name, t, cfg: Bd[name], arm: A[name], n });
const keys = [K('bottom', 0), { same: 'bottom', t: 0.35 }, K('mid', 0.8, 2), K('ext', 1.02, 2), K('top', 1.22, 6), { same: 'top', t: 1.42 },
  { ref: 'ext', t: 1.85, n: 8 }, { ref: 'mid', t: 2.45, n: 2 }, { ref: 'bottom', t: 3.05, n: 1 }, { same: 'bottom', t: 3.6 }];
const { poses, keyframes, err } = P.chain(F, keys);
// grip points held at a fixed width on the handle (right hand moved onto z = GZ, left mirrored)
const GZ = +(process.env.GZ ?? 4);
const ex = B.T.finishRef(B.T.modOf(meta, F.contacts, poses, keyframes, [B.D.kb2('kettlebell')]));
// resampled every 0.06 s (0.2 s through the still bottom), each sample's grip moved onto the fixed width
{ const ts = []; for (let t = 0; t < 3.6 - 1e-6;) { ts.push(+t.toFixed(3)); t += (t < 0.3 || t > 3.1) ? 0.15 : (t > 0.85 && t < 1.3) ? 0.025 : 0.05; } ts.push(3.6); B.resample(ex, ts, (p) => B.fixGrip(p, GZ, { contacts: F.contacts })); }
const W = (n) => L.fk(poses[n], F.contacts), set = B.T.setKin(ex);
const Wb = W('bottom'), Wt = W('top');
set('Stance', 'setup', `Ankles ${2 * F.half} cm apart, toes out 28°`); set('Stance', 'peak', 'Unchanged; knees track over the toes');
set('Bottom position', 'setup', `Knees ≈${Math.round(P.kneeOf(Wb, 'r'))}°, trunk ≈${Math.round(P.trunkLean(Wb))}° forward, bell ${r1(EQ.kettlebellMinY(Wb, 'r', { two: true }))} cm off the floor`);
set('Bottom position', 'peak', `Hip flexion ≈${Math.round(poses.bottom.ch.hip_r.flex)}° (joint channel)`);
set('High pull', 'setup', 'Arms long until the hips and knees extend'); set('High pull', 'peak', `Elbows ${r1(Wt.elbow_r.p[1] - Wt.wrist_r.p[1])} cm above the wrists, hands ${r1(Wt.shoulder_r.p[1] - Wt.wrist_r.p[1])} cm below the shoulders`);
set('Tempo', 'setup', '0.35 s set'); set('Tempo', 'peak', '0.85 s up (explosive), 0.2 s hold, 1.6 s down');
console.log(`  err ${JSON.stringify(err)}`);
B.done(ex, 'Kettlebell Sumo High Pull', { planted: ['leg_r', 'leg_l'], kbs: [{ side: 'r', two: true }] });
if (process.env.DBG) { for (const n of Object.keys(poses)) console.log(n, EQ.barAt(L.fk(poses[n], F.contacts)).width.toFixed(2)); const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 36; i++) { const t = i * 0.1, Wq = L.R.evalPose(L.rig, tl.pose(t), ex.contacts); process.stdout.write(`${t.toFixed(1)}:${EQ.barAt(Wq).width.toFixed(1)} `); } }
if (process.env.DBG2) for (const k of ex.keyframes) { const c = poses[k.pose].ch; console.log(k.t, k.pose, JSON.stringify(c.shoulder_r), c.elbow_r.flex, JSON.stringify(c.wrist_r)); }
