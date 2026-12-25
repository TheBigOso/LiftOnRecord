// Twist Turn Lift: standing tall,
// feet hip width, fingertips lightly behind the head with the elbows wide. The chest turns to the right (hips facing
// forward), then the right knee lifts up and across the body while the trunk curls and keeps turning so the left elbow comes
// toward it; the foot goes down, the chest turns back, and the same happens on the other side. The pelvis shifts over the
// standing foot; the lifted leg's contact is released (weight 0, channels set). The left side is the mirror image.
const F = require('./families/b7-38');
const { L, V, r1, clone, CB } = F;
const meta = require('./meta/twist-turn-lift.json');

const K = F.standKit();
const ph = F.phaseEnds(meta);
const up0 = K.key({});
const cr = CB.cradle(up0, { elbowAnt: -4, elbowOut: 20 }); delete cr.__cost;
const arms = (p) => F.copyArms(p, cr);
const TW = 28, TOP = { rot: 40, flex: 48, lat: -10, shift: -8, hip: { flex: 110, abd: -25, rot: 0 }, knee: 115 };
const twist = arms(K.key({ rot: TW, neck: { rot: 0 } }));
function lift(f) {
  const e = F.ease(f);
  return arms(K.key({ rot: TW + (TOP.rot - TW) * e, flex: TOP.flex * e, lat: TOP.lat * e, shift: TOP.shift * Math.min(1, 0.6 + f), neck: { flex: 10 * e },
    lift: { s: 'r', hip: { flex: r1(TOP.hip.flex * e), abd: r1(TOP.hip.abd * e), rot: 0 }, knee: r1(5 + (TOP.knee - 5) * e), ankle: r1(-10 * e) } }));
}
const stand = arms(up0), shiftT = arms(K.key({ rot: TW, shift: TOP.shift * 0.6 }));
const l1 = lift(0.35), l2 = lift(0.7), top = lift(1);
const list = [[0, 'stand', stand], [ph.stand, 'stand']];
const side = (t0, t1, t2, t3, sfx, P) => {
  list.push([t0 + (t1 - t0) * 0.6, `twist${sfx}`, P(twist)], [t1, `shift${sfx}`, P(shiftT)], [t1 + (t2 - t1) * 0.4, `l1${sfx}`, P(l1)], [t1 + (t2 - t1) * 0.75, `l2${sfx}`, P(l2)], [t2, `top${sfx}`, P(top)],
    [t2 + (t3 - t2) * 0.3, `l2${sfx}`], [t2 + (t3 - t2) * 0.55, `l1${sfx}`], [t2 + (t3 - t2) * 0.78, `twist${sfx}`], [t3, 'stand']);
};
side(ph.stand, ph.twistR, ph.liftR, ph.backR, 'R', (p) => p);
side(ph.backR, ph.twistL, ph.liftL, ph.backL, 'L', CB.mirror);
list.push([ph.rest, 'stand']);
const { poses, keyframes } = F.timeline(list);
const ex = F.H.module_(meta, K.contacts, poses, keyframes);
const W = (n) => L.fk(poses[n], K.contacts), Ws = W('stand'), Wt = W('topR'), Wtw = W('twistR');
const turn = (Wx) => { const d = V.sub(Wx.shoulder_l.p, Wx.shoulder_r.p); return Math.atan2(d[0], -d[2]) / L.R.DEG; };
const G = require('./families/b6-20');
const gap = G.shapeGap(Wt, ['upperarm_l', 'forearm_l', 'hand_l'], ['thigh_r', 'quad_r', 'shank_r']);
const set = F.H.setKin(ex);
set('Trunk rotation', 'setup', `Facing forward (shoulder line ${F.deg(turn(Ws))})`); set('Trunk rotation', 'peak', `Shoulder line turns ${F.deg(turn(Wtw))} on the twist and ${F.deg(turn(Wt))} at the knee lift (spine ${F.deg(TOP.rot)}), trunk flexion ${F.deg(TOP.flex)}`);
set('Knee raise', 'setup', 'Both feet down'); set('Knee raise', 'peak', `Hip flexion ${F.deg(TOP.hip.flex)}, adduction ${F.deg(-TOP.hip.abd)}; knee ${r1(V.len(V.sub(Wt.knee_r.p, Wt.elbow_l.p)))} cm from the opposite elbow (joints)`);
set('Standing leg', 'setup', 'Feet planted hip width'); set('Standing leg', 'peak', `Left foot planted, knee ${F.deg(F.H.kneeOf(Wt, 'l'))}`);
set('Tempo', 'setup', `${ph.stand} s standing`); set('Tempo', 'peak', '0.6 s twist, 0.8 s knee lift, 0.9 s back; then the other side');
F.finish(ex, 'twist-turn-lift', { measure: 'trunkFlexion', bad: [gap.d < -1 && `arm into the leg ${JSON.stringify(gap)}`].filter(Boolean) });
console.log('  gap', JSON.stringify(gap), 'turn', turn(Wtw).toFixed(0), turn(Wt).toFixed(0));
