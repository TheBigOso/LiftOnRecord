// Side Plank Twist Arm Delt Raise:
// forearm side plank, right side down (the player mirrors). The hips lift into one straight line with the top (left) hand
// on the hip; the chest then turns toward the floor while the top arm threads under the body (reach-through), and turns
// back open as the arm sweeps up to point straight at the ceiling (a raise through the deltoid), twice; then the hand goes
// back to the hip and the hips lower. Contacts: right forearm (wrist IK target, elbow kept on its mat point by the root
// solve) and both feet. The twist is spine rotation (mostly thoracic); the root solve re-places the body for every key.
const F = require('./families/b7-38');
const { L, V, Q, r1, clone } = F;
const meta = require('./meta/side-plank-twist-arm-delt-raise.json');

const S = F.sidePlank({ feet: 'stack' });
const ph = F.phaseEnds(meta);
const TW = +(process.env.TW || 40), OPEN = +(process.env.OPEN || -12);
function twist(rot, arm) {
  const start = clone(S.hold); F.spineSet(start, { rot });
  start.ch.neck_c7 = { rot: 0, flex: r1(-rot * 0.3) }; start.ch.head_c1 = { rot: 0, flex: r1(-rot * 0.2) };
  let p = S.key(S.holdK, start);
  if (!arm) return p;
  const W = L.fk(p, S.contacts);
  const out = F.armTo(p, 'l', arm.target(W), Object.assign({ elbow: 8, elbowW: 0.03 }, arm.opt || {}));
  delete out.__cost; return out;
}
// thread: hand under the chest, just in front of the support upper arm, about 16 cm above the mat
const thread = twist(TW, { target: (W) => [W.shoulder_r.p[0] + 14, 16, W.shoulder_r.p[2] + 4], opt: { guess: [{ plane: 100, elev: 100, axial: 0, elbow: 10 }, { plane: 130, elev: 80, axial: 30, elbow: 20 }] } });
const mid = twist(TW * 0.3, { target: (W) => V.add(W.shoulder_l.p, [4, -6, L.reach(8) * 0.98]), opt: { guess: [{ plane: 90, elev: 90, axial: 0, elbow: 8 }] } });
const raise = twist(OPEN, { target: (W) => V.add(W.shoulder_l.p, [0, L.reach(6), 0]), opt: { palm: [0, 0, 1], guess: [{ plane: 0, elev: 90, axial: 0, elbow: 6 }, { plane: 90, elev: 90, axial: 0, elbow: 6 }] } });
// between the reach under and the forward reach: wrist halfway along, lifted clear of the mat and the chest
const Wth = L.fk(thread, S.contacts), Wmid = L.fk(mid, S.contacts);
const tm = twist(TW * 0.65, { target: () => V.add(V.scale(V.add(Wth.wrist_l.p, Wmid.wrist_l.p), 0.5), [0, 8, 6]), opt: { ref: F.armOf(thread, 'l'), refW: 0.005, guess: [F.armOf(thread, 'l'), F.armOf(mid, 'l')] } });
const N = 12, lift = [];
for (let i = 1; i < N; i++) lift.push(S.between(F.ease(i / N)));
const list = [[0, 'setup', S.setup], [ph.setup, 'setup']];
lift.forEach((p, i) => list.push([ph.setup + (ph.lift - ph.setup) * (i + 1) / N, `lift${i + 1}`, p]));
list.push([ph.lift, 'hold', S.hold]);
const go = (a, b) => [[a + (b - a) * 0.3, 'tm', tm], [a + (b - a) * 0.55, 'mid', mid], [b, 'raise', raise]];
const back = (a, b) => [[a + (b - a) * 0.4, 'mid', mid], [a + (b - a) * 0.7, 'tm', tm], [b, 'thread', thread]];
list.push(...back(ph.lift, ph.thread), ...go(ph.thread, ph.raise), ...back(ph.raise, ph.thread2), ...go(ph.thread2, ph.raise2));
list.push([ph.back, 'hold']);
for (let i = N - 1; i >= 1; i--) list.push([ph.back + (ph.lower - ph.back) * (N - i) / N, `lift${i}`]);
list.push([ph.lower, 'setup'], [ph.rest, 'setup']);
const { poses, keyframes } = F.timeline(list);
const ex = F.H.module_(meta, S.contacts, poses, keyframes);
const sw = F.P.sweep(ex, [{ joint: 'elbow_r', p: S.E }]);
// top arm clearance from the trunk and the support arm
const G = require('./families/b6-20');
const ARM = ['forearm_l', 'hand_l'], BODY = ['chest', 'ribcage', 'abdomen', 'pelvis', 'upperarm_r', 'forearm_r', 'thigh_r', 'thigh_l'];
const gaps = Object.fromEntries(['thread', 'mid', 'raise'].map((n) => [n, G.shapeGap(L.fk(poses[n], S.contacts), ARM, BODY)]));
const W = (n) => L.fk(poses[n], S.contacts), Wt = W('thread'), Wr = W('raise'), Wh = W('hold');
const line = (Wx) => { const mid2 = (a, b) => V.scale(V.add(Wx[a].p, Wx[b].p), 0.5); return V.angle(V.sub(mid2('shoulder_r', 'shoulder_l'), Wx.pelvis.p), V.sub(Wx.pelvis.p, mid2('ankle_r', 'ankle_l'))); };
const chest = (Wx) => { const a = Q.rot(Wx.spine_t6.q, [1, 0, 0]); return Math.asin(-a[1]) / L.R.DEG; };
const set = F.H.setKin(ex);
set('Body line', 'setup', 'Hips on the mat, trunk side-bent toward the ceiling'); set('Body line', 'peak', `${F.deg(line(Wh))} off straight in the hold; ${F.deg(line(Wt))} with the reach under`);
set('Support', 'setup', 'Elbow on the mat under the shoulder, forearm pointing forward'); set('Support', 'peak', `Unchanged (elbow drift ${sw.drift} cm)`);
set('Trunk rotation', 'setup', `Chest facing forward (${F.deg(chest(Wh))} toward the floor)`); set('Trunk rotation', 'peak', `Chest turns ${F.deg(chest(Wt))} toward the floor on the reach under, ${F.deg(-chest(Wr))} open at the top`);
set('Top arm', 'setup', 'Hand on the hip'); set('Top arm', 'peak', `Hand ${r1(Wt.wrist_l.p[1])} cm above the mat under the body; then ${F.deg(V.angle(V.sub(Wr.wrist_l.p, Wr.shoulder_l.p), [0, 1, 0]))} from vertical at the top`);
set('Tempo', 'setup', `${ph.setup} s resting`); set('Tempo', 'peak', '1.2 s lift; two reaches of 1.1 s under and 1.2 s up; 0.7 s hand to hip, 1 s lower');
F.finish(ex, 'side-plank-twist-arm-delt-raise', { measure: 'rootTravel', bad: [sw.drift > 0.4 && `elbow drifts ${sw.drift}`, ...Object.entries(gaps).filter(([, g]) => g.d < -0.8).map(([n, g]) => `${n}: arm into body ${JSON.stringify(g)}`)] });
console.log('  gaps', JSON.stringify(gaps), 'drift', sw.drift, 'thread wrist', Wt.wrist_l.p.map(r1), 'raise', poses.raise.ch.shoulder_l, poses.raise.ch.elbow_l);
