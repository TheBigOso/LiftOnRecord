// Exercise Ball Dip:
// a bench dip with the hands on top of a 55 cm stability ball behind the hips instead of a
// bench: palms flat on the top-front of the ball, fingers forward (planted arm contacts), knees bent and feet flat on the
// floor (planted leg contacts). The trunk stays upright just in front of the ball; the body lowers until the upper arms
// are about parallel to the floor, then presses back up. Root solve and arm fit as author-bench-dip.js. Bilateral.
// Gear: stability ball prop (src/gear/attach.js).
const L = require('./lib');
const { R, V, Q, rig, r1, clone } = L;
const H = require('./families/hips');
const T = require('./families/b3-triceps');
const F8 = require('./families/b8-50');
const { G, GA } = F8;
const meta = F8.meta({
  id: 'exercise-ball-dip', name: 'Exercise Ball Dip', url: '',
  aliases: ['Stability ball triceps dip', 'Swiss ball bench dip', 'Ball dip, knees bent'], bodyPart: 'Upper arms (triceps)', secondary: ['Chest', 'Shoulders'], equipment: ['Stability ball'],
  mechanics: 'Compound (push)', plane: 'Sagittal', side: 'bilateral', cam: 'front',
  muscles: { target: G.both('triceps'), synergist: [...G.both('pec'), ...G.both('ant_deltoid')], stabilizer: ['core', ...G.both('rhomboids_midtrap'), ...G.both('quads')], lengthened: [] },
  notes: { triceps_r: 'Extend the elbows to press up (Boehler 2011 style bench dip data; clinical opinion).', triceps_l: 'Extend the elbows to press up (clinical opinion).', pec_r: 'Lower chest assists from the extended shoulder (clinical opinion).', pec_l: 'Lower chest assists from the extended shoulder (clinical opinion).' },
  breathing: { pattern: 'Inhale as you lower, exhale as you press up.', cadence: 'About 2 s down, 1.3 s up' },
  rx: { reps: '8-15', tempo: '2-0.3-1.3-0.5' },
  phases: [
    { id: 'setup', label: 'Arms straight', end: 0.6, cue: 'Hands on top of the ball behind you, fingers forward, feet flat, hips just in front of the ball.', w: 0.25 },
    { id: 'down', label: 'Lower', end: 2.6, breath: 'inhale', cue: 'Breathe in and bend the elbows straight back until the upper arms are about level.', w: 0.9 },
    { id: 'bottom', label: 'Bottom', end: 2.9, cue: 'Shoulders down and back; hips close to the ball.', w: 1 },
    { id: 'up', label: 'Press', end: 4.2, breath: 'exhale', cue: 'Breathe out and press the ball down to straighten the arms.', w: 0.5 },
    { id: 'reset', label: 'Top', end: 5.0, cue: 'Arms long, not locked; keep the ball still.', w: 0.25 },
  ],
  mistakes: [['Ball rolling back', 'Press straight down into the top of the ball; hips stay close.'], ['Elbows flaring out', 'Bend the elbows straight back.'], ['Shoulders shrugging up', 'Keep the shoulders down and back.'], ['Going too deep', 'Stop at about level upper arms.']],
  kin: [['Elbow flexion', 'Straight to about 90 degrees (standard coaching)', []], ['Shoulder extension', 'Upper arm behind the trunk line (standard coaching)', []], ['Upper arm angle to the floor', 'About parallel at the bottom (standard coaching)', []], ['Hip travel', 'Hips drop beside the front of the ball (clinical opinion)', []], ['Tempo', 'Controlled (clinical opinion)', []]],
  safety: { cautions: ['Use a firm, burst-resistant ball against a wall or on a non-slip floor.', 'Stop if the front of the shoulder hurts.'], modify: ['Smaller range.'], regressions: ['Bench dip on a stable bench.'], progressions: ['Legs straight.'] },
  act: { triceps_r: [0.25, 0.8], triceps_l: [0.25, 0.8], pec_r: [0.15, 0.45], pec_l: [0.15, 0.45], ant_deltoid_r: [0.15, 0.45], ant_deltoid_l: [0.15, 0.45], core: [0.15, 0.25], rhomboids_midtrap_r: [0.1, 0.2], rhomboids_midtrap_l: [0.1, 0.2], quads_r: [0.1, 0.15], quads_l: [0.1, 0.15] },
  props: [],
  checks: { plantedContacts: ['arm_r', 'arm_l', 'leg_r', 'leg_l'] },
});


