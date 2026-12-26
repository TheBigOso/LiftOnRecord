// Suspender Forward Lunge with Rear Fly:
// facing a suspension anchor on a pull-up bar, a handle in each hand, arms long in front, straps taut, in a
// split stance with the right foot forward (flat) and the left on the ball of the foot. Lower into the lunge (front knee
// about 90 degrees, back knee toward the floor) with the arms long, then drive up out of the lunge while opening the
// straight arms out to the sides into a rear fly (T); hold, bring the arms back in front. Drawn as a stationary split-stance
// lunge (the feet stay planted; lunge family split solve). Each hand stays on its strap sphere at a straight arm's length
// from the shoulder (gear-bars onSphere); the strap length is set so the T lies on the strap sphere at the top. Authored right leg forward; the player mirrors it.
const L = require('./lib');
const { V, R, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const G = require('./families/gear-bars');
const LU = require('./families/lunge');
const F = require('./families/b7-17');
const X14 = require('./families/b6-14');
const ID = 'suspender-forward-lunge-with-rear-fly', ENV = (k, d) => +(process.env[k] ?? d);
const unit = (v) => V.scale(v, 1 / V.len(v));

const meta = F.meta({
  id: ID, name: 'Suspender Forward Lunge with Rear Fly', url: '', refTitle: 'Suspender Forward Lunge with Rear Fly',
  aliases: ['Suspension lunge with reverse fly', 'TRX lunge to rear delt fly', 'Suspension split lunge with T fly'], bodyPart: 'Shoulders (rear deltoids)', secondary: ['Upper back', 'Thighs', 'Glutes'], equipment: ['Suspension trainer straps', 'Pull-up bar (anchor)'],
  mechanics: 'Compound (lunge plus rear fly)', plane: 'Multiplanar', side: 'right', cam: 'threeQuarter', difficulty: 'Intermediate',
  muscles: { target: ['post_deltoid*', 'rhomboids_midtrap*', 'quads_r', 'glute_max_r'], synergist: ['infraspinatus*', 'lat_deltoid*', 'hamstrings_r', 'adductors_r', 'quads_l'], stabilizer: ['core', 'glute_med_r', 'calves*', 'spinal_extensors*', 'upper_traps*'] },
  notes: { post_deltoid: 'Opens the straight arms out to the sides (Schoenfeld 2013).', rhomboids_midtrap: 'Squeeze the shoulder blades together at the T (Oyama 2010).', quads_r: 'Lowers and drives the body out of the lunge (Farrokhi 2008).', glute_max_r: 'Extends the front hip on the way up.', infraspinatus: 'Turns the arms out and steadies the shoulders.', lat_deltoid: 'Helps hold the arms at shoulder height.', hamstrings_r: 'Help extend the hip.', adductors_r: 'Help extend the hip and steady the knee.', quads_l: 'Control the back knee.', core: 'Holds the trunk tall while the straps pull.', glute_med_r: 'Keeps the front knee over the foot.', calves: 'Balance on the front foot and the back ball of the foot.', spinal_extensors: 'Hold the trunk upright.', upper_traps: 'Steady the shoulder girdle; should not shrug.' },
  breathing: ['Breathe in as you lower into the lunge, breathe out as you drive up and open the arms.', 'About 1.4 s down, 1.3 s up with the fly, 1.4 s arms back'],
  rx: { sets: '2-3', reps: '8-12 per leg', tempo: '2-0-1-1', progression: 'Lean back further on the straps' },
  phases: [
    { id: 'setup', label: 'Split stance, arms long', end: 0.6, cue: 'Face the anchor, right foot forward, back heel up, handles in front with long arms, straps taut.', w: 0.15 },
    { id: 'lower', label: 'Lower into the lunge', end: 2.0, breath: 'inhale', cue: 'Breathe in and lower until the front knee is about 90 degrees; arms stay long.', w: 0.6 },
    { id: 'bottom', label: 'Bottom', end: 2.3, cue: 'Back knee just off the floor, trunk tall.', w: 0.65 },
    { id: 'rise', label: 'Drive up and fly', end: 3.6, breath: 'exhale', cue: 'Breathe out, drive through the front foot and open the straight arms out to the sides.', w: 1 },
    { id: 'hold', label: 'Hold the T', end: 4.0, cue: 'Squeeze the shoulder blades together.', w: 0.9 },
    { id: 'return', label: 'Arms back in front', end: 5.2, breath: 'inhale', cue: 'Bring the arms back in front under control.', w: 0.35 },
    { id: 'reset', label: 'Reset', end: 5.6, cue: 'Straps taut; repeat, then switch legs.', w: 0.15 },
  ],
  mistakes: [['Front knee caving in', 'Keep the knee over the middle of the foot.'], ['Bending the elbows into a row', 'Keep the arms long with a soft elbow.'], ['Shrugging during the fly', 'Shoulder blades back and down.'], ['Leaning forward into the straps', 'Stay tall and keep the straps taut.']],
  kin: [['Front knee', 'About 90 degrees at the bottom of the lunge (Farrokhi 2008)', ['farrokhi2008']], ['Arm angle', 'Arms opened in the transverse plane at shoulder height work the rear deltoids and mid-trapezius (Schoenfeld 2013, Oyama 2010)', ['schoenfeld2013', 'oyama2010']], ['Elbow flexion', 'Elbows nearly straight (standard technique)', []], ['Straps', 'Straps stay taut; each hand stays on its strap arc (geometry)', []], ['Tempo', 'About 1.5 s down, 1.3 s up with the fly (clinical opinion)', []]],
  safety: { cautions: ['Check the anchor and the straps before each set; anchor only to a sturdy bar.', 'Knee pain: shorten the lunge (clinical opinion).'], modify: ['Lunge without the fly, holding the straps for balance.'], regressions: ['Shallower lunge.'], progressions: ['Step forward into each lunge.'] },
  props: [],
  checks: { plantedContacts: ['leg_r', 'ball_l'], stillJoints: ['ankle_r', 'ankle_l'] },
});

const LF = LU.makeFamily({ toe: 6, half: 9 });
const FRONT = ENV('FR', 32), BACK = ENV('BK', -30), LEAN = ENV('LEAN', 0);
const SP = LF.split('r', FRONT, BACK, { backKneeY: ENV('BKY', 16), pitchTop: LEAN, pitchBottom: LEAN, kneeTop: ENV('KT', 22), backTop: ENV('BT', 34) });
const body = (f) => { const p = LF.pose(SP.at(f)); p.ch.sc_r = { protract: 4, elevate: 2 }; p.ch.sc_l = clone(p.ch.sc_r); return p; };
const contacts = LF.contacts;
const REACH = L.reach(ENV('RF', 16)) + 7.2, AZ = ENV('AZ', 14), BAR_Y = ENV('BY', 215);
const frame = (W) => { const u = unit(V.sub(W.neck_c7.p, W.pelvis.p)), n = unit(V.cross(u, [0, 0, 1])); return { u, n }; };
// n points out of the chest; the athlete faces +X (toward the anchor)
const Wb = L.fk(body(1), contacts), Wt = L.fk(body(0), contacts), Sb = Wb.shoulder_r.p, St = Wt.shoulder_r.p;
const fT = frame(Wt), DT = unit(V.add(V.scale(fT.n, -0.28), [0, 0, 0.96])), HT = V.add(St, V.scale(DT, REACH));
// fly sign check: n should point toward +X for an athlete facing +X
const nFace = fT.n[0] > 0 ? 1 : -1;
const DT2 = unit(V.add(V.scale(fT.n, 0.28 * nFace), [0, 0, 0.96])), HT2 = V.add(St, V.scale(DT2, REACH - ENV('RT', 2.5)));
const A = [r1(Sb[0] + ENV('AD', 75)), BAR_Y, AZ];
const Ls = V.len(V.sub(A, HT2));
const fwd = (W) => unit(V.sub(A, W.shoulder_r.p));
let guess = [[90, 90, 0, 8, 90], [80, 100, 0, 8, 0]], worst = 0, prevAx = null;
function key(f, s) { // f lunge depth, s: 0 arms forward .. 1 T
  const p = body(f), W = L.fk(p, contacts), S = W.shoulder_r.p, { n } = frame(W);
  const hint = V.add(V.scale([0, -1, 0], 1 - s), V.scale(DT2, s));
  const g = G.onSphere(A, Ls, S, REACH - ENV('RT', 2.5) * s, V.sub(hint, V.scale(unit(V.sub(S, A)), V.dot(hint, unit(V.sub(S, A))))));
  p.ch.sc_r = { protract: r1(6 - 18 * s), elevate: 2 }; p.ch.sc_l = clone(p.ch.sc_r);
  const q = G.armTo(p, g, { grip: 'handle', thumb: [0, 1, 0], wDir: 0.4, guesses: guess, mirror: true, contacts, extra: [(Wx, qq) => [(qq.ch.elbow_r.flex - 12) * 0.1, (prevAx == null ? 0 : (L.wrap(qq.ch.shoulder_r.axial - prevAx)) * ENV('AXW', 0.03))]] });
  if (process.env.DBG) console.log('key', r1(f), r1(s), q.__err, q.ch.elbow_r.flex, r1(V.len(V.sub(g, S))), JSON.stringify(q.ch.shoulder_r));
  worst = Math.max(worst, q.__err); delete q.__err; delete q.__cost; guess = [G.guessOf(q)]; prevAx = q.ch.shoulder_r.axial;
  return q;
}
const ease = (x) => x * x * (3 - 2 * x);
const poses = {}, keyframes = [];
const add = (t, name, f, s) => { if (!poses[name]) poses[name] = key(f, s); keyframes.push({ t: +t.toFixed(3), pose: name }); };
const ph = meta.timeline.phases.map((p) => p.end);
add(0, 'top', 0, 0); add(ph[0], 'top', 0, 0);
for (let i = 1; i <= 5; i++) add(ph[0] + (ph[1] - ph[0]) * i / 5, i === 5 ? 'bottom' : `d${i}`, ease(i / 5), 0);
add(ph[2], 'bottom', 1, 0);
for (let i = 1; i <= 8; i++) add(ph[2] + (ph[3] - ph[2]) * i / 8, i === 8 ? 'T' : `u${i}`, 1 - ease(i / 8), ease(i / 8));
add(ph[4], 'T', 0, 1);
for (let i = 1; i <= 6; i++) add(ph[4] + (ph[5] - ph[4]) * i / 6, i === 6 ? 'top' : `b${i}`, 0, 1 - ease(i / 6));
add(ph[6], 'top', 0, 0);
X14.wrapPoses(poses);
const ex = H.module_(meta, contacts, poses, keyframes);
const anchors = { r: A, l: [A[0], A[1], -A[2]] };
const tl = R.buildTimeline(ex), Ws = []; for (let i = 0; i <= 200; i++) Ws.push(R.evalPose(L.rig, tl.pose((i / 200) * ex.timeline.duration), contacts));
const tilt = { r: G.ringTiltFit(Ws, 'r', anchors.r), l: G.ringTiltFit(Ws, 'l', anchors.l) };
const PB = EQ.pullupBar({ x: A[0], height: BAR_Y + 1.6, width: 120 });
const rings = G.ringProps({ anchors, style: 'handle', tilt: { r: tilt.r.tilt, l: tilt.l.tilt } }); rings.forEach((r) => { r.params.swivel = true; });
ex.props = [PB.prop, ...rings, { id: 'ring_swivel', kind: 'rings', center: [0, 0, 0], size: [1, 1, 1], params: { role: 'swivel' } }];
const lp = { strap: [1e9, -1e9], clear: { d: 1e9 } };
Ws.forEach((W, i) => { for (const s of ['r', 'l']) { const st = G.strap(W, s, anchors[s]); lp.strap = [Math.min(lp.strap[0], st.len), Math.max(lp.strap[1], st.len)]; const c = G.strapClear(W, s, anchors[s]); if (c.d < lp.clear.d) lp.clear = { d: r1(c.d), id: c.id, i }; } });
const rep = LF.report(ex);
const Wbot = L.fk(poses.bottom, contacts), WT = L.fk(poses.T, contacts), Wtop = L.fk(poses.top, contacts);
const spread = (W) => Math.round(V.angle(V.sub(W.wrist_r.p, W.shoulder_r.p), V.sub(W.wrist_l.p, W.shoulder_l.p)));
const elbowMax = Math.max(...Object.values(poses).map((p) => p.ch.elbow_r.flex));
const set = H.setKin(ex);
set('Front knee', 'setup', `≈${Math.round(LU.kneeOf(Wtop, 'r'))}° in the split stance`); set('Front knee', 'peak', `≈${Math.round(LU.kneeOf(Wbot, 'r'))}° at the bottom; back knee ${r1(Wbot.knee_l.p[1])} cm off the floor`);
set('Arm angle', 'setup', `Arms long in front toward the anchor (${spread(Wtop)}° between them)`); set('Arm angle', 'peak', `Arms opened ${spread(WT)}° apart at the T`);
set('Elbow flexion', 'setup', '≈8° (soft elbows)'); set('Elbow flexion', 'peak', `At most ${Math.round(elbowMax)}°`);
set('Straps', 'setup', `One strap per hand, ${r1(Ls)} cm, anchors ${2 * AZ} cm apart, ${r1(A[0] - Sb[0])} cm in front of the shoulders`); set('Straps', 'peak', `Length held within ${r1(lp.strap[1] - lp.strap[0])} cm; at least ${lp.clear.d} cm off the body`);
set('Tempo', 'setup', 'Hold 0.6 s'); set('Tempo', 'peak', '1.4 s down, 0.3 s pause, 1.3 s up with the fly, 0.4 s hold, 1.2 s arms back');
const pk = F.fit(ex, 'kneeFlexion', 3);
console.log(`${ID}: wrote ${L.write(ex)} anchor ${A} Ls ${r1(Ls)} armErr ${worst} elbowMax ${elbowMax} spread ${spread(Wtop)}->${spread(WT)} nFace ${nFace} peak ${pk.toFixed(1)}\n  ${JSON.stringify(rep)} ${JSON.stringify(lp)} tilt ${JSON.stringify(tilt.r)}`);
const fails = [];
if (worst > 0.8) fails.push(`hands off their targets ${worst}`);
if (lp.strap[1] - lp.strap[0] > 1.5) fails.push(`straps change length ${r1(lp.strap[1] - lp.strap[0])}`);
if (lp.clear.d < 0) fails.push(`strap through the body ${lp.clear.id}`);
if (rep.slide > 0.05) fails.push('feet slide');
if (rep.floor < -0.5) fails.push('through the floor');
X14.finishChecks(ex, ID, rep);
F.fail(ID, fails);
