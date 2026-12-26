// Dumbbell Standing Hammer Curl to Press: standing tall, feet hip
// width (planted), knees soft, dumbbells at the sides with the palms facing in. (1) Hammer curl: the upper arms stay by the
// sides and the forearms curl the dumbbells to the front of the shoulders, palms in. (2) Press: keeping the neutral grip,
// both dumbbells press straight up to nearly straight arms; (3) lower to the shoulders; (4) uncurl to the sides. Arms keyed
// with b7-14 chain (upper-arm / forearm directions for the curl, wrist path for the press), right solved, left mirrored.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const B = require('./families/b7-14');
const meta = require('./meta/dumbbell-standing-hammer-curl-to-press.json');
const ID = meta.exercise.id;

const base = F.standing({ stance: 12, knee: 6 });
const ctc = base.contacts;
const lerp = (a, b, f) => a + (b - a) * f;
const IN = [0, 0, -1];
const UA0 = B.dirOf(8, 15), faAt = (th) => V.norm([Math.sin(th * B.D2R), -Math.cos(th * B.D2R), 0.05]);
const keys = [{ name: 'h0', ua: UA0, fa: faAt(12), palm: IN, sc: { protract: 2, elevate: 0 } }];
// (1) hammer curl: upper arm drifts a little forward, forearm sweeps up to about 140 degrees
const CURL = [45, 85, 120, 142];
CURL.forEach((th, i) => { const f = (i + 1) / CURL.length; keys.push({ name: `c${i + 1}`, ua: B.slerp(UA0, B.dirOf(80, 22), f), fa: faAt(th), palm: IN, sc: { protract: r1(2 + 2 * f), elevate: 0 } }); });
// (2) press: wrist from the curl top up to straight over the shoulder, palms in
let W0 = null;
for (let i = 1; i <= 4; i++) {
  const f = i / 4;
  keys.push({ name: `p${i}`, wrist: (S) => { if (!W0) { const ua = B.dirOf(80, 22); W0 = V.add(V.add(S, V.scale(ua, L.UA)), V.scale(faAt(142), L.FA)); } const top = V.add(S, [2, L.reach(8) * 0.999, 3]); const u = f * f * (3 - 2 * f) * 0.5 + f * 0.5; return [lerp(W0[0], top[0], u), lerp(W0[1], top[1], f), lerp(W0[2], top[2], u)]; },
    hint: B.slerp([1, -0.6, 0.2], [0.2, -0.3, 1], f), palm: IN, sc: { protract: r1(lerp(4, 8, f)), elevate: r1(lerp(0, 12, f * f)) } });
}
const { poses, err } = B.chain(base.pose, ctc, keys, { guess: { plane: 20, elev: 8, axial: 0, flex: 12, pron: 90 } });
poses.top = clone(poses.p4); poses.top.ch.elbow_r.flex = poses.top.ch.elbow_l.flex = r1(poses.p4.ch.elbow_r.flex + 2);
const kf = B.seqFrames(meta, [['setup', []], ['curl', ['c1', 'c2', 'c3', 'c4']], ['press', ['p1', 'p2', 'p3', 'p4']], ['top', ['top']], ['lower', ['p3', 'p2', 'p1', 'c4']], ['return', ['c3', 'c2', 'c1', 'h0']]], 'h0');
const ex = H.module_(meta, ctc, poses, kf);
ex.props = [B.dbProp('r'), B.dbProp('l')];
const Wh = L.fk(poses.h0, ctc), Wc = L.fk(poses.c4, ctc), Wp = L.fk(poses.p4, ctc);
B.kin(ex, {
  'Elbow flexion': [`${B.deg(B.elbowAng(Wh))} at the sides`, `${B.deg(B.elbowAng(Wc))} at the top of the curl, ${B.deg(B.elbowAng(Wp))} overhead`],
  'Shoulder elevation (press)': [`${B.deg(B.humElev(Wc))} (dumbbells at the shoulders)`, `${B.deg(B.humElev(Wp))} (overhead)`],
  Grip: ['Palms facing in', 'Palms facing in overhead'],
  Trunk: ['Upright, knees soft', 'Unchanged'],
  Tempo: ['Pause 0.5 s at the sides', 'Curl 1.3 s, press 1.3 s, 0.3 s overhead, lower 1.6 s, uncurl 1.4 s'],
});
B.fitMeasure(ex);
B.finish(ID, ex, { held: [{ side: 'r', grip: 'handle', size: [32, 12] }, { side: 'l', grip: 'handle', size: [32, 12] }], log: { err } });
