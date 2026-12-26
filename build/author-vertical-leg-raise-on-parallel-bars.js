// Vertical Leg Raise (on parallel bars):
// support position on a dip station, arms straight, hands on the parallel bars (neutral grip), shoulders
// pressed down, body hanging straight with the feet off the floor. Raise the straight legs together to about horizontal
// (the pelvis tilting back a little at the top), pause, lower under control without swinging. Bilateral. Dip station and
// bar hands from the gear pack (gear-benches dipStation / dipHands, as g3-benches dips); the upper trunk is held still
// (root solved so T6 keeps its place as the pelvis tilts), hands planted (arm contacts, channels fitted each key).
const L = require('./lib');
const { R, V, r1, clone } = L;
const GB = require('./families/gear-benches');
const H = require('./families/hips');
const F = require('./families/b7-35');
const meta = require('./meta/vertical-leg-raise-on-parallel-bars.json');

const params = { barH: 125, gap: 52 };
const ds = GB.dipStation({ x: 0, params });
const hands = GB.dipHands(ds, { x: 0, tilt: 35, pole: 0.5 });
const HAND = { r: hands.r.wrist, l: hands.l.wrist };
const contacts = [hands.r.contact, hands.l.contact];
const SC = { protract: -4, elevate: -6 };
const base0 = (() => {
  const p = L.POSES.standing().pose; delete p.ik;
  Object.assign(p.ch, { spine_l5: { rot: 0, flex: 0, latFlex: 0 }, spine_t12: { rot: 0, flex: 0, latFlex: 0 }, spine_t6: { rot: 0, flex: 0, latFlex: 0 }, neck_c7: { rot: 0, flex: 3 }, head_c1: { rot: 0, flex: 3 },
    sc_r: clone(SC), sc_l: clone(SC), hip_r: { flex: 2, abd: 1, rot: 0 }, hip_l: { flex: 2, abd: 1, rot: 0 }, knee_r: { flex: 4 }, knee_l: { flex: 4 }, ankle_r: { dorsi: -25 }, ankle_l: { dorsi: -25 } });
  p.root.rot = { pitch: 0 };
  return p;
})();
// support height: shoulders over the hands with the elbows about 6 degrees from straight
const fitRoot = (shY) => L.solvePose(base0, ['root.pos.0', 'root.pos.1'], [(W) => [(W.shoulder_r.p[0] - HAND.r[0] - 1) * 3, (W.shoulder_r.p[1] - shY) * 3]], { iters: 200 }).pose;
let lo = HAND.r[1] + 20, hi = HAND.r[1] + 70, shY = 0;
for (let i = 0; i < 40; i++) { shY = (lo + hi) / 2; const W = L.fk(fitRoot(shY)); if (V.len(V.sub(W.shoulder_r.p, HAND.r)) > L.reach(6)) hi = shY; else lo = shY; }
const base = fitRoot(shY);
const T6 = L.fk(base).spine_t6.p.slice();
const GUESS = (s) => [{ [`shoulder_${s}`]: { plane: 0, elev: 5, axial: 0 }, [`elbow_${s}`]: { flex: 6 }, [`wrist_${s}`]: { pron: 90, flex: -30, dev: 0 } }, { [`shoulder_${s}`]: { plane: 30, elev: 10, axial: 30 }, [`elbow_${s}`]: { flex: 6 }, [`wrist_${s}`]: { pron: 60, flex: -30, dev: 0 } }];
function key(thigh, tilt) {
  const q = clone(base);
  q.root.rot.pitch = r1(tilt);
  q.ch.spine_l5.flex = r1(tilt * 0.6); q.ch.spine_t12.flex = r1(tilt * 0.4);
  for (const sd of ['r', 'l']) { q.ch[`hip_${sd}`].flex = r1(thigh - tilt); q.ch[`knee_${sd}`].flex = r1(4 + 2 * Math.sin(Math.PI * thigh / 90)); q.ch[`ankle_${sd}`].dorsi = r1(-25 + thigh / 9); }
  let s2 = L.solvePose(q, ['root.pos.0', 'root.pos.1'], [L.obj.at('spine_t6', T6, 3)]).pose;
  s2.ik = { arm_r: { target: HAND.r, weight: 1 }, arm_l: { target: HAND.l, weight: 1 } };
  for (const sd of ['r', 'l']) { s2 = H.fitArm(s2, sd, contacts.find((c) => c.id === `arm_${sd}`), HAND[sd], GUESS(sd)); s2[`__c${sd}`] = s2.__cost; delete s2.__cost; }
  return s2;
}
const TOP = 90, TILT = 12;
const K = (f) => key(2 + (TOP - 2) * f, TILT * f * f);
const poses = { hang: K(0), r1: K(0.3), r2: K(0.6), r3: K(0.85), top: K(1), topHold: K(0.985) };
const costs = Object.values(poses).map((p) => Math.max(p.__cr, p.__cl)); Object.values(poses).forEach((p) => { delete p.__cr; delete p.__cl; });
const keyframes = [[0, 'hang'], [0.8, 'hang'], [1.25, 'r1'], [1.7, 'r2'], [2.05, 'r3'], [2.4, 'top'], [3.0, 'topHold'], [3.5, 'r3'], [3.95, 'r2'], [4.45, 'r1'], [5.0, 'hang'], [5.6, 'hang']];
const ex = F.mod(meta, poses, F.kf(keyframes), contacts);
ex.props = [ds.prop];
F.setMeasure(ex, 'hipFlexion', 3, 3);
const pr = { body: { d: 1e9 }, feet: 1e9, t6: 0 };
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l'], probe: (W, pz, tt) => {
  const b = GB.bodyClear(W, ds, { skip: /^(hand_|thumb_|forearm_)/ }); if (b.d < pr.body.d) pr.body = Object.assign(b, { t: +tt.toFixed(2) });
  pr.feet = Math.min(pr.feet, L.shapeMinY(W).y); pr.t6 = Math.max(pr.t6, V.len(V.sub(W.spine_t6.p, T6)));
} });
const lim = require('./families/core-a').scan(ex).limits;
const Wh = L.fk(poses.hang, contacts), Wt = L.fk(poses.top, contacts);
const legAng = (W) => V.angle(V.sub(W.ankle_r.p, W.hip_r.p), [0, -1, 0]);
const el = (W) => 180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p));
F.setKin(ex, 'Hip flexion', `${F.deg(poses.hang.ch.hip_r.flex)} (legs hanging)`, `${F.deg(poses.top.ch.hip_r.flex)} with ${F.deg(TILT)} posterior pelvic tilt; legs ${F.deg(legAng(Wt))} from hanging`);
F.setKin(ex, 'Knee', `${F.deg(poses.hang.ch.knee_r.flex)} (straight)`, 'Straight throughout');
F.setKin(ex, 'Support', `Arms straight (elbows ${F.deg(el(Wh))}), hands on bars ${params.barH} cm high, ${params.gap} cm apart`, `Upper trunk still (moves ≤${r1(pr.t6)} cm); feet ${r1(pr.feet)} cm or more off the floor`);
F.setKin(ex, 'Tempo', 'Support 0.8 s', '1.6 s up, 0.6 s pause, 2.6 s down');
console.log('  shY', r1(shY), 'armFit', Math.max(...costs).toExponential(1), 'body', JSON.stringify(pr.body));
F.report('vertical-leg-raise-on-parallel-bars', ex, { floor: rep.floor, slide: rep.slide, still: 0, limits: lim }, [pr.feet < 2 && 'feet near the floor', pr.body.d < -0.5 && 'body into the station', Math.max(...costs) > 2 && 'arm fit']);
