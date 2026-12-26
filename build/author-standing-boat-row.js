// Standing Boat Row: the standing
// version of the seated "rowing boat" crunch. Standing tall, feet hip width, arms reaching straight forward at chest height
// with the hands close together, palms down. The elbows pull back so the hands come to the lower ribs (a bodyweight row)
// while the right knee drives up to hip height; the foot goes down as the arms reach forward again, then the left knee.
// The pelvis shifts over the standing foot; the lifted leg's contact is released (weight 0, channels set). The left side is
// the mirror image. Built on the b7-38 standing kit; arms solved onto wrist targets (FK).
const F = require('./families/b7-38');
const { L, V, r1, clone, CB } = F;
const meta = require('./meta/standing-boat-row.json');

const K = F.standKit();
const ph = F.phaseEnds(meta);
const up0 = K.key({});
function armsAt(p, kind, prev) {
  let q = p;
  const W = L.fk(q, K.contacts);
  for (const s of ['r', 'l']) {
    const sg = s === 'r' ? 1 : -1, S = W[`shoulder_${s}`].p, Pv = W.pelvis.p;
    const tgt = kind === 'reach' ? [S[0] + Math.sqrt(L.reach(8) ** 2 - 25 - (S[2] - sg * 6) ** 2), S[1] - 5, sg * 6] : [Pv[0] + 12, Pv[1] + 24, sg * 19];
    q = F.armTo(q, s, tgt, { elbow: kind === 'reach' ? 8 : 100, elbowW: 0.01, wrist: { pron: kind === 'reach' ? 80 : 20, flex: 0, dev: 0 }, ref: prev ? F.armOf(prev, s) : null, refW: 0.005,
      extra: kind === 'reach' ? null : (Wx) => V.sub(Wx[`elbow_${s}`].p, V.add(Wx[`shoulder_${s}`].p, [-9, -21, sg * 4])).map((v) => v * 1.5),
      guess: kind === 'reach' ? [{ plane: 90, elev: 85, axial: 0, elbow: 8 }] : [{ plane: -40, elev: 30, axial: 20, elbow: 100 }, { plane: 30, elev: 20, axial: 40, elbow: 100 }] });
    delete q.__cost;
  }
  return q;
}
const reach = armsAt(up0, 'reach');
const rowArms = armsAt(up0, 'row', reach);
const LIFT = { hip: { flex: 92, abd: 0, rot: 0 }, knee: 95 }, SHIFT = -8;
const withArms = (p, a) => F.copyArms(p, a);
const stand = withArms(clone(up0), reach), shiftK = withArms(K.key({ shift: SHIFT * 0.6 }), reach);
function row(f, armsP) {
  const e = F.ease(f);
  return withArms(K.key({ shift: SHIFT * Math.min(1, 0.6 + f), flex: 4 * e, lift: { s: 'r', hip: { flex: r1(LIFT.hip.flex * e), abd: 0, rot: 0 }, knee: r1(5 + (LIFT.knee - 5) * e), ankle: r1(-10 * e) } }), armsP);
}
// mid-row arms: halfway between the reach and the row (solved, so the hands travel in a straight-ish line)
const midArms = (() => { let q = clone(up0); const Wr = L.fk(reach, K.contacts), Wo = L.fk(rowArms, K.contacts);
  for (const s of ['r', 'l']) { const t = V.scale(V.add(Wr[`wrist_${s}`].p, Wo[`wrist_${s}`].p), 0.5); q = F.armTo(q, s, t, { wrist: { pron: 50, flex: 0, dev: 0 }, ref: F.armOf(rowArms, s), refW: 0.01, guess: [F.armOf(reach, s), F.armOf(rowArms, s)] }); delete q.__cost; } return q; })();
const r1k = row(0.5, midArms), top = row(1, rowArms);
const list = [[0, 'stand', stand], [ph.stand, 'stand']];
const side = (t0, t1, t2, sfx, P) => list.push([t0 + (t1 - t0) * 0.2, `shift${sfx}`, P(shiftK)], [t0 + (t1 - t0) * 0.55, `mid${sfx}`, P(r1k)], [t1, `top${sfx}`, P(top)], [t1 + (t2 - t1) * 0.45, `mid${sfx}`], [t1 + (t2 - t1) * 0.8, `shift${sfx}`], [t2, 'stand']);
side(ph.stand, ph.rowR, ph.reachR, 'R', (p) => p);
side(ph.reachR, ph.rowL, ph.reachL, 'L', CB.mirror);
list.push([ph.rest, 'stand']);
const { poses, keyframes } = F.timeline(list);
const ex = F.H.module_(meta, K.contacts, poses, keyframes);
const W = (n) => L.fk(poses[n], K.contacts), Ws = W('stand'), Wt = W('topR');
const G = require('./families/b6-20');
const gap = Math.min(G.shapeGap(Wt, ['forearm_r', 'hand_r'], ['abdomen', 'ribcage', 'pelvis', 'thigh_r', 'quad_r']).d, G.shapeGap(Wt, ['forearm_l', 'hand_l'], ['abdomen', 'ribcage', 'pelvis']).d);
const set = F.H.setKin(ex);
set('Knee drive', 'setup', 'Both feet down'); set('Knee drive', 'peak', `Hip flexion ${F.deg(LIFT.hip.flex)}, thigh ${F.deg(90 - V.angle(V.sub(Wt.knee_r.p, Wt.hip_r.p), [0, -1, 0]))} from horizontal, knee ${F.deg(F.H.kneeOf(Wt, 'r'))}`);
set('Arms', 'setup', `Reaching forward, hands ${r1(V.len(V.sub(Ws.wrist_r.p, Ws.wrist_l.p)))} cm apart at ${r1(Ws.wrist_r.p[1])} cm`); set('Arms', 'peak', `Hands at the lower ribs, elbows ${F.deg(F.P.elbowAngle(Wt, 'r'))}`);
set('Trunk', 'setup', 'Upright'); set('Trunk', 'peak', `Upright, braced (trunk ${F.deg(V.angle(V.sub(Wt.neck_c7.p, Wt.pelvis.p), [0, 1, 0]))} from vertical); pelvis over the standing foot`);
set('Tempo', 'setup', `${ph.stand} s reaching`); set('Tempo', 'peak', '0.9 s row with the knee drive, 0.9 s reach; then the other leg');
F.finish(ex, 'standing-boat-row', { measure: 'hipFlexion', bad: [gap < -1 && `hands into the body ${gap}`].filter(Boolean) });
console.log('  gap', gap, 'reach', JSON.stringify(reach.ch.shoulder_r), 'row', JSON.stringify(rowArms.ch.shoulder_r), rowArms.ch.elbow_r.flex);
