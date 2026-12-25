// Triceps Press (low bar position):
// a bodyweight triceps extension on a low bar. Hands overhand about 30 cm apart on top of a bar at 95 cm, body
// straight and inclined on the balls of the feet, arms straight and roughly perpendicular to the body. Bend only the
// elbows (pointing down toward the floor) so the head lowers toward the hands at the bar, then press back to straight
// arms. The body stays straight and turns about the toes; the hands stay planted (arm contacts, palm down, fingers over
// the bar). Bilateral. Body solve from author-bodyweight-triceps-extension-from-plank-position.js.
const F = require('./families/b7-29');
const { L, V, Q, r1, clone, H } = F;
const EQ = require('./families/equip');
const D = require('./families/dumbbell');
const E = (k, v) => +(process.env[k] ?? v);

const meta = F.meta({
  id: 'triceps-press-low-bar-position', name: 'Triceps Press (low bar position)', url: '',
  aliases: ['Bodyweight triceps extension on a bar', 'Bar skull crusher (bodyweight)', 'Low bar triceps press'],
  bodyPart: 'Upper arms (triceps)', secondary: ['Core', 'Shoulders'], equipment: ['Low bar (Smith or rack bar at hip height)', 'Body weight'],
  difficulty: 'Intermediate', mechanics: 'Isolation (elbow extension under body weight)', plane: 'Sagittal', laterality: 'Bilateral', side: 'bilateral',
  muscles: { target: ['triceps*'], synergist: ['ant_deltoid*'], stabilizer: ['core', 'lats*', 'serratus*', 'forearm_flexors*', 'glute_max*'] },
  notes: { 'triceps*': 'Straighten the elbows against body weight; the long head works hard with the arms in front of the body (Boehler 2011, extension exercises).', 'ant_deltoid*': 'Hold the upper arms in place in front of the body.', core: 'Keeps the body one straight line from the heels to the head (clinical opinion).', 'lats*': 'Steady the upper arms.', 'serratus*': 'Keep the shoulder blades on the rib cage.', 'forearm_flexors*': 'Grip the bar.', 'glute_max*': 'Stop the hips sagging.' },
  breathing: ['Breathe in as the head lowers, breathe out as you press back up.', 'About 2 s down, 1 s up'],
  rx: ['3', '8-15', '2-0-1-0', '2 times a week', 'Lower bar (more body weight), then feet further back'],
  phases: [['setup', 'Arms straight', 0, 0.6, 'natural', 0.3, 'Hands on the bar about 30 cm apart, body straight on the balls of the feet, arms straight in front.'],
    ['lower', 'Lower', 0.6, 2.4, 'inhale', 0.8, 'Bend only the elbows and let the head drop toward the hands at the bar; body stays straight.'],
    ['bottom', 'Bottom', 2.4, 2.7, 'hold', 1, 'Forehead near the bar, elbows pointing at the floor.'],
    ['press', 'Press', 2.7, 3.8, 'exhale', 1, 'Press through the palms until the arms are straight.'],
    ['reset', 'Reset', 3.8, 4.4, 'natural', 0.3, 'Arms straight, body long; repeat.']],
  mistakes: [['Hips sagging or piking', 'Squeeze the glutes and keep one straight line.'], ['Moving at the shoulders (turning it into a push-up)', 'Keep the upper arms still and bend only the elbows.'], ['Elbows flaring out', 'Point the elbows down toward the floor.']],
  kin: [['Elbow flexion', 'From straight to about 90-110 degrees (clinical opinion)'], ['Body line', 'Straight from heels to head; the body turns about the toes (clinical opinion)'], ['Head', 'Lowers toward the bar (clinical opinion)'], ['Tempo', 'About 2 s down and 1 s up (clinical opinion)']],
  sources: ['boehler2011'],
  safety: { cautions: ['Lock the bar in the rack or Smith hooks so it cannot move.', 'Elbow pain: raise the bar or shorten the range.'], modify: ['Higher bar.', 'Feet closer to the bar.'], regressions: ['Bench triceps extension (bodyweight, hands on a bench).', 'Cable pushdown.'], progressions: ['Lower bar.', 'Bodyweight triceps extension from the plank position.'] },
  camera: 'side', cameraOver: { side: { yaw: -10, pitch: 6, label: 'Side' } }, planted: ['arm_r', 'arm_l'], props: [],
});

