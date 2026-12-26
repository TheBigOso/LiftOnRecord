// Suspender Chest Press to Rollout:
// facing away from a suspension anchor on a pull-up bar, a handle in each hand (palms down), leaning forward
// on the balls of the feet with the body straight and the arms long in front of the chest. Lower the chest between the
// hands and press back out (suspender chest press), then keep the arms long and let them sweep forward and up overhead
// while the body lowers into a rollout (fallout); pull back with the arms straight to the start. The body turns about the
// planted feet. Press: b7-17 leanRowX press mode (as author-suspender-chest-press.js); rollout: armSweep with the same
// anchor and strap length (straight arms, each key's body angle puts the handles on their strap spheres). Bilateral.
const L = require('./lib');
const { V, R, r1 } = L;
const H = require('./families/hips');
const X = require('./families/gear-g3-bars');
const G = require('./families/gear-bars');
const F = require('./families/b7-17');
const ID = 'suspender-chest-press-to-rollout', ENV = (k, d) => +(process.env[k] ?? d);
const unit = (v) => V.scale(v, 1 / V.len(v));

const meta = F.rowMeta({
  id: ID, name: 'Suspender Chest Press to Rollout', url: '', refTitle: 'Suspender Chest Press to Rollout',
  aliases: ['Suspension chest press to fallout', 'TRX press to rollout', 'Suspension push-up with fallout'], bodyPart: 'Chest', secondary: ['Shoulders', 'Triceps', 'Core'], equipment: ['Suspension trainer straps', 'Pull-up bar (anchor)'],
  mechanics: 'Compound (press plus straight-arm rollout)', difficulty: 'Intermediate',
  T: [0.5, 2.3, 2.6, 3.6, 5.2, 5.6, 7.0, 7.5], phaseIds: ['setup', 'lower', 'bottom', 'press', 'rollout', 'out', 'return', 'reset'],
  labels: ['Arms long', 'Lower to the chest', 'Bottom', 'Press', 'Roll out overhead', 'Hold long', 'Pull back', 'Arms long'],
  breaths: ['natural', 'inhale', 'hold', 'exhale', 'inhale', 'hold', 'exhale', 'natural'], w: [0.2, 0.8, 0.9, 0.6, 0.85, 1, 0.6, 0.2],
  muscles: { target: ['pec*', 'core'], synergist: ['ant_deltoid*', 'triceps*', 'serratus*', 'lats*'], stabilizer: ['obliques*', 'glute_max*', 'quads*', 'spinal_extensors*', 'infraspinatus*'] },
  notes: { pec: 'Lowers and presses the body in the chest press.', core: 'Rectus abdominis and the deep trunk muscles resist the low back sagging as the arms go overhead in the rollout (Escamilla 2006).', ant_deltoid: 'Helps press and holds the arms up in the rollout.', triceps: 'Straighten the elbows in the press and keep them long in the rollout.', serratus: 'Keeps the shoulder blades on the ribs.', lats: 'Pull the straight arms back down from overhead.', obliques: 'Help brace the trunk.', glute_max: 'Keeps the hips extended.', quads: 'Keep the knees straight.', spinal_extensors: 'Hold the spine long.', infraspinatus: 'Steadies the shoulder.' },
  cues: ['Face away from the anchor, handles in front of the chest, arms long; lean forward on the balls of the feet, body straight.', 'Breathe in and lower the chest between the hands, elbows about 45 degrees from the body.', 'Pause with the hands beside the chest.', 'Breathe out and press back to long arms.', 'Breathe in and let the straight arms sweep forward and up overhead as the body lowers.', 'Hold long; ribs down, glutes tight.', 'Breathe out and pull the straight arms back down to the start.', 'Reset and repeat.'],
  mistakes: [['Low back sagging in the rollout', 'Brace the abs and squeeze the glutes; roll out only as far as you can hold the line.'], ['Elbows flaring wide in the press', 'Keep them about 45 degrees from the body.'], ['Bending the elbows in the rollout', 'Keep the arms long; the body angle sets the load.'], ['Feet sliding', 'Stay on the balls of the feet.']],
  kinFirst: [['Body angle', 'The steeper the lean, the harder both parts (clinical opinion)', []]],
  kinExtra: [['Elbow flexion', 'Hands beside the chest at the bottom of the press (clinical opinion)', []], ['Rollout', 'Arms sweep overhead while the trunk stays braced; rollouts load the abdominal wall strongly (Escamilla 2006)', ['escamilla2006']]],
  sources: ['escamilla2006'],
  rx: { sets: '2-3', reps: '6-10', tempo: '2-0-1-0 press, 2-1-2 rollout', progression: 'Step the feet back for a steeper lean' },
  safety: { cautions: ['Check the anchor and the straps before each set; anchor only to a sturdy bar.', 'Low-back pain: shorten the rollout or skip it (clinical opinion).', 'Shoulder pain overhead: keep the rollout short.'], modify: ['Chest press only.'], regressions: ['Stand more upright.'], progressions: ['Step the feet back.'] },
  checks: { plantedContacts: ['leg_r', 'leg_l'], stillJoints: ['ankle_r', 'ankle_l'] },
});

