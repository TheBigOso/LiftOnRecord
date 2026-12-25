// Sitting Opposite Tap: seated on
// the mat, knees bent about 118 degrees with the feet flat (planted), trunk leaned back about 28 degrees with a long spine,
// arms reaching forward over the knees. The trunk turns left and curls forward as the right hand reaches across to tap the
// top of the left foot (the left arm swings back beside the hip), returns to centre, then the mirror image. The
// pelvis stays on the mat; the turn is spine rotation (mostly thoracic) plus flexion. Seated base as the russian twist.
const F = require('./families/b7-38');
const { L, V, r1, clone, CB } = F;
const meta = require('./meta/sitting-opposite-tap.json');

const S = F.seat({ lean: 28, knee: 118 });
const ph = F.phaseEnds(meta);
const base = S.base;
// centre: both hands reaching forward toward the knees (palms down)
function reachFwd(p) {
  let q = p; const W = L.fk(q, S.contacts);
  for (const s of ['r', 'l']) { const K = W[`knee_${s}`].p; q = F.armTo(q, s, [K[0] - 6, K[1] + 4, K[2] * 0.7], { elbow: 8, wrist: { pron: 80, flex: 0, dev: 0 }, guess: [{ plane: 90, elev: 70, axial: 0, elbow: 8 }] }); delete q.__cost; }
  return q;
}
const centre = reachFwd(clone(base));
const W0 = L.fk(centre, S.contacts);
const ROT = -36, FLEX = 40;
function tap(f) {
  const e = F.ease(f);
  let p = F.spineAdd(clone(base), base, { rot: ROT * e, flex: FLEX * e });
  p.ch.neck_c7 = { rot: r1(-10 * e), flex: r1(base.ch.neck_c7.flex + 6 * e) };
  const W = L.fk(p, S.contacts), A = W.ankle_l.p, Kc = W0.knee_r.p;
  // right hand: from over the right knee to just outside the left foot (lowest point a little above the floor)
  // path: over the right knee -> over the left knee -> onto the top of the left foot (toes)
  const KL = W.knee_l.p, T = W.toe_l.p, goal = [T[0] - 3, T[1] + 10, T[2] - 3], via = [KL[0] + 2, KL[1] + 12, KL[2] - 6], start = [Kc[0] - 6, Kc[1] + 4, Kc[2] * 0.7];
  const q2 = (a, b, c, u) => V.add(V.add(V.scale(a, (1 - u) ** 2), V.scale(b, 2 * u * (1 - u))), V.scale(c, u * u));
  const tgt = q2(start, V.sub(V.scale(via, 2), V.scale(V.add(start, goal), 0.5)), goal, e);
  p = F.armTo(p, 'r', tgt, { elbow: 8, wrist: { pron: 80, flex: 0, dev: 0 }, ref: F.armOf(centre, 'r'), refW: 0.003, guess: [F.armOf(centre, 'r'), { plane: 120, elev: 60, axial: 0, elbow: 10 }] }); delete p.__cost;
  // left arm swings back and down beside the hip
  const Wl = L.fk(p, S.contacts), back = V.add(Wl.pelvis.p, [-6, 18, -26]);
  const lt = V.add(V.scale([W0.wrist_l.p[0], W0.wrist_l.p[1], W0.wrist_l.p[2]], 1 - e), V.scale(back, e));
  p = F.armTo(p, 'l', lt, { elbow: 15, wrist: { pron: 60, flex: 0, dev: 0 }, ref: F.armOf(centre, 'l'), refW: 0.003, guess: [F.armOf(centre, 'l'), { plane: -30, elev: 40, axial: 0, elbow: 15 }] }); delete p.__cost;
  return p;
}
const t1 = tap(0.35), t2 = tap(0.7), t3 = tap(1);
const list = [[0, 'centre', centre], [ph.setup, 'centre']];
const side = (t0, ta, tb, sfx, P) => list.push([t0 + (ta - t0) * 0.35, `a${sfx}`, P(t1)], [t0 + (ta - t0) * 0.7, `b${sfx}`, P(t2)], [ta, `tap${sfx}`, P(t3)], [ta + (tb - ta) * 0.3, `b${sfx}`], [ta + (tb - ta) * 0.65, `a${sfx}`], [tb, 'centre']);
side(ph.setup, ph.tapR, ph.backR, 'R', (p) => p);
side(ph.backR, ph.tapL, ph.backL, 'L', CB.mirror);
list.push([ph.rest, 'centre']);
const { poses, keyframes } = F.timeline(list);
const ex = F.H.module_(meta, S.contacts, poses, keyframes);
const W = (n) => L.fk(poses[n], S.contacts), Wc = W('centre'), Wt = W('tapR');
const turn = (Wx) => { const d = V.sub(Wx.shoulder_l.p, Wx.shoulder_r.p); return Math.atan2(d[0], -d[2]) / L.R.DEG; };
const G = require('./families/b6-20');
const gap = G.shapeGap(Wt, ['forearm_r', 'hand_r'], ['thigh_l', 'quad_l', 'shank_l', 'calf_l', 'thigh_r', 'quad_r', 'shank_r', 'calf_r']);
const set = F.H.setKin(ex);
set('Trunk lean', 'setup', `${F.deg(CB.trunkFromVertical(Wc))} from vertical`); set('Trunk lean', 'peak', `${F.deg(CB.trunkFromVertical(Wt))} from vertical at the tap (curled forward ${F.deg(FLEX)})`);
set('Trunk rotation', 'setup', 'Facing forward'); set('Trunk rotation', 'peak', `Shoulder line turns ${F.deg(-turn(Wt))} toward the opposite foot (spine ${F.deg(-ROT)})`);
set('Reach', 'setup', 'Hands over the knees'); set('Reach', 'peak', `Right wrist ${r1(V.len(V.sub(Wt.wrist_r.p, Wt.ankle_l.p)))} cm from the left ankle, ${r1(Wt.wrist_r.p[1])} cm above the floor`);
set('Tempo', 'setup', `${ph.setup} s set`); set('Tempo', 'peak', '1 s across, 0.9 s back; then the other side');
F.finish(ex, 'sitting-opposite-tap', { measure: 'trunkFlexion', bad: [gap.d < -1 && `hand into the legs ${JSON.stringify(gap)}`].filter(Boolean) });
console.log('  gap', JSON.stringify(gap), 'wrist', Wt.wrist_r.p.map(r1), 'ankleL', Wt.ankle_l.p.map(r1));
