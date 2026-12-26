// Russian Twist Chop: seated on
// the mat, knees bent, feet flat (planted), trunk leaned back about 45 degrees, hands clasped with the arms long. Chop
// diagonally: the clasped hands start high beside the left shoulder (trunk turned left) and sweep down across the body
// to beside the right hip (trunk turned right), back up, then the mirror chop from high right to low left. Pelvis and
// feet still. Bilateral. Seated base from family b7-35 seatedLean (author-russian-twist.js set-up); arms solved onto a
// clasp point in the upper-chest frame.
const L = require('./lib');
const { V } = L;
const CA = require('./families/core-a');
const F = require('./families/b7-35');
const meta = require('./meta/russian-twist-chop.json');

const S = F.seatedLean({ lean: 45, knee: 95 });
const mid = S.clasp(S.base, { d: 42, a: 0, h: -8, flex: 12 });
const G = { r: F.armOf(mid, 'r'), l: F.armOf(mid, 'l') };
// u: -1 high on the left ... +1 low on the right (trunk turn, extra hand travel, clasp height)
function chop(u, mirror) {
  const sg = mirror ? -1 : 1, th = 42 * u * sg, h = -8 - 20 * u, d = 42 - 6 * Math.abs(u);
  return S.clasp(S.turn(S.base, th, { lat: 5 * u * sg }), { d, a: 16 * u * sg, h, flex: 12, guess: G });
}
const US = [-1, -0.5, 0, 0.5, 1];
const poses = { mid };
US.forEach((u, i) => { poses[`a${i}`] = chop(u, false); poses[`b${i}`] = chop(u, true); });
const keyframes = [[0, 'mid'], [0.6, 'mid'], [1.4, 'a0'], [1.7, 'a0'], [2.1, 'a1'], [2.45, 'a2'], [2.8, 'a3'], [3.15, 'a4'], [3.5, 'a4'], [4.0, 'a3'], [4.4, 'a2'], [4.8, 'a1'], [5.2, 'a0'],
  [5.8, 'mid'], [6.6, 'b0'], [6.9, 'b0'], [7.3, 'b1'], [7.65, 'b2'], [8.0, 'b3'], [8.35, 'b4'], [8.7, 'b4'], [9.2, 'b3'], [9.6, 'b2'], [10.0, 'b1'], [10.4, 'b0'], [11.0, 'mid'], [11.4, 'mid']];
const ex = F.mod(meta, poses, F.kf(keyframes), S.contacts);
F.setMeasure(ex, 'trunkFlexion', 2, 2);
const rep = CA.scan(ex, { handsGap: (W) => V.len(V.sub(W.wrist_r.p, W.wrist_l.p)), handY: (W) => W.wrist_r.p[1] });
const Wh = L.fk(poses.a0, S.contacts), Wl = L.fk(poses.a4, S.contacts), p4 = poses.a4, rot = p4.ch.spine_l5.rot + p4.ch.spine_t12.rot + p4.ch.spine_t6.rot;
F.setKin(ex, 'Trunk rotation', `${F.deg(rot)} to the left at the high point`, `${F.deg(rot)} to the right at the low point (and the mirror chop)`);
F.setKin(ex, 'Hand path', `Clasped hands ${Math.round(Wh.wrist_r.p[1])} cm above the floor beside the left shoulder`, `${Math.round(Wl.wrist_r.p[1])} cm above the floor beside the right hip`);
F.setKin(ex, 'Trunk lean', `${F.deg(V.angle(V.sub(Wh.neck_c7.p, Wh.pelvis.p), [0, 1, 0]))} back from vertical`, 'Held; pelvis and feet still');
F.setKin(ex, 'Tempo', 'Sit 0.6 s', 'About 1.5 s down the diagonal, 2 s back up, one chop each way');
F.report('russian-twist-chop', ex, rep, [rep.handsGap[1] > 9 && 'hands come apart', rep.handY[0] < 4 && 'hands into the floor']);