const BODY = { prone: true, heelX: -60, ankle: 12, knee: 0, half: 12 };
const LB = X.leanBody(BODY), PIV = X.pivotSetup(LB, ENV('AT', 44)), CUSTOM = { bodyAt: X.bodyAtFn(LB, PIV), contacts: PIV.contacts, target: PIV.target };
const press = F.leanRowX(meta, {
  style: 'handle', press: true, alphaT: ENV('AT', 44), alphaB: ENV('AB', 52), barY: 215, anchorDX: ENV('ADX', 70), anchorZ: (Ht) => Ht[2] + ENV('AZ', 0),
  custom: CUSTOM,
  topHand: (W, u, n) => V.add(W.shoulder_r.p, V.add(V.scale(u, -10), V.add(V.scale(n, 22), [0, 0, 18]))),
  sc: (f) => ({ protract: r1(10 - 16 * f), elevate: 0 }),
  hbHint: [1, -0.3, 0], swivel: true, phaseIds: ['lower', 'bottom', 'press'],
  arm: (f, W, ub, nb, S) => ({ thumb: [0, 0, -1], palm: V.scale(nb, 1), wDir: 0.6, elbow: V.add(S, V.add(V.scale(ub, -10 * f), V.add(V.scale(nb, 10 * f), [0, 0, 14 * f]))), wElbow: 0.4 * f, ring: 0, ringTilt: 180 }),
  guess: [[90, 80, 0, 10, 0], [70, 60, 20, 30, 0], [100, 90, -20, 5, 20]],
});
// rollout: straight arms from the arms-long start toward overhead, same anchor and strap
const W0 = L.fk(press.poses.r0, press.contacts), g0 = G.strap(W0, 'r', press.anchor).grip, S0 = W0.shoulder_r.p;
const u0 = unit(V.sub(W0.neck_c7.p, W0.pelvis.p)), n0 = unit(V.cross(u0, [0, 0, 1])), w0 = unit(V.sub(g0, S0));
const D0 = [V.dot(w0, u0), V.dot(w0, n0), w0[2]], REACH = V.len(V.sub(g0, S0)), D1 = [ENV('DU', 0.86), ENV('DN', 0.25), ENV('DZ', 0.3)];
const roll = F.leanRowX(meta, {
  style: 'handle', press: true, alphaT: press.alphaB - 15, alphaB: press.alphaB, barY: 215, anchorAt: () => press.anchor, LsFix: press.Ls, custom: CUSTOM,
  topHand: () => g0, solveKey: F.armSweep({ reach: REACH, d0: D0, d1: D1 }), FS: [0, 0.12, 0.25, 0.38, 0.5, 0.62, 0.75, 0.88, 1],
  sc: (f) => ({ protract: r1(10 - 4 * f), elevate: r1(16 * f) }), swivel: true, phaseIds: ['rollout', 'out', 'return'],
  arm: (f, W, ub, nb) => ({ thumb: [0, 0, -1], palm: V.add(V.scale(nb, 1 - f), V.scale(ub, f)), wDir: 0.4, wElbow: 0, extra: [(Wx, q) => [(q.ch.elbow_r.flex - 6) * 0.3, (q.ch.shoulder_r.axial - press.poses.r0.ch.shoulder_r.axial) * ENV('AXW', 0.05)]] }),
  guess: [G.guessOf(press.poses.r0)],
});
// merge: press keys up to the end of the press, then the rollout keys (its r0 is the press r0)
const poses = Object.assign({}, press.poses);
for (const [k, p] of Object.entries(roll.poses)) if (k !== 'r0') poses[`o${k}`] = p;
const tP = meta.timeline.phases.find((p) => p.id === 'press').end;
const keyframes = press.ex.keyframes.filter((k) => k.t <= tP + 1e-6)
  .concat(roll.ex.keyframes.filter((k) => k.t > tP + 1e-6).map((k) => ({ t: k.t, pose: k.pose === 'r0' ? 'r0' : `o${k.pose}` })));
