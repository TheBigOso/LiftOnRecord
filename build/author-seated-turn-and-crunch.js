// Seated Turn and Crunch (GymVisual #18569; page not readable here, movement from the name and standard coaching): sit on
// the mat leaning back with the feet hovering, hands together in front of the chest. Pull both knees in toward the chest
// (crunch) while the trunk turns to the right, extend the legs forward and turn back to the middle, then knees in with a
// turn to the left. Bilateral (both sides in one loop). Seated lean-back frame, arms and trunk rotation copied from
// author-russian-twist.js; the legs leave the floor here (contacts at weight 0, channels set directly).
const B = require('./families/b8-53');
const { r1, clone, dg, L } = B;
const meta = B.meta('seated-turn-and-crunch');
const S = B.src('russian-twist'), C = S.contacts, c0 = S.poses.center;
// Spine, neck and head rotation (degrees) at a full turn. Kept here, not read from a russian-twist pose: that module's
// keys were renamed and its turn deepened (GYM-239), and this exercise must not change with it.
const TURN = { spine_l5: 4.4, spine_t12: 19.8, spine_t6: 19.8, neck_c7: 7.9, head_c1: 11.9 };
const pose = ({ hip, knee, ank = -30, rot = 0, crunch = 0 }) => { const p = clone(c0);
  for (const s of ['r', 'l']) { p.ik[`leg_${s}`].weight = 0; p.ch[`hip_${s}`] = { flex: r1(hip), abd: c0.ch.hip_r.abd + 3, rot: c0.ch.hip_r.rot }; p.ch[`knee_${s}`] = { flex: r1(knee) }; p.ch[`ankle_${s}`] = { dorsi: ank }; }
  const k = rot / TURN.spine_t12;
  p.ch.spine_l5 = { flex: r1(c0.ch.spine_l5.flex + crunch * 0.6), rot: r1(TURN.spine_l5 * k), latFlex: 0 };
  p.ch.spine_t12 = { flex: r1(c0.ch.spine_t12.flex + crunch), rot: r1(TURN.spine_t12 * k), latFlex: 0 };
  p.ch.spine_t6 = { flex: r1(c0.ch.spine_t6.flex + crunch), rot: r1(TURN.spine_t6 * k), latFlex: 0 };
  p.ch.neck_c7 = { rot: r1(TURN.neck_c7 * k), flex: c0.ch.neck_c7.flex }; p.ch.head_c1 = { rot: r1(TURN.head_c1 * k), flex: c0.ch.head_c1.flex };
  return p; };
// feet just off the floor in the setup and when the legs extend
const hover = L.solvePose(pose({ hip: 80, knee: 70 }), ['ch.knee_r.flex'], [(W) => [(B.H.bottomOf(W, 'foot_r') - 4) * 4]], { contacts: C }).pose;
const KH = hover.ch.knee_r.flex;
const down = clone(c0);
const poses = { down, hover: pose({ hip: 80, knee: KH }), ext: pose({ hip: 72, knee: Math.max(20, KH - 25) }),
  r5: pose({ hip: 100, knee: 105, rot: 11, crunch: 4 }), r: pose({ hip: 118, knee: 125, rot: 22, crunch: 8 }),
  l5: pose({ hip: 100, knee: 105, rot: -11, crunch: 4 }), l: pose({ hip: 118, knee: 125, rot: -22, crunch: 8 }) };
const list = [['down', 'setup', 0], ['hover', 'setup', 1], ['r5', 'inR', 0.45], ['r', 'inR', 1], ['r5', 'out1', 0.4], ['ext', 'out1', 1],
  ['l5', 'inL', 0.45], ['l', 'inL', 1], ['l5', 'out2', 0.4], ['ext', 'out2', 1], ['hover', 'rest', 0.3], ['down', 'rest', 1], ['down', 'end']];
const ex = B.build(meta, { contacts: C, poses, list, props: S.props });
const fmin = B.minOver(ex, ['foot_r', 'foot_l'], (pz, t) => t > 0.75 && t < 5.0);
const AG = require('./families/b6-20');
const Wr = L.fk(poses.r, C), gap = AG.shapeGap(Wr, ['thigh_r', 'thigh_l', 'quad_r', 'quad_l'], ['hand_r', 'hand_l', 'forearm_r', 'forearm_l']).d;
const tr = B.V.angle(B.V.sub(L.fk(down, C).neck_c7.p, L.fk(down, C).pelvis.p), [0, 1, 0]);
B.finish(ex, { kinRows: {
  'Hip flexion': [`≈${Math.round(c0.ch.hip_r.flex)}°, feet on the mat`, `≈${Math.round(poses.r.ch.hip_r.flex)}° with the knees pulled in, ${dg(poses.ext.ch.hip_r.flex)} when extended`],
  'Trunk rotation': ['Facing forward', `Thoracic rotation ${dg(poses.r.ch.spine_l5.rot + poses.r.ch.spine_t12.rot + poses.r.ch.spine_t6.rot)} to each side with the crunch`],
  'Trunk lean': [`${dg(tr)} back from vertical`, `Spine flexes a further ${dg(8 * 2.6)} in the crunch`],
  Tempo: ['Feet lift 0.8 s', '1 s in, 1 s out per side'],
}, extra: [[fmin > 1, `feet touch the floor (${r1(fmin)})`], [gap > -0.5, `hands into the thighs (${gap})`]] });
console.log('  feet min', r1(fmin), 'hand-thigh gap', gap);
