// Medicine Ball Sit-up (wall):
// lying on the back facing a wall, knees bent and feet flat (anchored), a medicine ball held in both hands overhead behind
// the head. Sit up with the arms long, bringing the ball up over the head, and at the top throw it forward against the
// wall in front of the feet (arms finishing straight ahead at shoulder height); catch the rebound, take it back overhead
// and roll down to lying. Trunk and legs: the sit-up solve of author-medicine-ball-sit-up-slam.js (pelvis roll with
// anchored feet, spine flexion per segment); arms solved onto the ball each key (gear-g3attach armsOnBall), the ball drawn
// between the hands (the release point is shown, not the flight). Bilateral.
const L = require('./lib');
const { R, V, r1, clone } = L;
const CA = require('./families/core-a');
const M = require('./families/b4-core2');
const H = require('./families/hips');
const G3 = require('./families/gear-g3attach');
const F = require('./families/b7-17');
const ID = 'medicine-ball-sit-up-wall', ENV = (k, d) => +(process.env[k] ?? d);

const meta = F.meta({
  id: ID, name: 'Medicine Ball Sit-up (wall)', url: '', refTitle: 'Medicine Ball Sit-up (wall)',
  aliases: ['Medicine ball sit-up wall throw', 'Sit-up and throw against the wall', 'Med ball wall sit-up toss'], bodyPart: 'Waist (abdominals)', secondary: ['Hip flexors', 'Chest', 'Shoulders'], equipment: ['Medicine ball', 'Wall', 'Exercise mat'],
  mechanics: 'Compound (trunk flexion with an overhead throw)', plane: 'Sagittal', side: 'bilateral', cam: 'side', difficulty: 'Intermediate',
  muscles: { target: ['core', 'hip_flexors*'], synergist: ['obliques*', 'lats*', 'triceps*', 'pec*'], stabilizer: ['quads*', 'ant_deltoid*', 'serratus*', 'forearm_flexors*'] },
  notes: { core: 'Rectus abdominis curls the trunk up and adds to the throw (Escamilla 2006).', hip_flexors: 'Pull the trunk up to sitting (Andersson 1997).', obliques: 'Help flex the trunk.', lats: 'Pull the ball forward from overhead into the throw.', triceps: 'Extend the elbows into the release.', pec: 'Brings the arms forward into the throw.', ant_deltoid: 'Hold the ball overhead.', quads: 'Steady the bent knees.', serratus: 'Steadies the shoulder blades overhead.', forearm_flexors: 'Grip and catch the ball.' },
  breathing: ['Breathe in lying, breathe out hard as you sit up and throw; breathe in as you roll back down.', 'About 1.3 s up, 0.4 s throw, 0.8 s catch, 2 s back down'],
  rx: { sets: '3', reps: '8-15', tempo: 'Explosive up and throw, controlled down', progression: 'Heavier ball or sit farther from the wall' },
  phases: [
    { id: 'setup', label: 'Lie, ball overhead', end: 0.8, cue: 'Lie on your back facing the wall, knees bent, feet flat; hold the ball overhead behind your head.', w: 0.1 },
    { id: 'up', label: 'Sit up', end: 2.1, breath: 'exhale', cue: 'Sit up with long arms, bringing the ball up over your head.', w: 0.8 },
    { id: 'throw', label: 'Throw', end: 2.5, breath: 'exhale', cue: 'Throw the ball forward against the wall, arms finishing straight ahead.', w: 1 },
    { id: 'catch', label: 'Catch, overhead', end: 3.3, breath: 'inhale', cue: 'Catch the rebound and take the ball back overhead.', w: 0.6 },
    { id: 'down', label: 'Roll down', end: 5.4, breath: 'inhale', cue: 'Roll down slowly with the ball overhead.', w: 0.35 },
    { id: 'reset', label: 'Lie', end: 6.0, cue: 'Ball back behind the head; repeat.', w: 0.1 },
  ],
  mistakes: [['Yanking up with the arms', 'Curl the trunk; the arms just carry the ball.'], ['Feet lifting', 'Anchor the feet or use a lighter ball.'], ['Dropping back to the floor', 'Roll down vertebra by vertebra.'], ['Sitting too close to the wall', 'Leave room for the rebound: about a leg length from the wall.']],
  kin: [['Trunk from the floor', 'Sits up to near vertical before the throw (Escamilla 2006)', ['escamilla2006']], ['Hip flexion', 'Hip flexors finish the sit-up (Andersson 1997)', ['andersson1997']], ['Arms', 'Arms long overhead, then straight ahead at the release', []], ['Ball', 'Held between the hands; released toward the wall at shoulder height', []], ['Tempo', 'Explosive up and throw, slow roll down (clinical opinion)', []]],
  safety: { cautions: ['Use a soft medicine ball and a solid wall.', 'Low-back or neck pain: lighter ball or no throw (clinical opinion).'], modify: ['Sit-up with the ball held at the chest and a chest pass.'], regressions: ['Crunch with the ball.'], progressions: ['Heavier ball.'] },
  props: [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [190, 0.6, 66] }],
  checks: { stillJoints: ['ankle_r', 'ankle_l'], plantedContacts: ['leg_r', 'leg_l'] },
});