const BALL_D = 65, SQ = 0.04, PALM = 2.6, EDGE = 0, BALLX = -BALL_D / 2 + 2, HAND_DX = 16;
const HZ = 20; // wrists 40 cm apart on the ball top
const ballS = F8.ballOf(BALL_D, BALLX, 0, SQ);                                      // wrists 44 cm apart, a little outside the hips
// Hands grip the edge: heel of the palm on the pad, fingers forward and curled down over the edge. The rigid rig hand is
// pitched FPITCH deg fingers-down with its palm surface resting on the front corner A_CORNER cm ahead of the wrist.

const ROLL = +(process.env.ROLL || 0);
const handQ = (s) => { const q = Q.mul(Q.axis([1, 0, 0], ROLL), Q.mul(Q.axis([0, 0, 1], -FPITCH), L.handRotR)); return s === 'r' ? q : Q.mirrorZ(q); };
// palm on the ball surface where the hand sits (HAND_DX ahead of the ball centre, HZ out): fingers pitched down the
// forward slope of the ball (FPITCH), wrist PALM cm out along the surface normal
const SURF = GA.ballSurface(ballS, [HAND_DX, Math.sqrt(Math.max(1, (BALL_D / 2) ** 2 - HAND_DX ** 2 - HZ ** 2)), HZ]);
const NRM = V.norm(V.sub(SURF, ballS.c)), FPITCH = r1(Math.atan2(NRM[0], NRM[1]) / R.DEG);
const WRIST = [r1(SURF[0] + NRM[0] * PALM), r1(SURF[1] + NRM[1] * PALM)];
const BACK = +(process.env.BACK ?? 1.5);                 // rearmost rig buttock/pelvis point this far in front of the bench face (rig v2: rig = drawn body, back of the buttocks grazes the face)
const FOOT_X = +(process.env.FOOT_X || 58), FOOT_Z = 13, TOP_FLEX = 8;
const LEAN = +(process.env.LEAN || 4);               // trunk lean forward from vertical (deg)
const HAND = { r: [WRIST[0], WRIST[1], HZ], l: [WRIST[0], WRIST[1], -HZ] };
const FOOT = { r: [FOOT_X, L.ANKLE_H, FOOT_Z], l: [FOOT_X, L.ANKLE_H, -FOOT_Z] };
const POLE = JSON.parse(process.env.POLE || '[-1, 0, 0.3]');
const contacts = [Object.assign(H.handC('r', POLE), { handRot: H.qArr(handQ('r')) }), Object.assign(H.handC('l', [POLE[0], POLE[1], -POLE[2]]), { handRot: H.qArr(handQ('l')) }), H.legC('r', { pole: [1, 0.2, 0.15], rot: H.footQ(0, -6) }), H.legC('l', { pole: [1, 0.2, -0.15], rot: H.footQ(0, 6) })];
const SC = { protract: -18, elevate: -4 };          // shoulders down and back

