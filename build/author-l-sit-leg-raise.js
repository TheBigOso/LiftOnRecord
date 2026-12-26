// L-Sit Leg Raise: the seated
// L-sit progression. Sit tall on a mat with the legs straight and together, hands flat beside the hips (fingers forward,
// planted contacts), arms straight. Press the hands down, pull the shoulders down and lift both straight legs off the
// mat (toes pointed) while the buttocks stay down, hold, lower slowly. The full L-sit (hips off the mat) is l-sit.
// Seated frame and planted hands as author-l-sit.js.
const L = require('./lib');
const { V, r1, clone } = L;
const P = require('./families/prone');
const H = require('./families/hips');
const CA = require('./families/core-a');
const B = require('./families/b6-18');
const K = require('./families/b7-37');
const meta = require('./meta/l-sit-leg-raise.json');

const st = clone(L.POSES.standing().pose); delete st.ik;
const BUT = ['buttock_r', 'buttock_l', 'pelvis'], LEGS = ['thigh_r', 'thigh_l', 'calf_r', 'calf_l', 'shank_r', 'shank_l', 'foot_r', 'foot_l', 'quad_r', 'quad_l'];
const contacts = [Object.assign(L.handContact('r'), { pole: [-1, 0.1, 0.35] }), Object.assign(L.handContact('l'), { pole: [-1, 0.1, -0.35] })];
// Seated frame: pitch (deg, - = trunk leans forward), sc elevation, root height chosen by the caller.
function seated({ y, pitch = -4, hip = 94, elev = 0, ankle = 0, spine = 0 }) {
  const p = clone(st); p.root.pos = [0, y, 0]; p.root.rot = { pitch };
  for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: r1(hip), abd: 1, rot: 0 }; p.ch[`knee_${s}`] = { flex: 2 }; p.ch[`ankle_${s}`] = { dorsi: ankle }; p.ch[`sc_${s}`] = { protract: 2, elevate: elev }; p.ch[`shoulder_${s}`] = { plane: 20, elev: 12, axial: 0 }; p.ch[`elbow_${s}`] = { flex: 20 }; p.ch[`wrist_${s}`] = { pron: 0, flex: -70, dev: 0 }; }
  p.ch.spine_l5 = { rot: 0, flex: r1(spine * 0.6), latFlex: 0 }; p.ch.spine_t12 = { rot: 0, flex: r1(spine * 0.4), latFlex: 0 };
  p.ch.neck_c7 = { rot: 0, flex: r1(-pitch * 0.4 + 4) }; p.ch.head_c1 = { rot: 0, flex: r1(-pitch * 0.4 + 2) };
  return p;
}
// Sitting: buttocks resting on the mat (pelvis height by bisection), legs straight on the mat.
const sit0 = (() => { const p = seated({ y: 10 }); let a = 0, b = 20; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; p.root.pos[1] = m; if (Math.min(CA.minOf(L.fk(p), BUT), CA.minOf(L.fk(p), LEGS)) < 0.15) a = m; else b = m; } p.root.pos[1] = r1(b); return p; })();
const W0 = L.fk(sit0);
// Hands beside the hips: a little outside the shoulders, level with the hip joints.
const HX = r1(W0.shoulder_r.p[0] + 6), HZ = r1(W0.shoulder_r.p[2] + 6); // a little ahead of and outside the shoulders, beside the upper thighs
const HT = { r: [HX, P.PALM, HZ], l: [HX, P.PALM, -HZ] };
const withHands = (p) => { p.ik = { arm_r: { target: HT.r.slice(), weight: 1 }, arm_l: { target: HT.l.slice(), weight: 1 } }; return P.fitAll(p, contacts); };
// Legs lifted: u = 0..1; hips flex (legs rise), trunk leans back a little, shoulders depress; buttocks stay on the mat.
function raised(u) {
  const e = B.ease(u);
  const p = seated({ y: sit0.root.pos[1], pitch: -4 + 1.5 * e, hip: 94 + LIFT * e, elev: -3 * e, ankle: -35 * e });
  // keep the buttocks on the mat as the pelvis tilts back
  let a = sit0.root.pos[1] - 6, b = sit0.root.pos[1] + 6;
  for (let i = 0; i < 50; i++) { const m = (a + b) / 2; p.root.pos[1] = m; if (CA.minOf(L.fk(p), BUT) < 0.15) a = m; else b = m; } p.root.pos[1] = r1(b);
  return withHands(p);
}
const LIFT = +(process.env.LIFT || 14);
const poses = { sit: withHands(clone(sit0)), l1: raised(0.4), top: raised(1), hold: raised(1.06), d1: raised(0.5) };
const T = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const keyframes = K.keysFrom([['sit', 0], ['sit', T.lift.start], ['l1', (T.lift.start + T.lift.end) / 2], ['top', T.lift.end], ['hold', T.hold.end], ['d1', (T.lower.start + T.lower.end) / 2], ['sit', T.lower.end], ['sit', T.rest.end]]);
const ex = H.module_(meta, contacts, poses, keyframes);
const Wt = L.fk(poses.top, contacts);
K.finish('l-sit-leg-raise', ex, { fns: { butt: (W) => CA.minOf(W, BUT), heel: (W) => CA.minOf(W, ['foot_r', 'foot_l', 'calf_r', 'calf_l']), elbow: (W) => P.elbowAngle(W, 'r') },
  extra: (rep) => [rep.butt[1] > 1.5 && 'buttocks lift off the mat', rep.elbow[1] > 30 && 'elbows bend'] });
console.log('  heels at the top', r1(CA.minOf(Wt, ['foot_r', 'calf_r'])), 'hands', JSON.stringify(HT));