const KNEE = 88;
const lie0 = M.lie({ kneeFlex: 90, headRest: 'hands' });
// feet planted a little wider than the hips with the knees turned out, so the ball fits between the thighs at the throw
const FT = (() => {
  const contacts = ['r', 'l'].map((sd) => Object.assign(L.legContact(sd), { pole: [0.15, 1, sd === 'r' ? ENV('KO', 0.5) : -ENV('KO', 0.5)] }));
  const TH = V.len(L.rig.byId.knee_r.offset), SH = V.len(L.rig.byId.ankle_r.offset), HIP = L.fk(lie0).hip_r.p, WZ = ENV('WZ', 12);
  const h2a = Math.sqrt(TH * TH + SH * SH - 2 * TH * SH * Math.cos((180 - KNEE) * R.DEG));
  const ax = r1(HIP[0] + Math.sqrt(h2a ** 2 - (HIP[1] - L.ANKLE_H) ** 2 - WZ ** 2));
  const T = { r: [ax, L.ANKLE_H, r1(HIP[2] + WZ)], l: [ax, L.ANKLE_H, -r1(HIP[2] + WZ)] };
  let p = clone(lie0);
  for (const sd of ['r', 'l']) { p.ch[`hip_${sd}`] = { flex: 30, abd: 10, rot: 0 }; p.ch[`knee_${sd}`] = { flex: KNEE }; p.ch[`ankle_${sd}`] = { dorsi: -35 }; }
  p = CA.fitLeg(CA.fitLeg(p, 'r', T.r, contacts), 'l', T.l, contacts);
  p.ik = Object.assign(p.ik || {}, { leg_r: { target: T.r, weight: 1 }, leg_l: { target: T.l, weight: 1 } });
  return { pose: p, contacts, targets: T };
})();
const lie = FT.pose, P0 = lie.root.rot.pitch, NECK0 = r1(lie.ch.neck_c7.flex + lie.ch.head_c1.flex);
const LEG = { hip: clone(lie.ch.hip_r), hipL: clone(lie.ch.hip_l) };
const trunkFromFloor = (W) => 90 - V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
const sitBottom = (W) => Math.min(M.bottomOf(W, 'buttock_r'), M.bottomOf(W, 'buttock_l'), M.bottomOf(W, 'pelvis'));
const SIT0 = sitBottom(L.fk(lie));
function setP(q, P, drop = 0) {
  q.root.rot.pitch = r1(P); q.root.pos[1] = r1(lie.root.pos[1] - drop);
  q.ch.hip_r = Object.assign(clone(LEG.hip), { flex: r1(LEG.hip.flex + (P0 - P)) });
  q.ch.hip_l = Object.assign(clone(LEG.hipL), { flex: r1(LEG.hipL.flex + (P0 - P)) });
  return q;
}
function trunk(k) {
  const p = CA.spine(clone(lie), lie, { l5: k.l5, t12: k.t12, t6: k.t6 });
  CA.neck(p, k.neck == null ? NECK0 : k.neck);
  let P = P0;
  if (k.fromFloor != null) {
    let hi = P0 + 10, lo = hi;
    while (lo > 0 && trunkFromFloor(L.fk(setP(clone(p), lo))) <= k.fromFloor) { hi = lo; lo -= 2; }
    for (let i = 0; i < 60; i++) { P = (lo + hi) / 2; if (trunkFromFloor(L.fk(setP(clone(p), P))) > k.fromFloor) lo = P; else hi = P; }
  } else P = P0 + (k.pitch || 0);
  setP(p, P);
  const W = L.fk(p, FT.contacts), drop = Math.max(0, sitBottom(W) - SIT0);
  setP(p, P, drop);
  let q = p;
  for (const s of ['r', 'l']) q = CA.fitLeg(q, s, FT.targets[s], FT.contacts);
  q.ik = clone(lie.ik);
  return q;
}
const BALL = 24, WIDTH = BALL + 3;
const unit = (v) => V.scale(v, 1 / V.len(v));
const midS = (W) => V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5);
// ball centre per key: 'over' = along the trunk axis past the head at arm's length; 'floor' = on the floor in front of the hips
function ballAt(W, k) {
  const u = unit(V.sub(W.neck_c7.p, W.pelvis.p)), n = unit(V.cross(u, [0, 0, 1])), S = midS(W);
  if (k.ball === 'floor') return [r1(W.hip_r.p[0] + ENV('FX', 34)), BALL / 2 + 0.6, 0];
  const c = V.add(S, V.add(V.scale(u, k.reach ?? 50), V.scale(n, k.fwd ?? 6)));
  c[1] = Math.max(c[1], BALL / 2 + 0.8); return c;
}
const KEYS = [
  { name: 'lie', elbow: 30, ax: -50, pl: 40, l5: 0, t12: 0, t6: 0, neck: null, pitch: 0, ball: 'over', reach: 48, fwd: 14 },
  { name: 'curl', elbow: 30, ax: -50, pl: 40, l5: 3, t12: 12, t6: 16, neck: 24, pitch: 1, ball: 'over', reach: 46, fwd: 18 },
  { name: 'rise', elbow: 32, ax: -50, pl: 40, l5: 20, t12: 20, t6: 17, neck: 20, fromFloor: 40, ball: 'over', reach: 44, fwd: 24 },
  { name: 'top', elbow: 35, ax: -50, pl: 40, l5: 24, t12: 12, t6: 8, neck: 6, fromFloor: 82, ball: 'over', reach: 40, fwd: 26 },
  { name: 'throw', elbow: 10, ax: 0, pl: 85, l5: 28, t12: 16, t6: 10, neck: 8, fromFloor: 76, ball: 'front' },
  { name: 'lift', elbow: 35, ax: -50, pl: 40, l5: 30, t12: 18, t6: 12, neck: 10, fromFloor: 78, ball: 'over', reach: 40, fwd: 26 },
  { name: 'lower', elbow: 30, ax: -50, pl: 40, l5: 30, t12: 22, t6: 16, neck: 18, fromFloor: 45, ball: 'over', reach: 46, fwd: 18 },
  { name: 'lowBack', elbow: 30, ax: -50, pl: 40, l5: 8, t12: 16, t6: 17, neck: 22, pitch: 0, ball: 'over', reach: 46, fwd: 16 },
];
let guess = { plane: 40, elev: 145, axial: -50, elbow: 30, pron: 5, flex: 0, dev: 0 }, worst = 0;
const KB = Object.fromEntries(KEYS.map((k) => [k.name, k]));
const ballOf = (k, b) => { const W = L.fk(b, FT.contacts); if (k.ball === 'front') { const S = midS(W); return [S[0] + ENV('TF', 50), S[1] + ENV('TU', 2), 0]; } return ballAt(W, k); };
const NUM = ['l5', 't12', 't6', 'neck', 'fromFloor', 'pitch', 'elbow', 'ax', 'pl'];
const mixK = (A, B, f) => { const o = { name: `${A.name}_${B.name}_${f}` }; for (const k of NUM) { const a = A[k] ?? (k === 'neck' ? NECK0 : null), b = B[k] ?? (k === 'neck' ? NECK0 : null); if (a == null && b == null) continue; o[k] = a == null || b == null ? (f < 0.5 ? a : b) : a + (b - a) * f; } if (A.fromFloor == null || B.fromFloor == null) { if (A.fromFloor == null && B.fromFloor == null) delete o.fromFloor; else { o.fromFloor = FF[A.name] + (FF[B.name] - FF[A.name]) * f; delete o.pitch; } } return o; };
const TL = [['lie', 0], ['lie', 0.8], ['curl', 1.3], ['rise', 1.7], ['top', 2.1], ['throw', 2.45], ['throw', 2.6], ['lift', 3.3], ['lower', 4.4], ['lowBack', 5.05], ['lie', 5.5], ['lie', 6.0]];
const poses = {}, keyframes = [], Cs = {};
function solve(name, k, C) {
  const b = trunk(k), a = G3.armsOnBall(b, C, WIDTH, { guess, cont: ENV('CONT', 0.04), extra: (W, q) => [(q.ch.elbow_r.flex - k.elbow) * ENV('EW', 0.1), (q.ch.shoulder_r.axial - k.ax) * ENV('AXW', 0.03), (q.ch.shoulder_r.plane - k.pl) * ENV('PLW', 0.03), q.ch.wrist_r.flex * ENV('WFW', 0.2), q.ch.wrist_r.dev * ENV('WDW', 0.3)] }), sh = a.ch.shoulder_r;
  guess = { plane: sh.plane, elev: sh.elev, axial: sh.axial, elbow: a.ch.elbow_r.flex, pron: a.ch.wrist_r.pron, flex: a.ch.wrist_r.flex, dev: a.ch.wrist_r.dev };
  worst = Math.max(worst, a.__err); if (process.env.DBG) console.log(name, a.__err.toFixed(2), JSON.stringify(sh), a.ch.elbow_r.flex); delete a.__err; delete a.__cost;
  a.ik = clone(lie.ik); poses[name] = a;
}
const FF = {};
for (const k of KEYS) { const b = trunk(k); Cs[k.name] = ballOf(k, b); FF[k.name] = trunkFromFloor(L.fk(b, FT.contacts)); }
TL.forEach(([name, t], i) => {
  if (i > 0 && TL[i - 1][0] !== name) { const [pn, pt] = TL[i - 1], NM = ENV('NM', 8); for (let j = 1; j < NM; j++) { const f = j / NM, nm = `${pn}_${name}_${j}`; const arc = (KB[pn].ball !== 'over') !== (KB[name].ball !== 'over') ? Math.sin(Math.PI * f) : 0; solve(nm, mixK(KB[pn], KB[name], f), V.add(V.lerp(Cs[pn], Cs[name], f), [ENV('BX', 16) * arc, ENV('BYU', 4) * arc, 0])); keyframes.push({ t: +(pt + (t - pt) * f).toFixed(3), pose: nm }); } }
  if (!poses[name]) solve(name, KB[name], Cs[name]);
  keyframes.push({ t, pose: name });
});
for (const p of Object.values(poses)) for (const j of ['hip_r', 'hip_l', 'knee_r', 'knee_l', 'ankle_r', 'ankle_l']) for (const c in p.ch[j]) p.ch[j][c] = r1(L.wrap(p.ch[j][c]));
const ex = CA.buildModule(meta, poses, keyframes, FT.contacts);
const ball = G3.medBall({ d: BALL });
ex.props = ex.props.concat([ball, require('./families/b8-51').wall(r1(FT.targets.r[0] + ENV('WX', 75)))]);
let width = [1e9, -1e9], ballLow = 1e9, ballClr = 1e9, clrAt = null, clrT = 0;
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'], probe: function (W) { const b = G3.medBallAt(W, ball); width = [Math.min(width[0], b.width), Math.max(width[1], b.width)]; ballLow = Math.min(ballLow, b.c[1] - BALL / 2); const bc = G3.medBallClear(W, ball); if (bc.d < ballClr) { ballClr = bc.d; clrAt = bc.id; clrT = arguments[2]; } } });
const Wt = L.fk(poses.top, FT.contacts), Ws = L.fk(poses.throw, FT.contacts), Wl = L.fk(poses.lie, FT.contacts);
const set = H.setKin(ex);
set('Trunk from the floor', 'setup', 'Lying'); set('Trunk from the floor', 'peak', `≈${Math.round(trunkFromFloor(Wt))}° at the top, ≈${Math.round(trunkFromFloor(Ws))}° at the release`);
set('Hip flexion', 'setup', `≈${Math.round(lie.ch.hip_r.flex)}°`); set('Hip flexion', 'peak', `≈${Math.round(poses.throw.ch.hip_r.flex)}° at the release`);
set('Arms', 'setup', `Overhead (shoulder elevation ≈${Math.round(poses.lie.ch.shoulder_r.elev)}°)`); set('Arms', 'peak', `Straight ahead at the release (≈${Math.round(poses.throw.ch.shoulder_r.elev)}° elevation, elbows ≈${Math.round(poses.throw.ch.elbow_r.flex)}°)`);
set('Ball', 'setup', `Between the hands (${width[0].toFixed(0)} cm apart), behind the head`); set('Ball', 'peak', `Released ${Math.round(G3.medBallAt(Ws, ball).c[1])} cm high toward the wall ${ENV('WX', 75)} cm past the feet`);
set('Tempo', 'setup', 'Lie 0.8 s'); set('Tempo', 'peak', '1.3 s up, 0.35 s throw, 0.7 s catch, 2.2 s roll down');
const pk = F.fit(ex, 'trunkFlexion', 3);
console.log(`${ID}: wrote ${L.write(ex)} armErr ${worst.toFixed(2)} width ${width.map((v) => v.toFixed(1))} ballLow ${ballLow.toFixed(1)} ballBody ${ballClr.toFixed(1)} ${clrAt} @${(+clrT).toFixed(2)} peak ${pk.toFixed(1)}\n  ${JSON.stringify(rep)}`);
const fails = [];
if (rep.slide > 0.05) fails.push('feet slide');
if (width[1] - width[0] > 1.5) fails.push(`hands leave the ball ${width.map((v) => v.toFixed(1))}`);
if (ballLow < -0.5) fails.push('ball through the floor');
if (worst > 1) fails.push(`arm solve misses the ball ${worst.toFixed(2)}`);
if (ballClr < -1) fails.push(`ball through the body ${ballClr.toFixed(1)}`);
require('./families/b6-14').finishChecks(ex, ID, rep);
F.fail(ID, fails);
if (process.env.DBG2) { const tl2 = R.buildTimeline(ex); for (let i = 0; i <= 1200; i++) { const t = i / 1200 * ex.timeline.duration, pz = tl2.pose(t), W = R.evalPose(L.rig, pz, ex.contacts), w = G3.medBallAt(W, ball).width; if (Math.abs(w - WIDTH) > 0.7) console.log(t.toFixed(2), w.toFixed(1), JSON.stringify(pz.ch.shoulder_r), pz.ch.elbow_r.flex.toFixed(0), JSON.stringify(pz.ch.wrist_r)); } }
