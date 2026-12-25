// Ring Archer Dip: support on
// gymnastic rings, arms straight, rings beside the hips, knees bent with the feet behind. Lower the body toward the right
// ring, bending the right elbow to about 90 degrees, while the left arm stays straight and its ring slides out to the
// side; press back up to the support. Right hand planted on its ring (arm contact; its strap hangs straight down); the
// left arm is FK, solved each key onto its ring, which swings out on its strap sphere so that the left arm stays straight.
// Each key places the root for the right shoulder point, a shift toward the right ring and a forward lean. Authored on
// the right (working) arm; the player mirrors it.
const L = require('./lib');
const { R, V, Q, rig, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const G = require('./families/gear-bars');
const GB = require('./families/gear-g3-bars');
const F = require('./families/b7-17');
const X14 = require('./families/b6-14');
const ID = 'ring-archer-dip', ENV = (k, d) => +(process.env[k] ?? d);

const meta = F.meta({
  id: ID, name: 'Ring Archer Dip', url: '', refTitle: 'Ring Archer Dip',
  aliases: ['Archer ring dip', 'One-sided ring dip', 'Ring dip with side extension'], bodyPart: 'Chest', secondary: ['Triceps', 'Shoulders', 'Core'], equipment: ['Gymnastic rings', 'Pull-up bar (anchor)'],
  mechanics: 'Compound (shoulder extension and elbow extension, one side)', plane: 'Multiplanar', side: 'right', cam: 'threeQuarter', difficulty: 'Advanced',
  muscles: { target: ['pec_r', 'triceps_r'], synergist: ['ant_deltoid_r', 'pec_l', 'lats_l', 'triceps_l'], stabilizer: ['core', 'obliques*', 'serratus*', 'rhomboids_midtrap*', 'forearm_flexors*'] },
  notes: { pec_r: 'Lowers and presses the body on the working side (McKenzie 2022).', triceps_r: 'Straightens the working elbow.', ant_deltoid_r: 'Helps press from the bottom.', pec_l: 'Pulls the straight left arm in against the ring.', lats_l: 'Pull the straight left arm down and in.', triceps_l: 'Keep the left elbow straight.', core: 'Keeps the body steady over the rings.', obliques: 'Resist side bending toward the working ring.', serratus: 'Holds the shoulder blades on the ribs.', rhomboids_midtrap: 'Steady the shoulder blades.', forearm_flexors: 'Grip the rings.' },
  breathing: ['Breathe in as you lower toward the right ring, breathe out as you press up.', 'About 1.8 s down, 0.3 s pause, 1.2 s up'],
  rx: { sets: '3', reps: '3-6 per side', tempo: '2-1-1-0', progression: 'Deeper range, then add load' },
  phases: [
    { id: 'setup', label: 'Ring support', end: 0.6, cue: 'Support on the rings, arms straight, rings by the hips, knees bent.', w: 0.35 },
    { id: 'lower', label: 'Lower to the right', end: 2.4, breath: 'inhale', cue: 'Bend the right elbow and lower toward the right ring; the left arm stays straight as its ring slides out.', w: 0.85 },
    { id: 'bottom', label: 'Bottom', end: 2.7, breath: 'hold', cue: 'Right elbow about 90 degrees, left arm long.', w: 0.9 },
    { id: 'press', label: 'Press up', end: 3.9, breath: 'exhale', cue: 'Press through the right hand and pull the left ring back in to the support.', w: 1 },
    { id: 'reset', label: 'Support', end: 4.5, cue: 'Lock out tall; repeat, then switch sides.', w: 0.35 },
  ],
  mistakes: [['Rings flaring wide on the working side', 'Keep the right ring close to the body.'], ['Bending the left arm', 'Keep it long; it only guides and assists.'], ['Shoulders rolling forward at the bottom', 'Chest up; stop at about 90 degrees.'], ['Swinging', 'Lower slowly and keep the core tight.']],
  kin: [['Elbow flexion', 'Working elbow to about 90 degrees at the bottom (McKenzie 2022)', ['mckenzie2022']], ['Assisting arm', 'Left arm straight, ring sliding out to the side (standard technique)', []], ['Trunk lean', 'Slight forward lean and a shift toward the working ring (clinical opinion)', []], ['Straps', 'Working strap hangs straight down; the assisting strap swings out (geometry)', []], ['Tempo', 'About 2 s down, 1 s up (clinical opinion)', []]],
  sources: ['mckenzie2022'],
  safety: { cautions: ['Check the anchor and the straps before each set.', 'Shoulder pain at the bottom: shorten the range (clinical opinion).'], modify: ['Feet on the floor for help.'], regressions: ['Ring dips with both arms; ring support holds.'], progressions: ['Deeper archer dip.'] },
  props: [],
  checks: { stillJoints: [], plantedContacts: ['arm_r'] },
});

const GH = ENV('GH', 108), GZ = ENV('GZ', 30), ANCHOR_Y = 250, TILT = 30;
const base = Q.fromBasis([0, 0, -1], [0, 1, 0], [1, 0, 0]); // right hand: palm medial, fingers down
const qR = Q.mul(Q.axis([1, 0, 0], -TILT), base);
const qArr = (q) => q.map((v) => +v.toFixed(6));
const cR = Object.assign(L.handContact('r'), { label: 'Right hand (ring)', pole: [-1, 0, 0.35], handRot: qArr(qR) });
const contacts = [cR];
const grip0 = { r: [0, GH, GZ], l: [0, GH, -GZ] };
const AW = ENV('AW', 15), anchors = { r: [0, ANCHOR_Y, GZ + AW], l: [0, ANCHOR_Y, -(GZ + AW)] }, Ls = Math.hypot(ANCHOR_Y - GH, AW);
const probe = (() => { const p = clone(L.POSES.standing().pose); delete p.ik; return p; })();
const WTr = (() => { let T = grip0.r.slice(); for (let i = 0; i < 6; i++) { const p = clone(probe); p.ik = { arm_r: { target: T, weight: 1 } }; const W = L.fk(p, contacts); T = V.add(T, V.sub(grip0.r, EQ.gripPoint(W, 'r').p)); } return T.map((v) => +v.toFixed(2)); })();
const leftGrip = (dz) => { const z = -(GZ + dz), dzA = z - anchors.l[2]; return [0, r1(ANCHOR_Y - Math.sqrt(Ls * Ls - dzA * dzA)), z]; };
function bodyRoot(k) {
  const p = clone(probe);
  ['spine_l5', 'spine_t12', 'spine_t6'].forEach((j) => { p.ch[j] = { rot: 0, latFlex: r1(k.lat / 3), flex: 2 }; });
  p.ch.neck_c7 = { rot: 0, flex: 2 }; p.ch.head_c1 = { rot: 0, flex: 2 };
  p.ch.sc_r = { protract: -4, elevate: k.elev }; p.ch.sc_l = { protract: -4, elevate: -6 };
  for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: 15, abd: 3, rot: 0 }; p.ch[`knee_${s}`] = { flex: 85 }; p.ch[`ankle_${s}`] = { dorsi: -20 }; }
  const lean = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]) * Math.sign(W.neck_c7.p[0] - W.pelvis.p[0]);
  const s = L.solvePose(p, ['root.pos.0', 'root.pos.1', 'root.pos.2', 'root.rot.pitch'], [(W) => V.sub(W.shoulder_r.p, k.S).map((v) => v * 3), (W) => [(lean(W) - k.lean) * 0.5]], { iters: 400 });
  return s.pose;
}
const SH_TOP = r1(WTr[1] + Math.sqrt(L.reach(10) ** 2 - 9 - (GZ - ENV('IN', 10) - WTr[2]) ** 2));
let REACH_L = null;
let guessL = null, worst = 0, lerr = 0;
function key(f) {
  const k = { S: [r1(WTr[0] + 3 + 8 * f), r1(SH_TOP - ENV('DROP', 24) * f), r1(GZ - ENV('IN', 10) + ENV('SHIFT', 2) * f)], lean: 6 + 14 * f, lat: -6 * f, elev: r1(-4 + 10 * f) };
  let p = bodyRoot(k);
  p.ik = { arm_r: { target: WTr, weight: 1 } };
  p = H.fitArm(p, 'r', cR, WTr, [{ shoulder_r: { plane: 0, elev: 10, axial: 0 }, elbow_r: { flex: 10 } }, { shoulder_r: { plane: -40, elev: 50, axial: 30 }, elbow_r: { flex: 90 } }]); delete p.__cost;
  // left ring: slides out until the straight left arm reaches it
  const W = L.fk(p, contacts), SL = W.shoulder_l.p;
  if (REACH_L == null) REACH_L = V.len(V.sub(leftGrip(0), SL));
  let a = 0, b = 70; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (V.len(V.sub(leftGrip(m), SL)) < REACH_L) a = m; else b = m; }
  const dz = r1((a + b) / 2), gL = leftGrip(dz);
  const q = GB.armToL(p, gL, { grip: 'handle', palm: [0, 0.3, 1], wDir: 0.5, guesses: guessL ? [guessL] : undefined, extra: [(Wx, qq) => [(qq.ch.elbow_l.flex - 8) * 0.1]], contacts });
  worst = Math.max(worst, q.__err); delete q.__err; delete q.__cost; guessL = GB.guessOfL(q);
  q.__dz = dz; return q;
}
const ease = (x) => x * x * (3 - 2 * x), FS = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 1];
const poses = {}, dzs = {};
FS.forEach((f, i) => { const q = key(f); dzs[`k${i}`] = q.__dz; delete q.__dz; poses[`k${i}`] = q; });
const ph = meta.timeline.phases.map((p) => p.end), N = FS.length - 1;
const inv = (y) => { let a = 0, b = 1; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (ease(m) < y) a = m; else b = m; } return (a + b) / 2; };
const keyframes = [{ t: 0, pose: 'k0' }];
FS.forEach((f, i) => keyframes.push({ t: +(ph[0] + (ph[1] - ph[0]) * inv(f)).toFixed(3), pose: `k${i}` }));
keyframes.push({ t: ph[2], pose: `k${N}` });
for (let i = N - 1; i >= 0; i--) keyframes.push({ t: +(ph[2] + (ph[3] - ph[2]) * inv(1 - FS[i])).toFixed(3), pose: `k${i}` });
keyframes.push({ t: ph[4], pose: 'k0' });
X14.wrapPoses(poses);
const ex = H.module_(meta, contacts, poses, keyframes);
const tl = R.buildTimeline(ex), Ws = []; for (let i = 0; i <= 240; i++) Ws.push(R.evalPose(rig, tl.pose((i / 240) * ex.timeline.duration), contacts));
const tilt = { r: G.ringTiltFit(Ws, 'r', anchors.r), l: G.ringTiltFit(Ws, 'l', anchors.l) };
const PB = EQ.pullupBar({ height: ANCHOR_Y + 1.6, width: 120 });
ex.props = [PB.prop, ...G.ringProps({ anchors, style: 'ring', tilt: { r: tilt.r.tilt, l: tilt.l.tilt } })];
const rep = H.loopReport(ex, { planted: ['arm_r'] });
const lp = { strap: { r: [1e9, -1e9], l: [1e9, -1e9] }, clear: { d: 1e9 } };
for (const W of Ws) for (const s of ['r', 'l']) { const st = G.strap(W, s, anchors[s]); lp.strap[s] = [Math.min(lp.strap[s][0], st.len), Math.max(lp.strap[s][1], st.len)]; const c = G.strapClear(W, s, anchors[s]); if (c.d < lp.clear.d) lp.clear = { d: r1(c.d), id: c.id }; }
const Wt = L.fk(poses.k0, contacts), Wb = L.fk(poses[`k${N}`], contacts);
const elbow = (W, s = 'r') => Math.round(180 - V.angle(V.sub(W[`shoulder_${s}`].p, W[`elbow_${s}`].p), V.sub(W[`wrist_${s}`].p, W[`elbow_${s}`].p)));
const set = H.setKin(ex);
set('Elbow flexion', 'setup', `≈${elbow(Wt)}° (support)`); set('Elbow flexion', 'peak', `≈${elbow(Wb)}° on the right at the bottom`);
set('Assisting arm', 'setup', `Left elbow ≈${elbow(Wt, 'l')}°, ring by the hip`); set('Assisting arm', 'peak', `Left elbow ≈${elbow(Wb, 'l')}°, ring ${dzs[`k${N}`]} cm further out`);
set('Trunk lean', 'setup', 'About 6° forward'); set('Trunk lean', 'peak', `About 20° forward; shoulders ${r1(Wt.shoulder_r.p[1] - Wb.shoulder_r.p[1])} cm lower`);
set('Straps', 'setup', `Rings ${GH} cm up, ${2 * GZ} cm apart; straps ${r1(Ls)} cm from anchors ${2 * (GZ + AW)} cm apart`); set('Straps', 'peak', `Right strap ${r1(lp.strap.r[0])}-${r1(lp.strap.r[1])} cm, left ${r1(lp.strap.l[0])}-${r1(lp.strap.l[1])} cm; ${lp.clear.d} cm off the body`);
set('Tempo', 'setup', 'Support 0.6 s'); set('Tempo', 'peak', '1.8 s down, 0.3 s pause, 1.2 s up, 0.6 s support');
const pk = F.fit(ex, 'rootTravel', 3);
console.log(`${ID}: wrote ${L.write(ex)} elbow ${elbow(Wt)}->${elbow(Wb)} left ${elbow(Wt, 'l')}->${elbow(Wb, 'l')} dz ${JSON.stringify(dzs)} armErrL ${worst} travel ${pk.toFixed(1)}\n  ${JSON.stringify(rep)} ${JSON.stringify(lp)}`);
const fails = [];
if (rep.slide > 0.05) fails.push(`right hand slides ${rep.slide}`);
if (worst > 0.8) fails.push(`left hand off its ring ${worst}`);
if (lp.strap.l[1] - lp.strap.l[0] > 1.5) fails.push(`left strap changes length ${r1(lp.strap.l[1] - lp.strap.l[0])}`);
if (lp.clear.d < 0) fails.push('strap through the body');
if (rep.floor < 2) fails.push('feet too low');
X14.finishChecks(ex, ID, rep);
F.fail(ID, fails);