const base = (() => {
  const p = L.POSES.standing().pose; delete p.ik;
  Object.assign(p.ch, { spine_l5: { rot: 0, flex: 4, latFlex: 0 }, spine_t12: { rot: 0, flex: 0, latFlex: 0 }, spine_t6: { rot: 0, flex: -2, latFlex: 0 }, neck_c7: { rot: 0, flex: 4 }, head_c1: { rot: 0, flex: 2 },
    sc_r: clone(SC), sc_l: clone(SC), hip_r: { flex: 85, abd: 4, rot: 0 }, hip_l: { flex: 85, abd: 4, rot: 0 }, knee_r: { flex: 90 }, knee_l: { flex: 90 } });
  return p;
})();
const trunkLean = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]) * Math.sign(W.neck_c7.p[0] - W.pelvis.p[0]);
const rearX = (W) => Math.min(...['buttock_r', 'buttock_l', 'pelvis'].map((id) => T.extremePt(W, T.shapeOf(id), [-1, 0, 0])[0]));
// Root (x, y, pitch) for a given shoulder height: buttocks BACK cm in front of the bench face, trunk at LEAN.
function rootFor(shY) {
  const p = clone(base);
  return L.solvePose(p, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [
    (W) => [(rearX(W) - (EDGE + BACK)) * 3], (W) => [(trunkLean(W) - LEAN) * 0.5], (W) => [(W.shoulder_r.p[1] - shY) * 3],
  ], { iters: 300 });
}
function poseFor(shY) {
  let p = rootFor(shY).pose;
  p.ik = { arm_r: { target: HAND.r.slice(), weight: 1 }, arm_l: { target: HAND.l.slice(), weight: 1 }, leg_r: { target: FOOT.r.slice(), weight: 1 }, leg_l: { target: FOOT.l.slice(), weight: 1 } };
  for (const s of ['r', 'l']) {
    p = H.fitLeg(p, s, contacts.find((c) => c.id === `leg_${s}`), FOOT[s], { rot: 0, abd: 4, handRot: contacts.find((c) => c.id === `leg_${s}`).handRot });
    p = H.fitArm(p, s, contacts.find((c) => c.id === `arm_${s}`), HAND[s], [{ [`shoulder_${s}`]: { plane: -50, elev: 30, axial: 0 }, [`elbow_${s}`]: { flex: 30 }, [`wrist_${s}`]: { pron: 0, flex: -80, dev: 0 } }, { [`shoulder_${s}`]: { plane: -55, elev: 70, axial: 40 }, [`elbow_${s}`]: { flex: 90 }, [`wrist_${s}`]: { pron: 0, flex: -80, dev: 0 } }]);
    p[`__cost_${s}`] = p.__cost; delete p.__cost;
  }
  return p;
}
const armDist = (shY) => { const W = L.fk(rootFor(shY).pose); return V.len(V.sub(W.shoulder_r.p, HAND.r)); };
const uaTilt = (p) => { const W = L.fk(p, contacts); return Math.asin(V.norm(V.sub(W.elbow_r.p, W.shoulder_r.p))[1]) / R.DEG; }; // + elbow above shoulder
// top: straight arms (elbow TOP_FLEX)
let lo = 50, hi = 110, shTop = 90;
for (let i = 0; i < 40; i++) { shTop = (lo + hi) / 2; if (armDist(shTop) > L.reach(TOP_FLEX)) hi = shTop; else lo = shTop; }
// bottom: upper arm parallel to the floor
lo = shTop - 45; hi = shTop - 5; let shBot = shTop - 20;
for (let i = 0; i < 30; i++) { shBot = (lo + hi) / 2; const W = L.fk(Object.assign(rootFor(shBot).pose, { ik: { arm_r: { target: HAND.r, weight: 1 } } }), contacts); if (W.elbow_r.p[1] > W.shoulder_r.p[1]) lo = shBot; else hi = shBot; }
shTop = r1(shTop); shBot = r1(shBot);
const ease = T.ease, at = (u) => poseFor(shTop + (shBot - shTop) * u);
const poses = { top: at(0), d1: at(ease(0.25)), d2: at(ease(0.5)), d3: at(ease(0.75)), bottom: at(1), bottomHold: at(0.985), u1: at(ease(0.75)), u2: at(ease(0.5)), u3: at(ease(0.25)) };
const costs = Object.values(poses).map((p) => Math.max(p.__cost_r, p.__cost_l)); Object.values(poses).forEach((p) => { delete p.__cost_r; delete p.__cost_l; });
const keyframes = [{ t: 0, pose: 'top' }, { t: 0.6, pose: 'top' }, { t: 1.1, pose: 'd1' }, { t: 1.6, pose: 'd2' }, { t: 2.1, pose: 'd3' }, { t: 2.6, pose: 'bottom' }, { t: 2.75, pose: 'bottomHold' }, { t: 2.9, pose: 'bottom' },
  { t: 3.225, pose: 'u1' }, { t: 3.55, pose: 'u2' }, { t: 3.875, pose: 'u3' }, { t: 4.2, pose: 'top' }, { t: 5.0, pose: 'top' }];
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [ballS.prop];