const BH = E('BH', 95), HZ = 15, TILT = 20;
const P = L.POSES.plank();
const base = clone(P.pose); delete base.ik;
const W0 = L.fk(base), TOE = V.add(W0.toe_r.p, [0, r1(0.3 - L.shapeMinY(W0).y), 0]);
const bodyAt = (y, prot) => {
  const p = clone(base); p.ch.sc_r = { protract: prot, elevate: 0 }; p.ch.sc_l = clone(p.ch.sc_r);
  const q = L.solvePose(p, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [L.obj.at('toe_r', TOE, 4), L.obj.atY('shoulder_r', y, 3), L.obj.reg('root.rot.pitch', base.root.rot.pitch, 0.01)], { iters: 300 }).pose;
  const dp = q.root.rot.pitch - base.root.rot.pitch;
  for (const s of ['r', 'l']) q.ch[`ankle_${s}`] = { dorsi: r1(Math.max(-74, Math.min(34, base.ch[`ankle_${s}`].dorsi - dp))) };
  return L.solvePose(q, ['root.pos.0', 'root.pos.1'], [L.obj.at('toe_r', TOE, 4)], { iters: 100 }).pose;
};
// hands on top of the bar: palm down, fingers forward over it (bar along Z)
const handQ = (sd) => { let q = Q.mul(Q.axis([0, 0, 1], -TILT), Q.fromBasis([0, -1, 0], [-1, 0, 0], [0, 0, -1])); if (sd === 'l') q = Q.mirrorZ(q); return q; };
// top: arms straight and perpendicular to the body, reaching the bar top (bisection on the shoulder height)
const reachTop = L.reach(8);
// arm direction: the front (ventral) normal of the straight body turned ARM_A degrees toward the head
const ARM_A = E('ARM_A', 25);
const armEnd = (y) => { const W = L.fk(bodyAt(y, 6)), S = W.shoulder_r.p, up = V.norm(V.sub(W.neck_c7.p, W.pelvis.p)), n = V.norm([up[1], -up[0], 0]), a = ARM_A * Math.PI / 180; return V.add(S, V.scale(V.add(V.scale(n, Math.cos(a)), V.scale(up, Math.sin(a))), reachTop)); };
const gripOff = (sd) => Q.rot(handQ(sd), D.GRIP.bar.off);
let lo = BH - 20, hi = 160;
for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, w = armEnd(m); if (w[1] + gripOff('r')[1] < BH) lo = m; else hi = m; } // grip centre (wrist + off) at the bar height
const yTop0 = r1(lo), wTop = armEnd(yTop0), BX = r1(wTop[0] + gripOff('r')[0]);
const bar = EQ.pullupBar({ x: BX, height: BH, width: 130, id: 'low_bar' });
const yTop = r1(yTop0 - E('DROP', 0.3));
const HAND = {}, contacts = [];
for (const sd of ['r', 'l']) {
  const c = [BX, BH, sd === 'r' ? HZ : -HZ];
  HAND[sd] = V.sub(c, gripOff(sd)).map(r1);
  contacts.push(Object.assign(L.handContact(sd), { label: `${sd === 'r' ? 'Right' : 'Left'} hand (bar)`, pole: [-0.4, -1, sd === 'r' ? 0.15 : -0.15], handRot: handQ(sd).map((v) => +v.toFixed(6)) }));
}
const GUESS = (s) => [{ [`shoulder_${s}`]: { plane: 90, elev: 70, axial: 0 }, [`elbow_${s}`]: { flex: 10 }, [`wrist_${s}`]: { pron: 0, flex: -50, dev: 0 } }, { [`shoulder_${s}`]: { plane: 90, elev: 100, axial: 0 }, [`elbow_${s}`]: { flex: 100 }, [`wrist_${s}`]: { pron: 0, flex: -10, dev: 0 } }, { [`shoulder_${s}`]: { plane: 80, elev: 130, axial: 0 }, [`elbow_${s}`]: { flex: 110 }, [`wrist_${s}`]: { pron: 0, flex: -20, dev: 0 } }];
const elb = (W) => 180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p));
const keyAtY = (y, prot) => {
  let q = bodyAt(y, prot);
  for (const s of ['r', 'l']) { q = H.fitArm(q, s, contacts.find((c) => c.id === `arm_${s}`), HAND[s], GUESS(s)); q[`__c${s}`] = q.__cost; delete q.__cost; }
  q.ik = { arm_r: { target: HAND.r.slice(), weight: 1 }, arm_l: { target: HAND.l.slice(), weight: 1 } };
  return q;
};
// bottom: elbows bent to BOT degrees (bisection on the shoulder height, IK elbow)
const BOT = E('BOT', 94);
let yBot = yTop;
const elbAt = (y) => { const q = bodyAt(y, 2); q.ik = { arm_r: { target: HAND.r, weight: 1 } }; return elb(L.fk(q, contacts)); };
while (yBot > 20 && elbAt(yBot) < BOT) yBot = r1(yBot - 0.5);
if (process.env.DBG) for (let y = yTop; y > 20; y -= 5) console.log('y', r1(y), r1(elbAt(y)));
const ease = (x) => x * x * (3 - 2 * x);
const key = (f) => keyAtY(r1(yTop + (yBot - yTop) * f), r1(6 - 4 * f));
const poses = { top: key(0), d1: key(ease(0.25)), d2: key(ease(0.5)), d3: key(ease(0.75)), bottom: key(1), bottomHold: key(0.985) };
const costs = Object.values(poses).map((p) => Math.max(p.__cr, p.__cl)); Object.values(poses).forEach((p) => { delete p.__cr; delete p.__cl; });
const keyframes = F.keys([['top', 0], ['top', 0.6], ['d1', 1.05], ['d2', 1.5], ['d3', 1.95], ['bottom', 2.4], ['bottomHold', 2.55], ['bottom', 2.7], ['d3', 2.98], ['d2', 3.25], ['d1', 3.52], ['top', 3.8], ['top', 4.4]]);
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [bar.prop];
const BAR_A = [BX, BH, -65], BAR_B = [BX, BH, 65];
const rep = F.CA.scan(ex, { bar: (W) => EQ.segmentClear(W, BAR_A, BAR_B, bar.bar.r, { skip: /^(hand|thumb|forearm)_/, n: 26 }).d, toe: (W) => V.len(V.sub(W.toe_r.p, TOE)) });
const Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts);
const headY = (W) => Math.max(...['head', 'hair'].map((id) => W.head_c1.p[1]));
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Elbow flexion', 'setup', `${d(elb(Wt))} (arms long)`); set('Elbow flexion', 'peak', `${d(elb(Wb))} at the bottom`);
set('Body line', 'setup', `Straight, on the balls of the feet; shoulders ${Math.round(yTop)} cm up, bar ${BH} cm`); set('Body line', 'peak', `Unchanged; the body turns about the toes (shoulders ${Math.round(yBot)} cm up)`);
const hd = (W) => `head joint ${r1(Math.abs(W.head_c1.p[1] - BH))} cm ${W.head_c1.p[1] > BH ? 'above' : 'below'} the bar height, ${r1(BX - W.head_c1.p[0])} cm behind it`;
set('Head', 'setup', hd(Wt)); set('Head', 'peak', hd(Wb));
set('Tempo', 'setup', 'Arms straight 0.6 s'); set('Tempo', 'peak', '1.8 s down, 0.3 s pause, 1.1 s up');
F.finish(ex, rep, { measure: 'trunkFlexion', extra: [rep.bar[0] < 0.3 && `body into the bar ${rep.bar[0]}`, rep.toe[1] > 1 && `toes slide ${rep.toe[1]}`, Math.max(...costs) > 2 && `arm fit ${Math.max(...costs)}`] });
console.log('  yTop', yTop, 'yBot', yBot, 'BX', BX, 'elbow', r1(elb(Wt)), r1(elb(Wb)), 'costs', costs.map((c) => +c.toFixed(2)), 'pitch', poses.top.root.rot.pitch);
