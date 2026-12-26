// V-up Down (with Stability ball):
// lying on the back on a mat holding a 55 cm stability ball overhead in both
// hands. V-up: trunk and legs rise together until the hands meet the shins, the legs open and squeeze the ball between
// the lower shins, the hands let go, and the body lowers with the ball held between the feet until it touches the mat
// (arms back overhead). The next V-up passes the ball back to the hands and the body lowers with it overhead. Two
// V-ups per loop, one pass each way. Bilateral.
// Gear: the ball is the hand-to-feet pass ball of src/gear/b8-50-pass.js (stability_ball with params.b850pass: it rides
// on whichever pair, hands or shins, is spread wider). Body: ground solve on the buttocks; arms on the ball by
// b7-16 armsBall, the ball centre swung around the shoulders in the chest frame.
const F = require('./families/b8-50');
const { L, G, B7, GA, H } = F;
const { V, R, Q, r1, clone } = L;
const ID = 'v-up-down-with-stability-ball';
const meta = F.meta({
  id: ID, name: 'V-up Down (with Stability ball)', url: '',
  aliases: ['Stability ball pass V-up', 'Swiss ball pass', 'Ball exchange V-up'], bodyPart: 'Waist (rectus abdominis)', secondary: ['Hip flexors', 'Adductors', 'Shoulders'], equipment: ['Stability ball', 'Mat'],
  mechanics: 'Compound (trunk and hip flexion)', plane: 'Sagittal', side: 'bilateral', cam: 'side', difficulty: 'Advanced',
  muscles: { target: ['core'], synergist: [...G.both('hip_flexors'), ...G.both('obliques')], stabilizer: [...G.both('adductors'), ...G.both('quads'), ...G.both('lats'), ...G.both('ant_deltoid')], lengthened: [] },
  notes: { core: 'Curls the trunk up to the legs (Escamilla 2006).', hip_flexors_r: 'Lift the legs to meet the hands (Escamilla 2006).', hip_flexors_l: 'Lift the legs to meet the hands (Escamilla 2006).', adductors_r: 'Squeeze the ball between the shins (clinical opinion).', adductors_l: 'Squeeze the ball between the shins (clinical opinion).' },
  breathing: { pattern: 'Exhale on each V-up, inhale as you lower.', cadence: 'About 1.2 s up, 1.2 s down' },
  rx: { reps: '8-12 passes', tempo: '1.2-0.2-1.2-0.3' },
  phases: [
    { id: 'setup', label: 'Ball overhead', end: 0.5, cue: 'Lie long on the mat, ball overhead in both hands, legs together.', w: 0.2 },
    { id: 'up1', label: 'V-up to the feet', end: 1.7, breath: 'exhale', cue: 'Breathe out, lift trunk and legs together and bring the ball to the shins.', w: 1 },
    { id: 'pass1', label: 'Pass to the feet', end: 1.9, cue: 'Open the legs, squeeze the ball between the shins, let go with the hands.', w: 1 },
    { id: 'down1', label: 'Lower with the feet', end: 3.1, breath: 'inhale', cue: 'Breathe in and lower the back and the legs, ball between the feet, arms overhead.', w: 0.35 },
    { id: 'tap', label: 'Ball to the mat', end: 3.4, cue: 'Touch the ball to the mat; keep the low back down.', w: 0.35 },
    { id: 'up2', label: 'V-up to the hands', end: 4.6, breath: 'exhale', cue: 'Breathe out, V-up again and take the ball in both hands.', w: 1 },
    { id: 'pass2', label: 'Pass to the hands', end: 4.8, cue: 'Grip the ball, relax the legs together.', w: 1 },
    { id: 'down2', label: 'Lower with the hands', end: 6.0, breath: 'inhale', cue: 'Breathe in and lower, ball travelling back overhead to the mat.', w: 0.2 },
    { id: 'reset', label: 'Long', end: 6.4, cue: 'Ball touches the mat overhead; repeat.', w: 0.2 },
  ],
  mistakes: [['Dropping the ball at the pass', 'Squeeze with the shins before the hands let go.'], ['Swinging up with momentum', 'Lift with the abs, smooth tempo.'], ['Low back arching as the legs lower', 'Lower only as far as you can keep the back down.'], ['Bent arms', 'Arms long overhead.']],
  kin: [['Trunk', 'From lying to a V of about 70 degrees (standard coaching); V-up type sit-ups load the abdominals and hip flexors (Escamilla 2006)', ['escamilla2006']], ['Hips', 'Hip flexion to about 120 degrees at the top (standard coaching)', []], ['Pass', 'Ball handed from the hands to the shins and back on alternate V-ups', []], ['Tempo', 'Controlled (clinical opinion)', []]],
  safety: { cautions: ['Advanced: stop if the low back arches or hurts.'], modify: ['Bend the knees more.'], regressions: ['Crunch with the ball overhead.'], progressions: ['Slower lowering.'] },
  act: { core: [0.2, 0.85], hip_flexors_r: [0.25, 0.7], hip_flexors_l: [0.25, 0.7], obliques_r: [0.15, 0.45], obliques_l: [0.15, 0.45], adductors_r: [0.1, 0.45], adductors_l: [0.1, 0.45], quads_r: [0.15, 0.3], quads_l: [0.15, 0.3], lats_r: [0.1, 0.25], lats_l: [0.1, 0.25], ant_deltoid_r: [0.1, 0.3], ant_deltoid_l: [0.1, 0.3] },
  props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [200, 0.6, 70] }],
  checks: {},
});
const D = 55, BAND = 8, FEET = 0.12, WID = D + 3;
const ballProp = { id: 'ball', kind: 'stability_ball', center: [0, 0, 0], size: [D, D, D], params: { b850pass: true, grip: WID, band: BAND, feet: FEET } };
const fcOf = (W) => V.scale(V.add(V.lerp(W.ankle_r.p, W.knee_r.p, FEET), V.lerp(W.ankle_l.p, W.knee_l.p, FEET)), 0.5);
function body(o) {
  let p = F.base(); p.root.pos = [0, 20, 0]; p.root.rot = { pitch: r1(o.pitch), yaw: 0, roll: 0 };
  F.spine(p, o); p.ch.sc_r = { protract: 6, elevate: 6 }; p.ch.sc_l = clone(p.ch.sc_r);
  for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: r1(o.hip), abd: r1(o.abd), rot: 0 }; p.ch[`knee_${s}`] = { flex: r1(o.knee) }; p.ch[`ankle_${s}`] = { dorsi: -25 }; }
  F.armsOverhead(p, { elev: 172, plane: 86 });
  p.root.pos[1] = r1(p.root.pos[1] - L.shapeMinY(L.fk(p)).y + 0.3); return p;
}
// ball centre in the chest frame (angle from the spine's up axis toward the chest front, distance from the shoulders)
const toChest = (W, C) => { const T = W.spine_t6, m = V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5), d = Q.rot(Q.conj(T.q), V.sub(C, m)); return { a: Math.atan2(d[0], d[1]) / R.DEG, reach: V.len(d), drop: 0 }; };
let g = { plane: 86, elev: 160, axial: 0, elbow: 8, pron: 0, flex: 0, dev: 0 }, gl = null, worst = 0;
function withBall(p, a, reach) { const W = L.fk(p); const C = F.chestPoint(W, a, reach); const q = B7.armsBall(p, C, WID, { side: [0, 0, 1], gR: g, gL: gl || g, cont: 0.02 }); g = B7.gOf(q, 'r'); gl = B7.gOf(q, 'l'); worst = Math.max(worst, q.__err || 0); delete q.__err; return q; }
const LIE = { pitch: 92, l5: -4, t12: 2, t6: 4, neck: 6, hip: 0, knee: 4, abd: 2 };
const TOP = { pitch: 20, l5: 10, t12: 14, t6: 12, neck: 18, hip: 120, knee: 30, abd: 2 };
// legs open at the top until the shins touch the ball sides
let ABD = 10; { let a = 2, b = 35; for (let i = 0; i < 30; i++) { const m = (a + b) / 2, W = L.fk(body(Object.assign({}, TOP, { abd: m }))); const bl = { c: fcOf(W), r: D / 2, rx: D / 2, ry: D / 2 }; if (GA.shapeBallGap(W, bl, 'shank_r') < -0.3) a = m; else b = m; } ABD = r1(b); }
const TOPO = Object.assign({}, TOP, { abd: ABD });
// lying with the ball in the feet: legs raised until the ball touches the mat
let LIEF = Object.assign({}, LIE, { abd: ABD, knee: 6 });
{ let a = 0, b = 60; for (let i = 0; i < 30; i++) { const m = (a + b) / 2, W = L.fk(body(Object.assign({}, LIEF, { hip: m }))); if (fcOf(W)[1] - D / 2 < 0.5) a = m; else b = m; } LIEF.hip = r1(b); }
// overhead ball (hands) at the lying pose: on the mat behind the head
const pTop = body(TOPO), cTop = toChest(L.fk(pTop), fcOf(L.fk(pTop)));
let LIEA = 18; const REACH0 = 56;
{ let a = 0, b = 60; for (let i = 0; i < 30; i++) { const m = (a + b) / 2, C = F.chestPoint(L.fk(body(LIE)), m, REACH0); if (C[1] - D / 2 < 0.5) a = m; else b = m; } LIEA = r1(b); }
let topArms = null;
const armKeys = ['shoulder_r', 'elbow_r', 'wrist_r', 'shoulder_l', 'elbow_l', 'wrist_l'];
// free arms (ball in the feet): from the grip on the ball out to a wide Y overhead, so the hands stay wider than the ball
// (the pass ball of src/gear/b8-50-pass.js stays with the shins)
const Y_ARMS = F.armsOverhead(body(LIE), { elev: 150, plane: 28 });
const freeArms = (p, u) => { for (const j of armKeys) for (const c in topArms.ch[j]) p.ch[j][c] = r1(topArms.ch[j][c] + (Y_ARMS.ch[j][c] - topArms.ch[j][c]) * u); return p; };
const late = (u, s = 0.7) => Math.max(0, (u - s) / (1 - s));
// samples: [t, pose fn, name]
const poses = {}, kf = []; let n = 0;
const add = (t, nm, fn) => { if (!poses[nm]) poses[nm] = fn(); kf.push({ t: +t.toFixed(3), pose: nm }); };
const lieH = () => withBall(body(LIE), LIEA, REACH0);
add(0, 'lieH', lieH); add(0.5, 'lieH', lieH);
// rise with the ball in the hands (legs open late)
for (let i = 1; i <= 6; i++) { const u = G.ease(i / 6); add(0.5 + 0.2 * i, i === 6 ? 'top' : `h${n++}`, () => { const o = B7.mix(LIE, TOP, u); o.abd = 2 + (ABD - 2) * late(u, 0.75); if (i === 6) { topArms = withBall(pTop, cTop.a, cTop.reach); return topArms; } return withBall(body(o), LIEA + (cTop.a - LIEA) * u, REACH0 + (cTop.reach - REACH0) * u); }); }
add(1.9, 'top', null);
// lower with the ball in the feet, arms back overhead (hands let go first)
for (let i = 1; i <= 6; i++) { const u = G.ease(i / 6); add(1.9 + 0.2 * i, i === 6 ? 'lieF' : `f${n++}`, () => freeArms(body(B7.mix(TOPO, LIEF, u)), Math.min(1, G.ease(i / 6) * 1.3))); }
add(3.4, 'lieF', null);
// rise with the ball in the feet, hands come to it at the top
for (let i = 1; i <= 5; i++) { const u = G.ease(i / 6); add(3.4 + 0.2 * i, `g${n++}`, () => freeArms(body(B7.mix(LIEF, TOPO, u)), Math.min(1, (1 - u) * 1.4))); }
add(4.6, 'top', null); add(4.8, 'top', null);
// lower with the ball in the hands: the rise keys in reverse (same arm branch), the legs closing early as the ball moves
// away from them
const riseKeys = Object.keys(poses).filter((k) => /^h\d+$/.test(k));
for (let i = 1; i <= 6; i++) { const u = G.ease(i / 6); add(4.8 + 0.2 * i, i === 6 ? 'lieH' : `d${n++}`, () => { const q = clone(poses[riseKeys[riseKeys.length - i]]); const ab = r1(ABD + (2 - ABD) * Math.min(1, u * 1.6)); for (const sd of ['r', 'l']) q.ch[`hip_${sd}`].abd = ab; return q; }); }
add(6.4, 'lieH', null);
const ex = H.module_(meta, [], poses, kf);
ex.props = ex.props.concat([ballProp]);
const P = F.probes();
F.finish(ex, { measure: 'hipFlexion', probe: (W, pz, t) => { const b = F.passBallAt(W, ballProp); P.add('ballLow', b.c[1] - D / 2); const hold = b.w < 0.5 ? 'h' : 'f'; const skip = hold === 'h' ? /^(hand|thumb|forearm)_/ : /^(shank|calf|foot)_/; const c = GA.ballClear(W, b, { skip }); P.add('ballBody', c.d); if (c.d < -2) P.badAt = `${c.id}@${t.toFixed(2)}`;
  if (b.w < 0.02) P.add('handW', b.hand); if (b.w > 0.95) P.add('shin', Math.min(GA.shapeBallGap(W, b, 'shank_r'), GA.shapeBallGap(W, b, 'calf_r'))); if (b.w > 0.05 && b.w < 0.95) P.add('passGap', V.len(V.sub(b.hc, b.fc))); },
  log: () => P.str() + ` armErr ${worst.toFixed(2)} ABD ${ABD} lieFhip ${LIEF.hip} lieA ${LIEA} top ${cTop.a.toFixed(0)}/${cTop.reach.toFixed(0)} ${P.badAt || ''}`,
  gates: () => [[P.o.ballLow[0] < -0.6, 'ball through the floor'], [P.o.ballBody[0] < -2.5, 'ball into the body'], [worst > 2, 'arm solve misses'], [P.o.handW && P.o.handW[1] - P.o.handW[0] > 2, 'hands leave the ball']] });