// checks: planted contacts, floor, body vs the bench (top and front face)
const pr = { face: 1e9, top: 1e9 };
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], probe: (W) => {
  pr.face = Math.min(pr.face, rearX(W) - EDGE);
  const ob = GA.ballClear(W, ballS, { skip: /^(hand_[rl]|thumb_[rl])$/ }); if (ob.d < pr.top) { pr.top = ob.d; pr.topAt = ob.id; }
  pr.hand = Math.max(pr.hand ?? -1e9, Math.abs(GA.shapeBallGap(W, ballS, 'hand_r')));
} });
const Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts);
const shExt = (W) => { const t = V.norm(V.sub(W.neck_c7.p, W.pelvis.p)), ua = V.norm(V.sub(W.elbow_r.p, W.shoulder_r.p)); return V.angle(ua, V.scale(t, -1)) * (V.dot(ua, [1, 0, 0]) < 0 ? 1 : -1); }; // upper arm behind the trunk line
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Elbow flexion', 'setup', `${d(T.elbowOf(Wt, 'r'))} (straight, not locked)`); set('Elbow flexion', 'peak', `${d(T.elbowOf(Wb, 'r'))} at the bottom`);
set('Shoulder extension', 'setup', `${d(shExt(Wt))} (upper arm behind the trunk line)`); set('Shoulder extension', 'peak', `${d(shExt(Wb))} at the bottom`);
set('Upper arm angle to the floor', 'setup', `${d(-uaTilt(poses.top))} (arm pointing down and back)`); set('Upper arm angle to the floor', 'peak', `${d(Math.abs(uaTilt(poses.bottom)))} (parallel)`);
const travel = V.len(V.sub(Wt.pelvis.p, Wb.pelvis.p));
set('Hip travel', 'setup', `Hips ${Math.round(Wt.hip_r.p[1])} cm above the floor, just in front of the ball`); set('Hip travel', 'peak', `${Math.round(travel)} cm down (hips ${Math.round(Wb.hip_r.p[1])} cm)`);
set('Tempo', 'setup', 'Top 0.6 s'); set('Tempo', 'peak', '2.0 s down, 0.3 s pause, 1.3 s up, 0.8 s at the top');
ex.checks.measure = { name: 'rootTravel', min: Math.floor(travel - 2), max: Math.ceil(travel + 2) };
console.log(`Exercise Ball Dip: wrote ${L.write(ex)}\n  shoulder y ${shTop}..${shBot} travel ${r1(travel)} elbow ${r1(T.elbowOf(Wt, 'r'))}..${r1(T.elbowOf(Wb, 'r'))} shExt ${r1(shExt(Wt))}..${r1(shExt(Wb))} uaTilt ${r1(uaTilt(poses.bottom))} armFitCost ${Math.max(...costs).toExponential(1)}\n  top arm ${JSON.stringify(poses.top.ch.shoulder_r)} ${JSON.stringify(poses.top.ch.wrist_r)} bottom arm ${JSON.stringify(poses.bottom.ch.shoulder_r)} ${JSON.stringify(poses.bottom.ch.elbow_r)} root ${JSON.stringify(poses.top.root)} / ${JSON.stringify(poses.bottom.root)}\n  ${JSON.stringify(rep)}\n  ${JSON.stringify(pr)}`);
if (rep.slide > 0.05) { console.error('FAIL: planted contact slides'); process.exitCode = 1; }
if (pr.top < -1.2 || rep.floor < -0.5 || pr.hand > 2.5) { console.error('FAIL: body into the ball, floor or hands off the ball'); process.exitCode = 1; }