const ex = press.ex; ex.poses = poses; ex.keyframes = keyframes;
// loop checks over the merged clip
const tl = R.buildTimeline(ex), anchors = press.anchors, lp = { strap: [1e9, -1e9], clear: { d: 1e9 }, slide: 0, floor: 1e9 };
for (let i = 0; i <= 300; i++) {
  const t = (i / 300) * ex.timeline.duration, W = R.evalPose(L.rig, tl.pose(t), press.contacts);
  for (const s of ['r', 'l']) { const st = G.strap(W, s, anchors[s]); lp.strap = [Math.min(lp.strap[0], st.len), Math.max(lp.strap[1], st.len)]; const c = G.strapClear(W, s, anchors[s]); if (c.d < lp.clear.d) lp.clear = { d: r1(c.d), id: c.id, t: r1(t) }; lp.slide = Math.max(lp.slide, V.len(V.sub(W[`ankle_${s}`].p, press.target[s]))); }
  lp.floor = Math.min(lp.floor, L.shapeMinY(W).y);
}
const fails = [...press.fails, ...roll.fails];
if (lp.strap[1] - lp.strap[0] > 1.5) fails.push(`straps change length ${r1(lp.strap[1] - lp.strap[0])}`);
if (lp.clear.d < 0) fails.push(`strap through the body ${lp.clear.id}`);
const Wl = L.fk(press.poses.r0, press.contacts), Wc = L.fk(press.poses[`r${press.N}`], press.contacts), Wo = L.fk(roll.poses[`r${roll.N}`], roll.contacts);
const armAng = (W) => Math.round(V.angle(V.sub(W.wrist_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p)));
const tAt = (W) => { const d = V.sub(W.neck_c7.p, W.ankle_r.p); return Math.round(Math.atan2(d[1], Math.abs(d[0])) / R.DEG); };
const set = H.setKin(ex);
set('Body angle', 'setup', `≈${Math.round(press.alphaB)}° above the floor with the arms long, on the balls of the feet`); set('Body angle', 'peak', `≈${Math.round(press.alphaT)}° at the bottom of the press; ≈${tAt(Wo)}° (feet to neck) at full rollout`);
set('Elbow flexion', 'setup', `≈${X.elbowDeg(Wl)}° (arms long)`); set('Elbow flexion', 'peak', `≈${X.elbowDeg(Wc)}° with the hands beside the chest`);
set('Rollout', 'setup', `Arms ≈${armAng(Wl)}° from the trunk`); set('Rollout', 'peak', `Arms ≈${armAng(Wo)}° from the trunk overhead, elbows ≈${X.elbowDeg(Wo)}°`);
set('Straps', 'setup', `One strap per hand, ${r1(press.Ls)} cm from anchors behind the athlete`); set('Straps', 'peak', `Length held within ${r1(lp.strap[1] - lp.strap[0])} cm; at least ${lp.clear.d} cm off the body`);
set('Tempo', 'setup', 'Arms long 0.5 s'); set('Tempo', 'peak', '1.8 s down, 0.3 s pause, 1 s press, 1.6 s rollout, 0.4 s hold, 1.4 s back');
const pk = F.fit(ex, 'trunkFlexion', 3);
console.log(`${ID}: wrote ${L.write(ex)} roll alpha ${r1(roll.alphaB)}->${r1(tAt(Wo))} arm ${armAng(Wl)}->${armAng(Wo)} peak ${pk.toFixed(1)}\n  ${JSON.stringify(lp)} press ${F.loopLine(press)}`);
F.fail(ID, fails);
if (process.env.DBG) { console.log('roll worst', roll.worst, 'roll lp', JSON.stringify(roll.lp.strap)); for (const k of ex.keyframes) { const W = L.fk(ex.poses[k.pose], press.contacts); console.log(k.t, k.pose, r1(G.strap(W, 'r', anchors.r).len)); } }
if (process.env.DBG) { for (let i = 0; i <= 150; i++) { const t = (i / 150) * ex.timeline.duration, pz = tl.pose(t), W = R.evalPose(L.rig, pz, press.contacts), l = G.strap(W, 'r', anchors.r).len; if (Math.abs(l - press.Ls) > 1) console.log('dev', r1(t), r1(l), JSON.stringify(pz.ch.shoulder_r), pz.ch.elbow_r.flex, JSON.stringify(pz.ch.wrist_r)); } for (const k of ['r0','or1','or2','or3']) console.log(k, JSON.stringify(ex.poses[k].ch.shoulder_r), JSON.stringify(ex.poses[k].ch.wrist_r)); }
