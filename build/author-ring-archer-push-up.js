// Ring Archer Push-up: a push-up
// with the hands in gymnastic rings hanging just off the floor, body straight on the balls of the feet. Lower the chest
// toward the right ring, bending the right elbow, while the left arm stays straight and its ring slides out to the side;
// press back up and draw the left ring back in. Right hand planted at its ring (arm contact; its strap hangs straight
// down), feet planted (b7-17 ringPush set-up); each key solves the root (x, y, z, pitch) for straight legs, a straight
// body line, the right arm length and a shift toward the right ring; the left arm is FK, solved onto its ring, which
// swings out on its strap sphere so the left arm stays straight. Authored on the right (working) arm; mirrored by the player.
const L = require('./lib');
const { R, V, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const G = require('./families/gear-bars');
const GB = require('./families/gear-g3-bars');
const B = require('./families/b4-floorpush');
const X14 = require('./families/b6-14');
const F = require('./families/b7-17');
const ID = 'ring-archer-push-up', ENV = (k, d) => +(process.env[k] ?? d);

const meta = F.meta({
  id: ID, name: 'Ring Archer Push-up', url: '', refTitle: 'Ring Archer Push-up',
  aliases: ['Archer push-up on rings', 'Ring side-to-side push-up (one side)', 'Ring archer press'], bodyPart: 'Chest', secondary: ['Triceps', 'Shoulders', 'Core'], equipment: ['Gymnastic rings', 'Pull-up bar (anchor)'],
  mechanics: 'Compound (horizontal press, one side)', plane: 'Multiplanar', side: 'right', cam: 'threeQuarter', difficulty: 'Advanced',
  muscles: { target: ['pec_r', 'triceps_r'], synergist: ['ant_deltoid_r', 'serratus_r', 'pec_l', 'lats_l'], stabilizer: ['core', 'obliques*', 'glute_max*', 'quads*', 'triceps_l', 'forearm_flexors*'] },
  notes: { pec_r: 'Lowers and presses the body on the working side (Kim 2016).', triceps_r: 'Straightens the working elbow.', ant_deltoid_r: 'Helps press.', serratus_r: 'Keeps the working shoulder blade on the ribs.', pec_l: 'Pulls the straight left arm back in.', lats_l: 'Steady the straight left arm.', core: 'Keeps the body in one line while it shifts to the side.', obliques: 'Resist twisting toward the working side.', glute_max: 'Keep the hips extended.', quads: 'Keep the knees straight.', triceps_l: 'Keep the left elbow straight.', forearm_flexors: 'Grip the rings.' },
  breathing: ['Breathe in as you lower toward the right ring, breathe out as you press up.', 'About 1.8 s down, 0.3 s pause, 1.2 s up'],
  rx: { sets: '3', reps: '4-8 per side', tempo: '2-1-1-0', progression: 'Deeper range; feet on a box' },
  phases: [
    { id: 'setup', label: 'Top, rings under the shoulders', end: 0.6, cue: 'Hands in the low rings, arms long, body straight on the balls of the feet.', w: 0.35 },
    { id: 'lower', label: 'Lower to the right', end: 2.4, breath: 'inhale', cue: 'Bend the right elbow and lower toward the right ring; the left arm stays straight as its ring slides out.', w: 0.85 },
    { id: 'bottom', label: 'Bottom', end: 2.7, breath: 'hold', cue: 'Chest near the right ring, left arm long.', w: 0.9 },
    { id: 'press', label: 'Press up', end: 3.9, breath: 'exhale', cue: 'Press through the right hand and draw the left ring back in.', w: 1 },
    { id: 'reset', label: 'Top', end: 4.5, cue: 'Arms long; repeat, then switch sides.', w: 0.35 },
  ],
  mistakes: [['Hips sagging or twisting', 'Squeeze the glutes; keep the hips level.'], ['Bending the left arm', 'Keep it long; it only guides.'], ['Right elbow flaring wide', 'Keep it about 45 degrees from the body.'], ['Rings swinging', 'Move slowly and keep the right ring under the shoulder.']],
  kin: [['Elbow flexion', 'Working elbow to about 90 degrees or more at the bottom (Kim 2016)', ['kim2016']], ['Assisting arm', 'Left arm straight, ring sliding out to the side (standard technique)', []], ['Body line', 'Head, hips and heels in one line (clinical opinion)', []], ['Straps', 'Working strap hangs straight down; the assisting strap swings out (geometry)', []], ['Tempo', 'About 2 s down, 1 s up (clinical opinion)', []]],
  sources: ['kim2016'],
  safety: { cautions: ['Check the anchor and the straps before each set.', 'Shoulder pain: shorten the range (clinical opinion).'], modify: ['Knees down.'], regressions: ['Ring push-ups; floor archer push-ups.'], progressions: ['Feet on a box.'] },
  props: [],
  checks: { stillJoints: ['ankle_r', 'ankle_l'], plantedContacts: ['arm_r', 'leg_r', 'leg_l'] },
});

const P = F.ringPush({ ringY: 10, gripZ: ENV('GZ', 33) });
const contacts = [P.contacts[0], P.contacts[2], P.contacts[3]];
const W0 = L.fk(P.base), BEND0 = B.sag(V.sub(W0.hip_l.p, W0.ankle_l.p), B.trunkDir(W0));
const Ls = P.anchors.l[1] - P.grip.l[1];
const leftGrip = (dz) => { const z = P.grip.l[2] - dz, d = z - P.anchors.l[2]; return [P.grip.l[0], r1(P.anchors.l[1] - Math.sqrt(Ls * Ls - d * d)), z]; };
let REACH_L = null, guessL = null, worstL = 0;
function key(f) {
  const p = clone(P.base);
  p.ch.sc_r = { protract: r1(8 - 7 * f), elevate: 0 }; p.ch.sc_l = { protract: 8, elevate: 0 };
  const nf = 3 - 7 * f; p.ch.neck_c7 = { rot: 0, flex: r1(nf * 0.45) }; p.ch.head_c1 = { rot: 0, flex: r1(nf * 0.55) };
  ['spine_l5', 'spine_t12', 'spine_t6'].forEach((j) => { p.ch[j] = { rot: 0, flex: 0, latFlex: 0 }; });
  p.root.pos = [p.root.pos[0], p.root.pos[1] + P.handY * 0.8, 0]; p.root.rot.pitch += P.handY * 0.5;
  const armD = L.reach(22 + (ENV('BOT', 100) - 22) * f), zT = ENV('SHIFT', 4) * f;
  const s = L.solvePose(p, ['root.pos.0', 'root.pos.1', 'root.pos.2', 'root.rot.pitch'], [
    (W) => [(B.dist(W.hip_r.p, P.AR) - P.LEG_D) * 4, (B.dist(W.hip_l.p, P.AL) - P.LEG_D) * 4],
    (W) => [(B.sag(V.sub(W.hip_l.p, P.AL), B.trunkDir(W)) - BEND0) * 0.4],
    (W) => [(B.dist(W.shoulder_r.p, P.WR) - armD) * 4, (W.pelvis.p[2] - zT) * 2],
  ], { iters: 500 });
  let q = s.pose;
  q.ik = { arm_r: { target: P.WR, weight: 1 }, leg_r: { target: P.AR, weight: 1 }, leg_l: { target: P.AL, weight: 1 } };
  q = B.matchLeg(q, 'r', contacts); q = B.matchLeg(q, 'l', contacts); q = B.matchArm(q, 'r', contacts);
  const SL = L.fk(q, contacts).shoulder_l.p;
  if (REACH_L == null) REACH_L = V.len(V.sub(leftGrip(0), SL));
  let a = 0, b = 80; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (V.len(V.sub(leftGrip(m), SL)) < REACH_L) a = m; else b = m; }
  const dz = r1((a + b) / 2);
  const out = GB.armToL(q, leftGrip(dz), { grip: 'handle', palm: [0, 0.2, 1], wDir: 0.5, guesses: guessL ? [guessL] : undefined, extra: [(Wx, qq) => [(qq.ch.elbow_l.flex - 18) * 0.1]], contacts });
  worstL = Math.max(worstL, out.__err); delete out.__err; delete out.__cost; guessL = GB.guessOfL(out); out.__dz = dz; out.__cost = s.cost;
  return out;
}
const ease = (x) => x * x * (3 - 2 * x), FS = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 1];
const poses = {}, dzs = {}; let solveCost = 0;
FS.forEach((f, i) => { const q = key(f); dzs[`k${i}`] = q.__dz; solveCost = Math.max(solveCost, q.__cost); delete q.__dz; delete q.__cost; poses[`k${i}`] = q; });
const ph = meta.timeline.phases.map((p) => p.end), N = FS.length - 1;
const inv = (y) => { let a = 0, b = 1; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (ease(m) < y) a = m; else b = m; } return (a + b) / 2; };
const keyframes = [{ t: 0, pose: 'k0' }];
FS.forEach((f, i) => keyframes.push({ t: +(ph[0] + (ph[1] - ph[0]) * inv(f)).toFixed(3), pose: `k${i}` }));
keyframes.push({ t: ph[2], pose: `k${N}` });
for (let i = N - 1; i >= 0; i--) keyframes.push({ t: +(ph[2] + (ph[3] - ph[2]) * inv(1 - FS[i])).toFixed(3), pose: `k${i}` });
keyframes.push({ t: ph[4], pose: 'k0' });
X14.wrapPoses(poses);
const ex = H.module_(meta, contacts, poses, keyframes);
const tl = R.buildTimeline(ex), Ws = []; for (let i = 0; i <= 240; i++) Ws.push(R.evalPose(L.rig, tl.pose((i / 240) * ex.timeline.duration), contacts));
const tilt = { r: G.ringTiltFit(Ws, 'r', P.anchors.r), l: G.ringTiltFit(Ws, 'l', P.anchors.l) };
const PB = EQ.pullupBar({ x: P.grip.r[0], height: P.anchors.r[1] + 1.6, width: 140 });
ex.props = [PB.prop, ...G.ringProps({ anchors: P.anchors, style: 'ring', tilt: { r: tilt.r.tilt, l: tilt.l.tilt } })];
const rep = H.loopReport(ex, { planted: ['arm_r', 'leg_r', 'leg_l'] });
const lp = { strap: { r: [1e9, -1e9], l: [1e9, -1e9] }, clear: { d: 1e9 } };
for (const W of Ws) for (const s of ['r', 'l']) { const st = G.strap(W, s, P.anchors[s]); lp.strap[s] = [Math.min(lp.strap[s][0], st.len), Math.max(lp.strap[s][1], st.len)]; const c = G.strapClear(W, s, P.anchors[s]); if (c.d < lp.clear.d) lp.clear = { d: r1(c.d), id: c.id }; }
const Wt = L.fk(poses.k0, contacts), Wb = L.fk(poses[`k${N}`], contacts);
const elbow = (W, s = 'r') => Math.round(180 - V.angle(V.sub(W[`shoulder_${s}`].p, W[`elbow_${s}`].p), V.sub(W[`wrist_${s}`].p, W[`elbow_${s}`].p)));
const set = H.setKin(ex);
set('Elbow flexion', 'setup', `≈${elbow(Wt)}° (arms long)`); set('Elbow flexion', 'peak', `≈${elbow(Wb)}° on the right at the bottom; chest ${r1(B.chestMinY(Wb))} cm off the floor`);
set('Assisting arm', 'setup', `Left elbow ≈${elbow(Wt, 'l')}°`); set('Assisting arm', 'peak', `Left elbow ≈${elbow(Wb, 'l')}°, ring ${dzs[`k${N}`]} cm further out`);
set('Body line', 'setup', 'Straight from head to heels'); set('Body line', 'peak', `Straight; pelvis shifted ${r1(Wb.pelvis.p[2])} cm toward the right ring`);
set('Straps', 'setup', `Rings ${P.grip.r[1]} cm off the floor, ${2 * P.grip.r[2]} cm apart; straps ${Ls} cm`); set('Straps', 'peak', `Left strap ${r1(lp.strap.l[0])}-${r1(lp.strap.l[1])} cm; ${lp.clear.d} cm off the body`);
set('Tempo', 'setup', 'Top 0.6 s'); set('Tempo', 'peak', '1.8 s down, 0.3 s pause, 1.2 s up, 0.6 s top');
const pk = F.fit(ex, 'trunkFlexion', 3);
console.log(`${ID}: wrote ${L.write(ex)} elbow ${elbow(Wt)}->${elbow(Wb)} left ${elbow(Wt, 'l')}->${elbow(Wb, 'l')} dz ${JSON.stringify(dzs)} armErrL ${worstL} solve ${solveCost.toFixed(3)} peak ${pk.toFixed(1)}\n  ${JSON.stringify(rep)} ${JSON.stringify(lp)}`);
const fails = [];
if (rep.slide > 0.05) fails.push(`planted contacts slide ${rep.slide}`);
if (worstL > 0.8) fails.push(`left hand off its ring ${worstL}`);
if (lp.strap.l[1] - lp.strap.l[0] > 1.5) fails.push(`left strap changes length ${r1(lp.strap.l[1] - lp.strap.l[0])}`);
if (lp.clear.d < 0) fails.push('strap through the body');
X14.finishChecks(ex, ID, rep);
F.fail(ID, fails);
