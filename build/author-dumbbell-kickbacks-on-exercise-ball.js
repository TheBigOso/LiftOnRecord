// Dumbbell Kickbacks on Exercise Ball:
// lying face down over a 45 cm stability ball with the ball under the lower abdomen and hips, legs straight back
// to the balls of the feet about hip width (planted leg contacts), trunk about level and still. A dumbbell in each hand,
// neutral grip; the upper arms are held along the sides of the trunk (elbows a little out so the dumbbells clear the ball)
// while only the elbows move: from about 90 degrees (forearms hanging) to straight back, squeeze, and slowly back.
// Bilateral; left arm mirrored. Prone base from b4-curls2.js chestOnPad (pad replaced by the ball); ball contact and
// clearances checked with b8-18-ball.js ballSweep.
const L = require('./lib');
const { V, R, r1, clone } = L;
const H = require('./families/hips');
const F3 = require('./families/b3-shoulders');
const GA = require('./families/gear-attach');
const BB = require('./families/b8-18-ball');
const B3 = require('./families/b3-back');
const { derive, bothSides, GV } = require('./families/b8-18');
const meta = derive('dumbbell-kickback', {
  id: 'dumbbell-kickbacks-on-exercise-ball', name: 'Dumbbell Kickbacks on Exercise Ball', url: GV(18597, 'dumbbell-kickbacks-on-exercise-ball'),
  aliases: ['Stability ball dumbbell kickback', 'Prone triceps kickback on a Swiss ball', 'Two-arm kickback over a ball'],
  ex: { equipment: ['Dumbbell', 'Stability ball', 'Mat'] },
  cues: {
    setup: 'Lie face down over the ball with it under the hips, legs straight back on the balls of the feet, back flat. Dumbbells in both hands, upper arms along the sides, elbows bent, dumbbells hanging under the elbows.',
    extend: 'Breathe out and straighten both elbows, pushing the dumbbells back until the arms are straight.',
    squeeze: 'Squeeze the backs of the arms; the upper arms stay still along the trunk.',
    return: 'Breathe in and bend the elbows slowly to bring the dumbbells back under the elbows.',
    reset: 'Hips still on the ball, back flat; repeat.',
  },
  mistakes: [['Swinging the dumbbells (momentum)', 'Move slowly and pause with the arms straight; use lighter dumbbells.'], ['Upper arms dropping as the elbows bend', 'Keep the upper arms along the trunk throughout.'], ['Rolling the ball', 'Keep the feet planted wide enough and the hips heavy on the ball.'], ['Rounded back', 'Flat back, neck long, eyes on the floor.']],
  kin: { 'Trunk inclination': ['Trunk inclination', 'Trunk close to horizontal with a flat back, hips supported on the ball (clinical opinion)', []] },
  mod: (m) => { bothSides(m); m.props = [{ id: 'dbR', kind: 'dumbbell', size: [28, 10, 10], attach: { joint: 'wrist_r', grip: 'handle' } }, { id: 'dbL', kind: 'dumbbell', size: [28, 10, 10], attach: { joint: 'wrist_l', grip: 'handle' } }]; m.checks.plantedContacts = ['leg_r', 'leg_l']; m.checks.stillJoints = ['pelvis']; },
});
const D = +(process.env.BD ?? 45), SQ = 0.03;
// prone over the ball: chest-on-pad solve (b4-curls2.js) with a nearly flat pad at the ball's top height, legs straight back
// to the balls of the feet; then the pad is replaced by the ball under the lower abdomen
const K = require('./families/b4-curls2'), C = require('./families/b3-chest');
const PR = K.chestOnPad({ ang: 8, height: +(process.env.PH ?? 33), along: 30, foot: [+(process.env.FX ?? -36), 12], hip: { flex: 30, abd: 4, rot: 0 }, knee: 4, neck: -12, head: -12 });
const contacts = PR.contacts.map((c) => Object.assign(clone(c), { pole: [0.15, -1, c.id.endsWith('_r') ? 0.12 : -0.12] }));
let body = clone(PR.body); // knees face the floor: poles down, leg channels refitted to the IK
for (const s of ['r', 'l']) { body = H.fitLeg(body, s, contacts.find((c) => c.id === `leg_${s}`), body.ik[`leg_${s}`].target, { rot: 0, abd: 3 }); delete body.__cost; }
for (const j of ['hip_r', 'hip_l', 'knee_r', 'knee_l', 'ankle_r', 'ankle_l']) for (const c in body.ch[j]) body.ch[j][c] = r1(L.wrap(body.ch[j][c]));
body.ch.sc_r = { protract: -4, elevate: 0 }; body.ch.sc_l = clone(body.ch.sc_r);
const W0b = L.fk(body, contacts), pl = C.planePoint(W0b, 'pelvis', [0, 1, 0]);
const ballG = GA.stabilityBall({ x: r1(pl[0] + +(process.env.BXO ?? 16)), d: D, squash: SQ });
const ball = BB.ballOf(ballG.prop);
const REST = ['pelvis', 'abdomen', 'buttock_r', 'buttock_l', 'thigh_r', 'thigh_l', 'ribcage'];
const HINGE = r1(body.ch.hip_r.flex);
const Wb0 = L.fk(body, contacts), t = V.norm(V.sub(Wb0.neck_c7.p, Wb0.pelvis.p)), nb = V.norm([-t[1], t[0], 0]); // trunk axis, back normal (up)
const UPL = +(process.env.UPL ?? 0.25), OUT = +(process.env.OUT ?? 0.5);
const uaDir = V.norm(V.add(V.add(V.scale(t, -1), V.scale(nb, UPL)), [0, 0, OUT]));
let g = { plane: -60, elev: 30, axial: 0, flex: 90, pron: 90 };
function key(f) {
  const Sh = L.fk(body, contacts).shoulder_r.p, E = V.add(Sh, V.scale(uaDir, L.UA));
  const fa = V.norm(V.add(V.scale([0, -1, 0], Math.cos(f * Math.PI / 2 * 0.98)), V.scale(V.norm(V.sub(uaDir, V.scale([0, -1, 0], V.dot(uaDir, [0, -1, 0])))), Math.sin(f * Math.PI / 2 * 0.98))));
  const fdir = f < 1 ? V.norm(V.add(V.scale([0, -1, 0], 1 - f), V.scale(uaDir, f))) : uaDir;
  const wrist = V.add(E, V.scale(V.norm(V.add(fdir, V.scale(fa, 0))), L.FA * (f >= 0.999 ? 0.995 : 1)));
  const q = F3.solveArm(body, { wrist, elbow: E, wElbow: 2, palm: [0, 0, -1], wPalm: 3, guess: g });
  g = F3.armGuess(q); delete q.__err;
  return B3.wrapPose(F3.mirrorArm(q));
}
const ease = (x) => x * x * (3 - 2 * x);
const FS = [0, 0.2, 0.4, 0.6, 0.8, 1];
const poses = {}; FS.forEach((f, i) => { poses[`k${i}`] = key(ease(f) * 0.0 + f); });
poses.hold = clone(poses.k5);
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const up = (k) => +(ph.extend.start + (ph.extend.end - ph.extend.start) * ease(k / 5)).toFixed(3), dn = (k) => +(ph.return.start + (ph.return.end - ph.return.start) * ease(k / 5)).toFixed(3);
const keyframes = [{ t: 0, pose: 'k0' }, { t: ph.extend.start, pose: 'k0' }, ...[1, 2, 3, 4].map((k) => ({ t: up(k), pose: `k${k}` })), { t: ph.extend.end, pose: 'k5' }, { t: ph.squeeze.end, pose: 'hold' },
  ...[1, 2, 3, 4].map((k) => ({ t: dn(k), pose: `k${5 - k}` })), { t: ph.return.end, pose: 'k0' }, { t: meta.timeline.duration, pose: 'k0' }];
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [ballG.prop, ...meta.props];
const rep = BB.ballSweep(ex, ball, { grips: [{ side: 'r' }, { side: 'l' }], rest: REST });
// the b3-chest dumbbell model is 32 cm long; our 28 cm dumbbell is shorter, so its clearances are conservative
const Wt = L.fk(poses.k5, contacts), Wb = L.fk(poses.k0, contacts), set = H.setKin(ex);
const elb = (W) => Math.round(180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p)));
const uaT = (W) => Math.round(V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p)));
set('Elbow flexion', 'setup', `≈${elb(Wb)}° (forearm hanging)`); set('Elbow flexion', 'peak', `≈${elb(Wt)}° (arm straight back)`);
set('Upper arm to trunk', 'setup', `Upper arm ≈${uaT(Wb)}° from the trunk line, at the side`); set('Upper arm to trunk', 'peak', 'Unchanged (shoulder still)');
set('Trunk inclination', 'setup', `Trunk ≈${Math.round(90 - B3.trunkLean(Wb))}° above horizontal (hips flexed ${HINGE}°), hips on a ${D} cm ball, legs straight back to the balls of the feet`); set('Trunk inclination', 'peak', 'Unchanged');
set('Tempo', 'setup', `Set ${ph.setup.end} s`); set('Tempo', 'peak', `${r1(ph.extend.end - ph.extend.start)} s back, ${r1(ph.squeeze.end - ph.squeeze.start)} s squeeze, ${r1(ph.return.end - ph.return.start)} s return`);
const tf = B3.trunkLean(Wb);
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(tf - 3), max: Math.ceil(tf + 3) };
console.log(`Dumbbell Kickbacks on Exercise Ball: wrote ${L.write(ex)}\n  hinge ${HINGE} ball ${JSON.stringify(ballG.prop)} elbow ${elb(Wb)}->${elb(Wt)}\n  ${JSON.stringify(rep)}`);
if (rep.slide > 0.05 || rep.floor < -0.5 || rep.dbFloor < 0 || rep.dbBody > 0.5 || rep.dbBall < 0.3 || rep.bodyBall < -0.5 || rep.rest[0] < -1) { console.error('FAIL: contact or clearance'); process.exitCode = 1; }
