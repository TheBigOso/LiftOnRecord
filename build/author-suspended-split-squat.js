// Suspended Split Squat: a
// Bulgarian split squat with the rear foot in a suspension foot cradle: the athlete faces away from a pull-up bar, the
// top of the left foot (laces down) hangs in a cradle at about knee height behind, the right foot is planted about a leg
// length ahead, hands on the hips. Bend the front knee and drop the pelvis; the rear knee sinks toward the floor and the
// rear foot swings back on its strap; pause with the front thigh about parallel, then drive back up. Each key sets the
// pelvis drop and solves the rear hip and knee so the cradle stays on its strap sphere (gear-g3-bars.js cradlePoint); the
// front leg is planted (leg contact) and refitted with hips.js fitLeg; hands on the hips (lunge.js). Authored with the
// right leg in front; the player mirrors it.
const L = require('./lib');
const { V, r1, clone } = L;
const HP = require('./families/hips');
const X = require('./families/gear-g3-bars');
const K = require('./families/b7-18');
const EQ = require('./families/equip');
const { makeFamily } = require('./families/lunge');
const ID = 'suspended-split-squat';
const meta = require('./families/b8-49-meta').write(ID);
const ENV = (k, d) => +(process.env[k] ?? d);
const Z = 9, TOE = 6, DROP = ENV('DROP', 30), FX = ENV('FX', 28);
const st = L.POSES.standing({ stance: Z, toeOut: TOE }).pose;
const contacts = [HP.legC('r', { rot: HP.footQ(0, -TOE) })];
const FRONT = [FX, L.ANKLE_H, Z];
const LF = makeFamily({ toe: TOE, half: Z });
const Y0 = st.root.pos[1];
function body(f, rear) {
  let p = clone(st); delete p.ik;
  p.root.pos = [r1(ENV('X0', 0) + ENV('XS', 2) * f), r1(Y0 - ENV('TOP', 10) - DROP * f), 0]; p.root.rot = { pitch: r1(-3 - ENV('PT', 16) * f) };
  p.ch.spine_l5 = { rot: 0, flex: -2, latFlex: 0 }; p.ch.spine_t12 = { rot: 0, flex: 0, latFlex: 0 }; p.ch.spine_t6 = { rot: 0, flex: 1, latFlex: 0 };
  p.ch.neck_c7 = { rot: 0, flex: r1(4 + 4 * f) }; p.ch.head_c1 = { rot: 0, flex: r1(4 + 4 * f) };
  p.ik = { leg_r: { target: FRONT.slice(), weight: 1 } };
  p = LF.handsOnHips(p);
  p = HP.fitLeg(p, 'r', contacts[0], FRONT, { rot: 0 }); delete p.__cost;
  p.ch.hip_l = { flex: r1(rear.hip), abd: 0, rot: 0 }; p.ch.knee_l = { flex: r1(rear.knee) }; p.ch.ankle_l = { dorsi: -45 };
  return p;
}
// start: rear thigh a little behind vertical, knee bent so the cradle hangs at about knee height
const R0 = { hip: ENV('RH', -22), knee: ENV('RK', 82) };
const W0 = L.fk(body(0, R0), contacts), C0 = X.cradlePoint(W0, 'l');
const BAR = 215, anchor = [r1(C0[0] + ENV('AD', 6)), BAR, r1(C0[2])], Ls = V.len(V.sub(C0, anchor));
const anchors = { r: [anchor[0], anchor[1], -anchor[2]], l: anchor };
function key(f, prev) {
  const p = body(f, prev ? { hip: prev.ch.hip_l.flex, knee: prev.ch.knee_l.flex } : R0);
  const kneeT = R0.knee + ENV('KD', 22) * f;
  const s = L.solvePose(p, ['ch.hip_l.flex', 'ch.knee_l.flex'], [(W) => [(V.len(V.sub(X.cradlePoint(W, 'l'), anchor)) - Ls) * 4], (W, q) => [(q.ch.knee_l.flex - kneeT) * 0.05, Math.max(0, q.ch.knee_l.flex - 140) * 5, Math.max(0, -18 - q.ch.hip_l.flex) * 0 + Math.min(0, q.ch.hip_l.flex + 20) * 5]], { iters: 400, contacts });
  const q = s.pose; q.ch.hip_l.flex = r1(q.ch.hip_l.flex); q.ch.knee_l.flex = r1(q.ch.knee_l.flex); q.__cost = s.cost; return q;
}
const FS = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 1], poses = {}, costs = [];
let prev = null;
FS.forEach((f, i) => { const q = key(f, prev); costs.push(+q.__cost.toFixed(3)); delete q.__cost; poses[`p${i}`] = q; prev = q; });
K.wrapAll(poses);
const kf = K.downUp(meta, FS, ['lower', 'bottom', 'rise']);
const ex = HP.module_(meta, contacts, poses, kf.keyframes);
const bar = EQ.pullupBar({ x: anchor[0], height: BAR, width: 120 });
ex.props = [bar.prop, ...X.cradleProps(anchors).filter((p) => p.id === 'cradle_l')];
const tl = L.R.buildTimeline(ex), Ws = [];
for (let i = 0; i <= 160; i++) Ws.push(L.R.evalPose(L.rig, tl.pose((i / 160) * kf.D), contacts));
const cl = X.cradleLoop(Ws, anchors, Ls);
let len = [1e9, -1e9], clr = { d: 1e9 };
Ws.forEach((W) => { const c = X.cradlePoint(W, 'l'), l = V.len(V.sub(c, anchor)); len = [Math.min(len[0], l), Math.max(len[1], l)]; const s = EQ.segmentClear(W, anchor, c, 1.2, { skip: /^(foot|toe|shank|calf)_l$/, n: 16 }); if (s.d < clr.d) clr = { d: r1(s.d), id: s.id }; });
const rep = HP.loopReport(ex, { planted: ['leg_r'] });
const N = FS.length - 1, Wt = L.fk(poses[`p${N}`], contacts);
const set = HP.setKin(ex);
set('Front knee flexion', 'setup', `≈${Math.round(HP.kneeOf(W0, 'r'))}°`); set('Front knee flexion', 'peak', `≈${Math.round(HP.kneeOf(Wt, 'r'))}° at the bottom`);
set('Stance', 'setup', `Front ankle ${FX} cm ahead; rear cradle ${r1(C0[0])} cm (behind) at ${r1(C0[1])} cm high`); set('Stance', 'peak', `Front shin ${Math.round(L.V.angle(L.V.sub(Wt.knee_r.p, Wt.ankle_r.p), [0, 1, 0]))}° from vertical`);
set('Rear foot', 'setup', `Strap ${r1(Ls)} cm from a bar ${BAR} cm up`); set('Rear foot', 'peak', `Cradle swings ${r1(C0[0] - X.cradlePoint(Wt, 'l')[0])} cm back; rear knee ${r1(Wt.knee_l.p[1])} cm off the floor`);
set('Trunk inclination', 'setup', `${Math.round(-poses.p0.root.rot.pitch)}° forward`); set('Trunk inclination', 'peak', `${Math.round(-poses[`p${N}`].root.rot.pitch)}° forward`);
set('Tempo', 'setup', `Stand ${kf.t0} s`); set('Tempo', 'peak', `${r1(kf.t1 - kf.t0)} s down, ${r1(kf.t2 - kf.t1)} s pause, ${r1(kf.t3 - kf.t2)} s up`);
K.measureFit(ex, 'kneeFlexion', 6);
const fails = [];
if (len[1] - len[0] > 1.5) fails.push(`strap changes length ${len.map(r1)}`);
if (clr.d < 0) fails.push(`strap through the body ${JSON.stringify(clr)}`);
if (rep.slide > 0.05) fails.push(`front foot slides ${rep.slide}`);
if (rep.floor < -0.5) fails.push(`floor ${JSON.stringify(rep.floorAt)}`);
if (Math.max(...costs) > 0.5) fails.push(`keys not solved ${costs}`);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ costs, anchor, Ls: r1(Ls), len: len.map(r1), clr, rep: { floor: rep.floor, at: rep.floorAt, slide: rep.slide }, kneeF: Math.round(HP.kneeOf(Wt, 'r')), rearKneeY: r1(Wt.knee_l.p[1]), rear: [poses.p0.ch.hip_l, poses.p0.ch.knee_l, poses[`p${N}`].ch.hip_l, poses[`p${N}`].ch.knee_l], c0: C0.map(r1) })}`);
K.report(ID, fails);
