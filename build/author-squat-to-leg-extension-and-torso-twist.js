// Squat to Leg Extension and Torso Twist:
// hands together in front of the chest. Squat and stand, then shift onto the left leg, lift the right knee and
// straighten the leg forward while the chest turns toward it; untwist and set the foot down; squat again and repeat with
// the left leg. Bilateral. Squat solve copied from author-dumbbell-narrow-squat-lunge.js (no dumbbells; arms set to the
// hands-together position of author-russian-twist.js, which is relative to the chest); the kicking leg hands over to FK
// on an identical key; the left side is the mirror.
const B = require('./families/b8-53');
const { r1, clone, dg, L } = B;
const meta = B.meta('squat-to-leg-extension-and-torso-twist');
const S = B.src('dumbbell-narrow-squat-lunge'), C = S.contacts;
const RT = B.src('russian-twist').poses.center.ch;
const arms = (p0) => { const p = clone(p0); for (const s of ['r', 'l']) { p.ch[`shoulder_${s}`] = clone(RT.shoulder_r); p.ch[`elbow_${s}`] = clone(RT.elbow_r); p.ch[`wrist_${s}`] = clone(RT.wrist_r); p.ch[`sc_${s}`] = clone(RT.sc_r); } return p; };
const stand = arms(S.poses.stand), W0 = L.fk(stand, C);
// weight over the left foot (pelvis shifts a few cm), right leg free
const shift = (() => { const p = clone(stand); p.root.pos[2] = r1(stand.root.pos[2] - 4); p.ik.leg_r.weight = 0; p.ik.ball_r.weight = 0; return p; })();
// channels of the free leg on the shifted key: fitted so it looks as planted (foot where it stood)
const rel = B.legFit(shift, 'r', C, [L.obj.at('ankle_r', W0.ankle_r.p, 4), L.obj.at('toe_r', W0.toe_r.p, 2)]);
const legKey = (hip, knee, ank, tw) => { const p = clone(rel); p.ch.hip_r = { flex: r1(hip), abd: 0, rot: 0 }; p.ch.knee_r = { flex: r1(knee) }; p.ch.ankle_r = { dorsi: r1(ank) }; return tw ? B.twist(p, tw) : p; };
const kn = legKey(45, 75, -10, 10), ex50 = legKey(60, 35, -15, 22), ext = legKey(66, 8, -20, 30), extH = legKey(67, 6, -20, 31);
const R_ = { rel, kn, ex50, ext, extH };
const poses = { stand };
for (const k of ['s25', 's50', 's75', 'sBottom']) poses[k] = arms(S.poses[k]);
for (const [k, p] of Object.entries(R_)) { poses[`r_${k}`] = p; poses[`l_${k}`] = B.mirror(p); }
const squat = (D, U) => [['s25', D, 0.25], ['s50', D, 0.5], ['s75', D, 0.75], ['sBottom', D, 1], ['s50', U, 0.4], ['stand', U, 1]];
const kick = (s, K, Bk) => [[`${s}_rel`, K, 0.15], [`${s}_kn`, K, 0.45], [`${s}_ex50`, K, 0.68], [`${s}_ext`, K, 0.9], [`${s}_extH`, K, 1], [`${s}_ex50`, Bk, 0.3], [`${s}_kn`, Bk, 0.6], [`${s}_rel`, Bk, 0.88], ['stand', Bk, 1]];
const list = [['stand', 'setup', 0], ['stand', 'setup', 1], ...squat('squat', 'rise'), ...kick('r', 'kickR', 'backR'), ...squat('squat2', 'rise2'), ...kick('l', 'kickL', 'backL'), ['stand', 'end']];
const ex = B.build(meta, { contacts: C, poses, list, props: [] });
const Wb = L.fk(poses.sBottom, C), We = L.fk(ext, C);
const fmin = B.minOver(ex, ['foot_r'], (pz) => pz.ik.leg_r.weight < 0.02 && pz.ch.hip_r.flex > 30);
const AG = require('./families/b6-20');
let gap = 1e9; for (const n of ['r_ext', 'r_ex50', 'sBottom']) gap = Math.min(gap, AG.shapeGap(L.fk(poses[n], C), ['hand_r', 'hand_l', 'forearm_r', 'forearm_l'], ['thigh_r', 'thigh_l', 'quad_r', 'quad_l', 'shank_r', 'calf_r']).d);
B.finish(ex, { kinRows: {
  'Knee flexion': ['Standing, knees soft', `≈${Math.round(B.H.kneeOf(Wb, 'r'))}° at the squat bottom`],
  'Leg extension': ['Both feet down', `Free hip ${dg(ext.ch.hip_r.flex)}, knee ${dg(ext.ch.knee_r.flex)}; foot ${r1(B.H.bottomOf(We, 'foot_r'))} cm off the floor`],
  'Trunk rotation': ['Facing forward', `${dg(30)} toward the extended leg (thoracic-heavy)`],
  Tempo: ['Standing 0.6 s', '1.4 s squat, 1 s up, 1 s extend and twist, 0.9 s back'],
}, extra: [[fmin > 1, `free foot drags (${r1(fmin)})`], [gap > -0.5, `hands into the legs (${gap})`]] });
console.log('  foot min', r1(fmin), 'gap', gap);
